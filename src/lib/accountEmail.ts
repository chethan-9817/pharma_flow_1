import type { User } from '../domain/types';

/** Stable addresses for seeded accounts; existing event logs keep their user IDs. */
export function accountEmail(user: User): string {
  if (user.id === 'u-chemist') return 'chethanksks4@gmail.com';
  return `${user.id.replace(/^u-/, '')}@pharmaflow.demo`;
}

export function accountByEmail(users: User[], email: string): User | undefined {
  const normalized = email.trim().toLowerCase();
  return users.find((user) => accountEmail(user) === normalized);
}
