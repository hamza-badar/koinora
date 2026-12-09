"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { computeTotalPayable } from "@/lib/calculations/interest";
import { getAdminDb } from "@/lib/firebase/admin";
import { requireProfile } from "@/lib/firebase/auth";
import { newId } from "@/lib/firebase/ids";
import {
  invitationEmailHtml,
  sendTransactionalEmail,
} from "@/lib/notifications/email";
import {
  generateInvitationCode,
  hashInvitationCode,
} from "@/lib/security/invitation-code";
import { assertInvitationRateLimit } from "@/lib/security/rate-limit";
import { generateSecureToken, hashToken } from "@/lib/security/tokens";
import { formatMoney } from "@/lib/utils/currency";
import { createAgreementSchema } from "@/lib/validations/agreement";
import { siteConfig } from "@/config/site";
import type { LendingAgreement, Profile } from "@/types/database";

export type CreateAgreementResult =
  | {
      ok: true;
      agreementId: string;
      invitationToken: string;
      invitationCode: string;
      inviteUrl: string;
    }
  | { ok: false; error: string };

export async function createLendingAgreement(
  raw: unknown,
): Promise<CreateAgreementResult> {
  const profile = await requireProfile();
  const parsed = createAgreementSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const data = parsed.data;
  const totalPayable = computeTotalPayable(
    data.principal_amount,
    data.interest_type,
    data.interest_value ?? null,
  );

  const agreementId = newId();
  const invitationId = newId();
  const token = generateSecureToken(32);
  const tokenHash = hashToken(token);
  const invitationCode = generateInvitationCode();
  const codeHash = hashInvitationCode(invitationCode);
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

  const db = getAdminDb();
  const agreement: Omit<LendingAgreement, "id"> = {
    lender_id: profile.id,
    borrower_id: null,
    principal_amount: data.principal_amount,
    currency: data.currency,
    interest_type: data.interest_type,
    interest_value: data.interest_type === "NONE" ? null : data.interest_value ?? null,
    total_payable: totalPayable,
    confirmed_paid: 0,
    remaining_balance: totalPayable,
    description: data.description,
    notes: data.notes ?? data.reference_information ?? null,
    start_date: data.start_date,
    expected_repayment_date: data.expected_repayment_date || null,
    repayment_frequency: data.repayment_frequency,
    status: "AWAITING_ACCEPTANCE",
    accepted_at: null,
    completed_at: null,
    created_at: now,
    updated_at: now,
  };

  const batch = db.batch();
  batch.set(db.collection("agreements").doc(agreementId), agreement);
  batch.set(db.collection("invitations").doc(invitationId), {
    agreement_id: agreementId,
    token_hash: tokenHash,
    invitation_code_hash: codeHash,
    invited_email: null,
    created_by: profile.id,
    expires_at: expiresAt,
    accepted_at: null,
    revoked_at: null,
    created_at: now,
  });
  batch.set(db.collection("audit_logs").doc(newId()), {
    actor_id: profile.id,
    action: "AGREEMENT_CREATED",
    entity_type: "lending_agreement",
    entity_id: agreementId,
    previous_values: null,
    new_values: {
      principal_amount: data.principal_amount,
      currency: data.currency,
      status: "AWAITING_ACCEPTANCE",
    },
    reason: null,
    created_at: now,
  });
  await batch.commit();

  revalidatePath("/dashboard");
  revalidatePath("/agreements");

  return {
    ok: true,
    agreementId,
    invitationToken: token,
    invitationCode,
    inviteUrl: `${siteConfig.url}/invitations/${token}`,
  };
}

export async function sendAgreementInviteEmail(input: {
  agreementId: string;
  email: string;
  inviteUrl: string;
}) {
  const profile = await requireProfile();
  const email = input.email.trim().toLowerCase();
  if (!email.includes("@")) return { ok: false as const, error: "Invalid email" };

  const db = getAdminDb();
  const agreementSnap = await db.collection("agreements").doc(input.agreementId).get();
  if (!agreementSnap.exists || agreementSnap.data()?.lender_id !== profile.id) {
    return { ok: false as const, error: "Agreement not found" };
  }

  const invites = await db
    .collection("invitations")
    .where("agreement_id", "==", input.agreementId)
    .where("accepted_at", "==", null)
    .limit(1)
    .get();

  if (!invites.empty) {
    await invites.docs[0]!.ref.update({ invited_email: email });
  }

  const existing = await db
    .collection("profiles")
    .where("email", "==", email)
    .limit(1)
    .get();

  if (!existing.empty) {
    const target = existing.docs[0]!;
    await db.collection("notifications").doc(newId()).set({
      user_id: target.id,
      type: "AGREEMENT_INVITATION",
      title: "New agreement invitation",
      message: `${profile.full_name} invited you to a lending agreement.`,
      related_agreement_id: input.agreementId,
      related_transaction_id: null,
      read_at: null,
      created_at: new Date().toISOString(),
    });
  }

  const agreement = agreementSnap.data()!;
  await sendTransactionalEmail({
    to: email,
    subject: `${profile.full_name} invited you on Koinora`,
    html: invitationEmailHtml({
      lenderName: profile.full_name,
      amountLabel: formatMoney(Number(agreement.total_payable), agreement.currency),
      inviteUrl: input.inviteUrl,
    }),
  });

  return { ok: true as const };
}

