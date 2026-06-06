import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/dashboard", label: "Главная" },
  { to: "/transactions", label: "Операции" },
  { to: "/transactions/new", label: "Новая операция" },
  { to: "/analytics", label: "Аналитика" },
  { to: "/reports", label: "Отчёты" },
  { to: "/blockchain", label: "Блокчейн" },
  { to: "/profile", label: "Профиль" },
];

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `block rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-primary-600 text-white"
        : "text-slate-600 hover:bg-slate-100"
    }`;

  return (
    <div className="flex min-h-screen">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-200 bg-white p-4 transition md:relative md:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Link to="/dashboard" className="mb-6 block px-3">
          <span className="text-lg font-bold text-primary-600">
            FinanceChain
          </span>
          <span className="mt-0.5 block text-xs text-slate-500">
            Учёт финансов
          </span>
        </Link>

        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={linkClass}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          {user?.role === "ADMIN" && (
            <NavLink to="/admin" className={linkClass}>
              Админ-панель
            </NavLink>
          )}
        </nav>

        <button
          onClick={handleLogout}
          className="mt-6 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          Выйти
        </button>
      </aside>

      {menuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 md:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:px-6">
          <button
            className="rounded-lg border px-3 py-1 text-sm md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            Меню
          </button>
          <div className="text-sm text-slate-600">
            {user?.fullName} · {user?.email}
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
