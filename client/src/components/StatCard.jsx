const toneStyles = {
  brand: { icon: 'bg-brand-50 text-brand-600', ring: 'ring-brand-100' },
  amber: { icon: 'bg-amber-50 text-amber-600', ring: 'ring-amber-100' },
  emerald: { icon: 'bg-emerald-50 text-emerald-600', ring: 'ring-emerald-100' },
  rose: { icon: 'bg-rose-50 text-rose-600', ring: 'ring-rose-100' },
  slate: { icon: 'bg-slate-100 text-slate-600', ring: 'ring-slate-200' }
};

const StatCard = ({ label, value, icon: Icon, tone = 'brand' }) => {
  const styles = toneStyles[tone] || toneStyles.brand;
  return (
    <div className="card flex items-center gap-4 transition hover:shadow-soft">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${styles.icon} ${styles.ring}`}>
        {Icon && <Icon size={20} />}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm text-slate-500">{label}</p>
        <p className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;
