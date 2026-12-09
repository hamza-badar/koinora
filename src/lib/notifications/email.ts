import "server-only";

import { Resend } from "resend";

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

export async function sendTransactionalEmail(options: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const resend = getResend();
  const from = process.env.EMAIL_FROM;

  if (!resend || !from) {
    return { sent: false, reason: "Email provider not configured" };
  }

  try {
    await resend.emails.send({
      from,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
    return { sent: true };
  } catch (error) {
    console.error("Resend delivery failed", error);
    return { sent: false, reason: "Delivery failed" };
  }
}

export function invitationEmailHtml(params: {
  lenderName: string;
  amountLabel: string;
  inviteUrl: string;
}) {
  return `
  <div style="font-family:Geist,Inter,system-ui,sans-serif;background:#F8FAFC;padding:32px;">
    <div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:32px;">
      <div style="font-size:20px;font-weight:700;color:#0F172A;letter-spacing:-0.02em;">Koinora</div>
      <p style="color:#64748B;margin:4px 0 24px;">Every agreement. Every payment. In sync.</p>
      <h1 style="font-size:22px;color:#0F172A;margin:0 0 12px;">You're invited to a lending agreement</h1>
      <p style="color:#334155;line-height:1.6;">
        <strong>${params.lenderName}</strong> invited you to confirm an agreement for
        <strong>${params.amountLabel}</strong>.
      </p>
      <a href="${params.inviteUrl}" style="display:inline-block;margin-top:20px;background:#2563EB;color:#fff;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:600;">
        Review invitation
      </a>
      <p style="color:#94A3B8;font-size:12px;margin-top:28px;">
        If you weren't expecting this, you can ignore this email.
      </p>
    </div>
  </div>`;
}
