import { createHash, randomInt } from "node:crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Human-friendly invitation code like KOIN-AB12-CD34 */
export function generateInvitationCode(): string {
  const parts: string[] = [];
  for (let p = 0; p < 2; p += 1) {
    let chunk = "";
    for (let i = 0; i < 4; i += 1) {
      chunk += ALPHABET[randomInt(0, ALPHABET.length)];
    }
    parts.push(chunk);
  }
  return `KOIN-${parts[0]}-${parts[1]}`;
}

export function normalizeInvitationCode(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, "");
}

export function hashInvitationCode(code: string): string {
  return createHash("sha256")
    .update(normalizeInvitationCode(code), "utf8")
    .digest("hex");
}
