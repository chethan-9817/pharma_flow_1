import { motion } from 'framer-motion';
import { Boxes, CheckCircle2, HeartHandshake, Landmark, LayoutDashboard, Network, Package, Recycle, ShieldCheck, Skull, TrendingUp, XCircle } from 'lucide-react';
import { Suspense, lazy, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { bulkSummary } from '../../domain/bulk';
import { ecoListings, kpis } from '../../domain/selectors';
import type { User } from '../../domain/types';
import { Badge, Button, Card, SectionTitle, Stat, Tabs, inr } from '../../components/ui';
import { report, toast } from '../../components/toast';
import { dispatch, pharma, useApp, usePharma } from '../../store';
import { BulkPanel } from './BulkPanel';
import { NetworkPanel } from './NetworkPanel';
import { NgoFundCard } from './NgoFundCard';

type AdminTab = 'overview' | 'network' | 'bulk';

// Recharts is a large library, so it only loads when the admin portal opens.
const AdminCharts = lazy(() => import('./AdminCharts'));

export function AdminPage({ user }: { user: User }) {
  const { t } = useTranslation();
  const app = useApp();
  const chain = usePharma((s) => s.chain);
  const k = kpis(app);
  const [tab, setTab] = useState<AdminTab>('overview');
  const pending = Object.values(app.stores).filter((s) => s.kyc === 'PENDING_KYC');
  const recent = [...chain].reverse().slice(0, 10);

  const verify = async () => {
    const result = await pharma.getState().verifyLedger();
    if (result.ok) toast(t('admin.chainIntact', { count: result.length }));
    else toast(t('admin.tampered', { index: result.brokenAt, reason: result.reason }), 'error');
  };

  const decide = async (storeId: string, decision: 'APPROVED' | 'REJECTED') =>
    report(
      await dispatch(user.id, { type: 'KYC_DECIDED', storeId, decision }),
      t('admin.decided', { decision: t(decision === 'APPROVED' ? 'admin.approved' : 'admin.rejected') }),
    );

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 p-4 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-[#153d3a] p-6 text-white sm:p-8">
        <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-teal-200">PharmaFlow / Operations</p><h1 className="text-3xl font-semibold tracking-tight">{t('admin.title')}</h1><p className="mt-2 text-sm text-teal-100">Near-expiry sales, pharmacy approvals and fulfilment in one place.</p></div>
        <div className="rounded-2xl border border-white/20 bg-white/5 px-5 py-4"><p className="text-xs text-teal-100">Workspace date</p><p className="mt-1 font-semibold tabular-nums">{app.today}</p><p className="mt-1 text-xs text-teal-200">{user.name}</p></div>
      </header>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat label="Eco-Sale listings" value={ecoListings(app).length} hint="Available discounted batches" tone="green" icon={TrendingUp} />
        <Stat label="Approved pharmacies" value={Object.values(app.stores).filter((s) => s.kyc === 'APPROVED').length} hint="Stores in the network" tone="blue" icon={Landmark} />
        <Stat label="Open orders" value={Object.values(app.orders).filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length} hint="Awaiting fulfilment" tone="blue" icon={Package} />
        <Stat label="Awaiting review" value={pending.length} hint="Pharmacy applications" tone="orange" icon={ShieldCheck} />
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'overview', label: t('admin.tabs.overview'), icon: LayoutDashboard },
          { id: 'network', label: t('admin.tabs.network'), icon: Network },
          { id: 'bulk', label: t('admin.tabs.bulk'), icon: Boxes, count: bulkSummary(app).open },
        ]}
      />

      {tab === 'network' && <NetworkPanel />}
      {tab === 'bulk' && <BulkPanel user={user} />}

      {tab === 'overview' && (
        <>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={t('admin.deadStock')} value={inr(k.deadStockRecovered)} hint={t('admin.ecoRevenue')} tone="blue" icon={TrendingUp} />
        <Stat label={t('admin.waste')} value={`${k.hazardousKgDiverted} kg`} hint={t('admin.viaCbwtf')} tone="orange" icon={Recycle} />
        <Stat label={t('admin.toNgos')} value={inr(k.ngoMedicineValue)} hint={t('admin.atMrp')} tone="green" icon={HeartHandshake} />
      </div>

      <Suspense fallback={<Card className="h-72 animate-pulse bg-slate-100" />}>
        <AdminCharts app={app} chain={chain} />
      </Suspense>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
        <section>
          <SectionTitle>{t('admin.kycQueue')}</SectionTitle>
          <div className="space-y-3">
            {pending.length === 0 && <Card className="text-sm text-slate-500">{t('admin.noPending')}</Card>}
            {pending.map((s) => (
              <motion.div key={s.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-slate-900">{s.name}</h3>
                      <p className="text-xs text-slate-500">{s.area}</p>
                    </div>
                    <Badge tone="amber">PENDING_KYC</Badge>
                  </div>
                  <dl className="grid grid-cols-2 gap-2 text-xs">
                    <div><dt className="text-slate-500">{t('admin.drugLicence')}</dt><dd className="font-mono font-semibold">{s.drugLicence}</dd></div>
                    <div><dt className="text-slate-500">{t('admin.gstin')}</dt><dd className="font-mono font-semibold">{s.gstin}</dd></div>
                  </dl>
                  <div className="flex gap-2">
                    <Button size="sm" variant="eco" onClick={() => void decide(s.id, 'APPROVED')}><CheckCircle2 className="size-4" /> {t('admin.approve')}</Button>
                    <Button size="sm" variant="ghost" onClick={() => void decide(s.id, 'REJECTED')}><XCircle className="size-4" /> {t('admin.reject')}</Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
          <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
            <Package className="size-3.5" /> {t('admin.ordersDelivered', { count: k.ordersDelivered })}
            <Skull className="ml-2 size-3.5" /> {t('admin.expiredOnlyCbwtf')}
          </p>
        </section>

        <NgoFundCard />

        </div>

        <section>
          <SectionTitle
            action={
              <Button size="sm" onClick={() => void verify()}>
                <ShieldCheck className="size-4" /> {t('admin.verifyLedger')}
              </Button>
            }
          >
            {t('admin.audit')}
          </SectionTitle>
          <Card className="divide-y divide-slate-100 p-0">
            {recent.length === 0 && <p className="p-4 text-sm text-slate-500">{t('admin.noEvents')}</p>}
            {recent.map((e) => (
              <div key={e.hash} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-lg bg-sky-100 text-medical">
                  <TrendingUp className="size-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-900">{e.event.type.replaceAll('_', ' ').toLowerCase()}</p>
                  <p className="truncate text-xs text-slate-500">{app.users[e.event.actorId]?.name ?? e.event.actorId} · {e.event.at}</p>
                </div>
                <code className="text-[11px] text-slate-400">#{e.index} {e.hash.slice(0, 8)}</code>
              </div>
            ))}
          </Card>
        </section>
      </div>
        </>
      )}
    </div>
  );
}
