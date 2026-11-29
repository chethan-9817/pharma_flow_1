import { motion } from 'framer-motion';
import { ArrowUpRight, Leaf, MapPin, Plus, Search, Tag } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { nearestStoreId, stockFor } from '../../domain/checkout';
import { genericOffer } from '../../domain/rules/generic';
import { requiresRx } from '../../domain/rules/prescription';
import { ecoListings } from '../../domain/selectors';
import { CATEGORIES, categoryOf, type Category, type User } from '../../domain/types';
import { Badge, Button, Card, inr } from '../../components/ui';
import { ProductArt } from '../../components/ProductArt';
import { toast } from '../../components/toast';
import { useApp } from '../../store';
import { useCart } from './cart';

export function ShopTab({ user, onDeals }: { user: User; onDeals: () => void }) {
  const { t } = useTranslation();
  const app = useApp();
  const add = useCart((s) => s.add);
  const [query, setQuery] = useState('');
  const [aisle, setAisle] = useState<Category | 'ALL'>('ALL');
  const storeId = nearestStoreId(app, user.id);
  const store = storeId ? app.stores[storeId] : undefined;

  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Object.values(app.medicines).filter((m) => !q || m.brand.toLowerCase().includes(q) || m.salt.toLowerCase().includes(q));
  }, [app.medicines, query]);
  const medicines = aisle === 'ALL' ? searched : searched.filter((m) => categoryOf(m) === aisle);
  const countIn = (c: Category | 'ALL') => (c === 'ALL' ? searched.length : searched.filter((m) => categoryOf(m) === c).length);

  return (
    <div className="space-y-6">
      <section className="storefront-hero rounded-[1.75rem] px-5 py-6 text-white @xl:px-8 @xl:py-8" aria-labelledby="storefront-title">
        <div className="relative z-10 max-w-xl">
          {store && (
            <p className="mb-3 flex items-start gap-2 text-xs font-medium leading-relaxed text-teal-100">
              <MapPin aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span>{t('customer.shop.deliveringFrom')} <strong>{store.name}</strong>, {store.area}</span>
            </p>
          )}
          <h2 id="storefront-title" className="text-3xl font-semibold tracking-tight @xl:text-5xl">{t('customer.shop.storefrontTitle')}</h2>
      <form role="search" className="relative mt-5 max-w-lg" onSubmit={(event) => { event.preventDefault(); setAisle('ALL'); document.getElementById('storefront-aisles')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-medical" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={t('customer.shop.search')}
          type="search"
          placeholder={t('customer.shop.search')}
          className="h-12 w-full rounded-2xl border border-white/20 bg-white pl-10 pr-14 text-sm text-slate-900 shadow-card outline-none transition placeholder:text-slate-500 focus:border-medical focus:ring-4 focus:ring-medical/15"
        />
        <button type="submit" aria-label={t('customer.shop.search')} className="absolute right-1.5 top-1.5 grid size-9 place-items-center rounded-xl bg-[#153d3a] text-white hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"><Search className="size-4" /></button>
      </form>

          <button type="button" onClick={onDeals} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full border border-white/30 px-3 text-sm font-semibold text-white hover:bg-white/15 focus-visible:outline-white">
            <Leaf aria-hidden className="size-4 text-teal-200" />
            {t('customer.shop.browseEcoSale')}
            <ArrowUpRight aria-hidden className="size-3.5" />
          </button>
        </div>
      </section>

      <section aria-labelledby="storefront-aisles" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="storefront-aisles" className="text-lg font-semibold tracking-tight text-slate-900">{t('customer.shop.aisles')}</h2>
          <p aria-live="polite" className="text-sm text-slate-600">{t('customer.shop.resultCount', { count: medicines.length })}</p>
        </div>
      <div role="group" aria-label={t('customer.shop.aisles')} className="flex flex-wrap gap-2">
        {(['ALL', ...CATEGORIES] as const).map((c) => {
          const active = aisle === c;
          return (
            <button
              key={c}
              onClick={() => setAisle(c)}
              aria-pressed={active}
              className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap min-h-10 rounded-xl px-3.5 py-2 text-[13px] font-medium ring-1 ring-inset transition-colors ${
                active ? 'bg-[#153d3a] text-white ring-[#153d3a]' : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {t(`customer.shop.aisle.${c}`)}
              <span className={`text-[11px] tabular-nums ${active ? 'text-white/90' : 'text-slate-500'}`}>{countIn(c)}</span>
            </button>
          );
        })}
      </div>

      </section>

      {medicines.length === 0 && (
        <Card className="py-12 text-center" role="status">
          <Search aria-hidden className="mx-auto mb-3 size-7 text-slate-400" />
          <h2 className="font-semibold text-slate-900">{t('customer.shop.noResults')}</h2>
          <p className="mb-4 mt-1 text-sm text-slate-600">{t('customer.shop.tryAnother')}</p>
          <Button variant="ghost" onClick={() => { setQuery(''); setAisle('ALL'); }}>
            {t('customer.shop.clearFilters')}
          </Button>
        </Card>
      )}

      <div className="grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
        {medicines.map((m, i) => {
          const stock = storeId ? stockFor(app, storeId, m.id) : 0;
          const offer = genericOffer(m);
          const eco = ecoListings(app).find((d) => d.medicine.id === m.id);
          // No full-price stock left, but an Eco-Sale batch is: sell that instead of showing "out of stock".
          const ecoOnly = stock === 0 && eco ? eco : undefined;
          return (
            <motion.div key={m.id} className="h-full" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.03 }}>
              <Card className="storefront-product flex h-full flex-col gap-3 rounded-[1.25rem]">
                <div className="flex flex-col gap-3">
                  <div className="storefront-art grid min-h-28 place-items-center rounded-2xl">
                    <ProductArt medicine={m} className="size-20" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="text-base font-semibold leading-snug text-slate-900">{m.brand}</h3>
                      {requiresRx(m) ? (
                        <Badge tone="red" className="shrink-0">{t('customer.shop.rxBadge', { schedule: m.schedule })}</Badge>
                      ) : categoryOf(m) === 'MEDICINE' ? (
                        <Badge tone="green" className="shrink-0">{t('customer.shop.otc')}</Badge>
                      ) : (
                        <Badge tone="blue" className="shrink-0">{t(`customer.shop.aisle.${categoryOf(m)}`)}</Badge>
                      )}
                    </div>
                    <p className="mt-1 break-words text-[13px] leading-relaxed text-slate-600">{m.salt}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">{m.packSize} · {m.manufacturer}</p>
                  </div>
                </div>

                {offer && (
                  <div className="flex gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-700">
                    <Leaf className="mt-0.5 size-3.5 shrink-0 text-eco" />
                    <p>
                      <span className="font-semibold text-emerald-900">{t('customer.shop.cheaperGeneric')}</span> {offer.name}, {inr(offer.price)}.{' '}
                      <span className="font-semibold text-eco-dark">{t('customer.shop.save', { amount: inr(offer.saving), pct: offer.savingPct })}</span>
                      <span className="block text-slate-600">{offer.label} · {t('customer.shop.askJanAushadhi')}</span>
                    </p>
                  </div>
                )}
                {eco && (
                  <Badge tone="amber" className="w-fit">
                    <Tag className="size-3" /> {t('customer.shop.ecoBatch', { pct: eco.discountPct })}
                  </Badge>
                )}

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <div>
                    {ecoOnly ? (
                      <>
                        <span className="text-lg font-semibold tabular-nums text-eco-dark">{inr(ecoOnly.price)}</span>
                        <s className="ml-1.5 text-xs tabular-nums text-slate-400">{inr(m.mrp)}</s>
                        <span className="ml-2 text-xs text-slate-500">{t('customer.shop.ecoOnly', { count: ecoOnly.batch.qty })}</span>
                      </>
                    ) : (
                      <>
                        <span className="text-lg font-semibold tabular-nums text-slate-900">{inr(m.mrp)}</span>
                        <span className="ml-2 text-xs text-slate-500">{stock > 0 ? t('customer.shop.inStock', { count: stock }) : t('customer.shop.outOfStock')}</span>
                      </>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant={ecoOnly ? 'ecoSoft' : 'soft'}
                    disabled={stock === 0 && !ecoOnly}
                    onClick={() => {
                      add(ecoOnly ? { medicineId: m.id, qty: 1, batchId: ecoOnly.batch.id } : { medicineId: m.id, qty: 1 });
                      toast(t('customer.shop.added', { brand: m.brand }));
                    }}
                  >
                    <Plus className="size-4" /> {t('customer.shop.add')}
                  </Button>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
