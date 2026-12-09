import { describe, expect, it } from "vitest";
import { canTransition } from "@/lib/ledger/state-machine";
import { hashToken, generateSecureToken } from "@/lib/security/tokens";
import {
  generateInvitationCode,
  hashInvitationCode,
  normalizeInvitationCode,
} from "@/lib/security/invitation-code";

describe("security invariants", () => {
  it("hashes tokens deterministically and does not store plaintext equality", () => {
    const token = generateSecureToken();
    const hash = hashToken(token);
    expect(hash).toHaveLength(64);
    expect(hash).toBe(hashToken(token));
    expect(hash).not.toBe(token);
  });

  it("normalizes invitation codes before hashing", () => {
    const code = generateInvitationCode();
    expect(hashInvitationCode(code)).toBe(
      hashInvitationCode(` ${code.toLowerCase()} `),
    );
    expect(normalizeInvitationCode("koin-ab12-cd34")).toBe("KOIN-AB12-CD34");
  });

  it("does not allow completed agreements to reopen to active", () => {
    expect(canTransition("COMPLETED", "ACTIVE")).toBe(false);
  });
});