export async function lookupInvitation(codeOrUrl: string, clientKey: string) {
  try {
    assertInvitationRateLimit(clientKey);
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Rate limited",
    };
  }

  await requireProfile();

  let token = codeOrUrl.trim();
  const urlMatch = token.match(/\/invitations\/([A-Za-z0-9_-]+)/);
  if (urlMatch) token = urlMatch[1]!;

  const isCode = token.toUpperCase().startsWith("KOIN-") || token.length < 40;
  const hash = isCode ? hashInvitationCode(token) : hashToken(token);
  const field = isCode ? "invitation_code_hash" : "token_hash";

  const db = getAdminDb();
  const inviteSnap = await db
    .collection("invitations")
    .where(field, "==", hash)
    .limit(1)
    .get();

  if (inviteSnap.empty) {
    return { ok: false as const, error: "Invitation not found or expired" };
  }

  const invite = inviteSnap.docs[0]!.data();
  if (invite.accepted_at || invite.revoked_at) {
    return { ok: false as const, error: "Invitation not found or expired" };
  }
  if (new Date(invite.expires_at).getTime() < Date.now()) {
    return { ok: false as const, error: "Invitation expired" };
  }

  const agreementSnap = await db.collection("agreements").doc(invite.agreement_id).get();
  if (!agreementSnap.exists || agreementSnap.data()?.status !== "AWAITING_ACCEPTANCE") {
    return { ok: false as const, error: "Invitation is no longer valid" };
  }

  const agreement = agreementSnap.data()!;
  const lenderSnap = await db.collection("profiles").doc(agreement.lender_id).get();
  if (!lenderSnap.exists) {
    return { ok: false as const, error: "Invitation is no longer valid" };
  }
  const lender = { id: lenderSnap.id, ...(lenderSnap.data() as Omit<Profile, "id">) };

  return {
    ok: true as const,
    tokenHash: invite.token_hash as string,
    preview: {
      agreementId: agreementSnap.id,
      lender: {
        id: lender.id,
        full_name: lender.full_name,
        avatar_url: lender.avatar_url,
        email: lender.email,
      },
      principal_amount: Number(agreement.principal_amount),
      currency: agreement.currency,
      interest_type: agreement.interest_type,
      interest_value:
        agreement.interest_value == null ? null : Number(agreement.interest_value),
      total_payable: Number(agreement.total_payable),
      description: agreement.description,
      start_date: agreement.start_date,
      expected_repayment_date: agreement.expected_repayment_date,
      repayment_frequency: agreement.repayment_frequency,
    },
  };
}

export async function acceptInvitationByHash(tokenHash: string) {
  const profile = await requireProfile();
  const db = getAdminDb();

  const inviteSnap = await db
    .collection("invitations")
    .where("token_hash", "==", tokenHash)
    .limit(1)
    .get();

  if (inviteSnap.empty) return { ok: false as const, error: "Invitation not found" };
  const inviteRef = inviteSnap.docs[0]!.ref;
  const invite = inviteSnap.docs[0]!.data();

  if (invite.accepted_at || invite.revoked_at) {
    return { ok: false as const, error: "Invitation already used" };
  }
  if (new Date(invite.expires_at).getTime() < Date.now()) {
    return { ok: false as const, error: "Invitation expired" };
  }

  const agreementRef = db.collection("agreements").doc(invite.agreement_id);
  const agreementSnap = await agreementRef.get();
  if (!agreementSnap.exists) return { ok: false as const, error: "Agreement not found" };
  const agreement = agreementSnap.data()!;

  if (agreement.status !== "AWAITING_ACCEPTANCE") {
    return { ok: false as const, error: "Agreement is not awaiting acceptance" };
  }
  if (agreement.lender_id === profile.id) {
    return { ok: false as const, error: "Cannot accept your own agreement" };
  }
  if (agreement.borrower_id) {
    return { ok: false as const, error: "Agreement already has a borrower" };
  }

  const now = new Date().toISOString();
  const batch = db.batch();
  batch.update(agreementRef, {
    borrower_id: profile.id,
    status: "ACTIVE",
    accepted_at: now,
    updated_at: now,
  });
  batch.update(inviteRef, { accepted_at: now });
  batch.set(db.collection("notifications").doc(newId()), {
    user_id: agreement.lender_id,
    type: "AGREEMENT_ACCEPTED",
    title: "Agreement accepted",
    message: "Your lending agreement was accepted.",
    related_agreement_id: agreementRef.id,
    related_transaction_id: null,
    read_at: null,
    created_at: now,
  });
  batch.set(db.collection("audit_logs").doc(newId()), {
    actor_id: profile.id,
    action: "AGREEMENT_ACCEPTED",
    entity_type: "lending_agreement",
    entity_id: agreementRef.id,
    previous_values: { status: "AWAITING_ACCEPTANCE" },
    new_values: { status: "ACTIVE", borrower_id: profile.id },
    reason: null,
    created_at: now,
  });
  await batch.commit();

  revalidatePath("/dashboard");
  revalidatePath("/agreements");
  return { ok: true as const, agreementId: agreementRef.id };
}

