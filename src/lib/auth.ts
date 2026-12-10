// Maps a customer username or account number to the synthetic internal email.
// Customer accounts use the .bank domain for internal routing.
const BANK_DOMAIN = 'beacontrust.bank';

export function usernameToEmail(username: string): string {
  return `${username.toLowerCase().trim()}@${BANK_DOMAIN}`;
}

export function adminEmail(): string {
  return 'admin@beacontrust.online';
}

export function isValidUsername(username: string): boolean {
  return /^[a-zA-Z0-9._-]{3,30}$/.test(username);
}

export function isValidAccountNumber(acc: string): boolean {
  return /^\d{10}$/.test(acc);
}
