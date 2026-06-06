export function StatCard({
  title,
  value,
  subtitle,
  variant = "default",
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  variant?: "default" | "income" | "expense";
}) {
  const colors = {
    default: "border-slate-200 bg-white",
    income: "border-emerald-200 bg-emerald-50",
    expense: "border-red-200 bg-red-50",
  };

  return (
    <div className={`rounded-xl border p-5 shadow-sm ${colors[variant]}`}>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </div>
  );
}
