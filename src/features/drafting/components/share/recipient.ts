import type { Account } from '../../fixtures/accounts';

/** Someone picked in the Share dialog but not yet sent: a company account or an outside email. */
export type Recipient =
  | { kind: 'internal'; account: Account }
  | { kind: 'external'; email: string };

export const recipientEmail = (recipient: Recipient) =>
  recipient.kind === 'internal' ? recipient.account.email : recipient.email;
