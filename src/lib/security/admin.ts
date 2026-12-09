import "server-only";

export function getConfiguredAdminEmail(): string | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return email || null;
}

export function isAdminEmail(email: string | null | undefined): boolean {
  const admin = getConfiguredAdminEmail();
  if (!admin || !email) return false;
  return email.trim().toLowerCase() === admin;
}
