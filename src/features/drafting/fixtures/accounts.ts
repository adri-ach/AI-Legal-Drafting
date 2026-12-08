/** Mock company directory: accounts in the same company as the owner (internal sharing). */
export interface Account {
  id: string;
  name: string;
  email: string;
  title: string;
}

export const ACCOUNTS: Account[] = [
  { id: 'u-dewi', name: 'Dewi Lestari', email: 'dewi.lestari@cgi.co.id', title: 'Legal Counsel' },
  { id: 'u-budi', name: 'Budi Santoso', email: 'budi.santoso@cgi.co.id', title: 'Director' },
  { id: 'u-rina', name: 'Rina Kusuma', email: 'rina.kusuma@cgi.co.id', title: 'Finance Manager' },
  { id: 'u-andi', name: 'Andi Wijaya', email: 'andi.wijaya@cgi.co.id', title: 'Procurement Lead' },
  {
    id: 'u-sari',
    name: 'Sari Hidayat',
    email: 'sari.hidayat@cgi.co.id',
    title: 'HR Business Partner',
  },
];

export const findAccountByEmail = (email: string) =>
  ACCOUNTS.find((account) => account.email.toLowerCase() === email.trim().toLowerCase());

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
