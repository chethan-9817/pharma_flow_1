import { describe, expect, it } from 'vitest';
import { accountByEmail, accountEmail } from '../src/lib/accountEmail';
import { SEED } from '../src/seed';

describe('seeded email accounts', () => {
  it('uses unique addresses and resolves case and whitespace', () => {
    expect(new Set(SEED.users.map(accountEmail)).size).toBe(SEED.users.length);
    expect(accountByEmail(SEED.users, '  CHETHANKSKS4@gmail.com  ')?.id).toBe('u-chemist');
  });
  it('does not select another role or invent accounts', () => {
    const customers = SEED.users.filter((u) => u.role === 'customer');
    expect(accountByEmail(customers, 'chethanksks4@gmail.com')).toBeUndefined();
    expect(accountByEmail(customers, 'unknown@example.com')).toBeUndefined();
    expect(accountByEmail(customers, 'asha@pharmaflow.demo')?.id).toBe('u-asha');
  });
});
