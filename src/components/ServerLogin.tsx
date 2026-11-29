import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { User } from '../domain/types';
import { fetchHealth, signIn } from '../lib/serverAuth';
import { accountByEmail, accountEmail } from '../lib/accountEmail';
import { DEMO_PASSWORD, SERVER_MODE } from '../store/server';
import { Button } from './ui';

const field =
  'mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-medical focus:ring-4 focus:ring-medical/15';

/** Email account selection offline; server mode requires the stored account password. */
export function ServerLogin({ choices, onSignedIn }: { choices: User[]; onSignedIn: (userId: string) => void }) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  // The hint is shown only while the server still has the built-in demo password.
  useEffect(() => {
    if (!SERVER_MODE) return;
    let live = true;
    void fetchHealth().then((health) => live && setShowHint(Boolean(health?.demoPassword)));
    return () => {
      live = false;
    };
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const user = accountByEmail(choices, email);
    if (!user) { setBusy(false); setError('No account for this email in this portal. Check your email or choose the correct role.'); return; }
    const result = SERVER_MODE ? await signIn(user.id, password) : { ok: true as const };
    setBusy(false);
    if (result.ok) onSignedIn(user.id);
    else setError(result.error);
  };

  const muted = 'text-slate-500';
  return (
    <form onSubmit={(e) => void submit(e)} className="space-y-4">
      <label className={`block text-xs font-medium ${muted}`}>
        Email address
        <input className={field} type="email" autoComplete="username" value={email} onChange={(e) => { setEmail(e.target.value); setError(null); }} placeholder="you@example.com" required />
      </label>
      {SERVER_MODE && (
      <label className={`block text-xs font-medium ${muted}`}>
        {t('gate.password')}
        <input
          className={field}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-label={t('gate.password')}
          required
        />
      </label>
      )}
      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}
      <Button type="submit" block size="lg" disabled={busy || !email.trim() || (SERVER_MODE && !password)}>
        {busy ? t('gate.signingIn') : SERVER_MODE ? t('gate.signIn') : 'Continue to demo'}
      </Button>
      {showHint && <p className={`text-center text-xs ${muted}`}>{t('gate.demoPasswordHint', { password: DEMO_PASSWORD })}</p>}
      <p className="text-center text-xs text-slate-500">{SERVER_MODE ? t('gate.serverNote') : 'Offline demo: email selects a sample account. No email verification or password authentication.'}</p>
      <details className="rounded-xl border border-slate-200 p-3 text-xs text-slate-600">
        <summary className="cursor-pointer font-semibold">Login addresses</summary>
        <ul className="mt-3 space-y-2">{choices.slice(0, 3).map((u) => <li key={u.id}><button type="button" className="text-left hover:text-teal-800" onClick={() => setEmail(accountEmail(u))}><span className="block font-medium">{u.name}</span><span className="break-all">{accountEmail(u)}</span></button></li>)}</ul>
      </details>
    </form>
  );
}
