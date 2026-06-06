import { useAuth } from "../context/AuthContext";
import { formatMoney } from "../utils/format";

export function ProfilePage() {
  const { user, stats } = useAuth();

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold">Профиль</h1>
      <div className="mt-6 space-y-4 rounded-xl border bg-white p-6 shadow-sm">
        <div>
          <p className="text-sm text-slate-500">ФИО</p>
          <p className="font-medium">{user?.fullName}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Email</p>
          <p className="font-medium">{user?.email}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Роль</p>
          <p className="font-medium">
            {user?.role === "ADMIN" ? "Администратор" : "Пользователь"}
          </p>
        </div>
        <hr />
        <div>
          <p className="text-sm text-slate-500">Текущий баланс</p>
          <p className="text-2xl font-bold text-primary-600">
            {formatMoney(stats?.balance ?? 0)}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-xs text-slate-500">Доходы</p>
            <p className="font-semibold text-emerald-600">
              {formatMoney(stats?.totalIncome ?? 0)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Расходы</p>
            <p className="font-semibold text-red-600">
              {formatMoney(stats?.totalExpense ?? 0)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Операций</p>
            <p className="font-semibold">{stats?.operationsCount ?? 0}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