export async function declineInvitationByHash(tokenHash: string) {
  const profile = await requireProfile();
  const db = getAdminDb();

  const inviteSnap = await db
    .collection("invitations")
    .where("token_hash", "==", tokenHash)
    .limit(1)
    .get();
  if (inviteSnap.empty) return { ok: false as const, error: "Invitation not found" };

  const inviteRef = inviteSnap.docs[0]!.ref;
  const invite = inviteSnap.docs[0]!.data();
  if (invite.accepted_at || invite.revoked_at) {
    return { ok: false as const, error: "Invitation is no longer valid" };
  }

  const agreementRef = db.collection("agreements").doc(invite.agreement_id);
  const agreementSnap = await agreementRef.get();
  if (!agreementSnap.exists) return { ok: false as const, error: "Agreement not found" };
  const agreement = agreementSnap.data()!;

  if (agreement.lender_id === profile.id) {
    return { ok: false as const, error: "Cannot decline your own agreement" };
  }
  if (agreement.status !== "AWAITING_ACCEPTANCE") {
    return { ok: false as const, error: "Agreement is not awaiting acceptance" };
  }

  const now = new Date().toISOString();
  const batch = db.batch();
  batch.update(agreementRef, { status: "DECLINED", updated_at: now });
  batch.update(inviteRef, { revoked_at: now });
  batch.set(db.collection("notifications").doc(newId()), {
    user_id: agreement.lender_id,
    type: "AGREEMENT_DECLINED",
    title: "Agreement declined",
    message: "Your lending agreement invitation was declined.",
    related_agreement_id: agreementRef.id,
    related_transaction_id: null,
    read_at: null,
    created_at: now,
  });
  await batch.commit();

  revalidatePath("/dashboard");
  return { ok: true as const };
}

export async function acceptInvitationByToken(rawToken: string) {
  await requireProfile();
  const res = await acceptInvitationByHash(hashToken(rawToken.trim()));
  if (!res.ok) return res;
  redirect(`/agreements/${res.agreementId}`);
}

/** Sender (lender) may delete only while the borrower has not accepted. */
export async function deletePendingAgreement(agreementId: string) {
  const profile = await requireProfile();
  const db = getAdminDb();
  const agreementRef = db.collection("agreements").doc(agreementId);
  const agreementSnap = await agreementRef.get();

  if (!agreementSnap.exists) {
    return { ok: false as const, error: "Agreement not found" };
  }

  const agreement = agreementSnap.data()!;

  if (agreement.lender_id !== profile.id) {
    return { ok: false as const, error: "Only the sender can delete this agreement" };
  }
  if (agreement.status !== "AWAITING_ACCEPTANCE") {
    return {
      ok: false as const,
      error: "Agreements can only be deleted before the other party accepts",
    };
  }
  if (agreement.borrower_id || agreement.accepted_at) {
    return {
      ok: false as const,
      error: "Agreements can only be deleted before the other party accepts",
    };
  }

  const now = new Date().toISOString();
  const invites = await db
    .collection("invitations")
    .where("agreement_id", "==", agreementId)
    .get();

  const batch = db.batch();
  batch.update(agreementRef, {
    status: "CANCELLED",
    updated_at: now,
  });

  for (const inviteDoc of invites.docs) {
    const invite = inviteDoc.data();
    if (!invite.accepted_at && !invite.revoked_at) {
      batch.update(inviteDoc.ref, { revoked_at: now });
    }
  }

  batch.set(db.collection("audit_logs").doc(newId()), {
    actor_id: profile.id,
    action: "AGREEMENT_CANCELLED",
    entity_type: "lending_agreement",
    entity_id: agreementId,
    previous_values: { status: "AWAITING_ACCEPTANCE" },
    new_values: { status: "CANCELLED" },
    reason: "Deleted by sender before acceptance",
    created_at: now,
  });

  await batch.commit();

  revalidatePath("/dashboard");
  revalidatePath("/agreements");
  revalidatePath(`/agreements/${agreementId}`);
  return { ok: true as const };
}
