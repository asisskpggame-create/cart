/** Only a Google-verified address matching ADMIN_EMAIL becomes admin. */
export function isAdminEmail(email?: string, verified?: boolean, adminEmail?: string): boolean {
  const wanted = adminEmail?.trim().toLowerCase();
  return Boolean(wanted && verified === true && email?.toLowerCase() === wanted);
}
