import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Wallet, LogOut, Grid, CreditCard, User, Layers, History } from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!isAuthenticated) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinks = [
    { to: '/', label: 'Inicio', icon: Grid },
    { to: '/cuentas', label: 'Mis Cuentas', icon: Wallet },
    { to: '/catalogo', label: 'Servicios', icon: Layers },
    { to: '/pagos', label: 'Hacer Pago', icon: CreditCard },
    { to: '/historial', label: 'Historial', icon: History },
    { to: '/perfil', label: 'Perfil', icon: User },
  ];

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-teal-100 sticky top-0 z-40 shadow-xs">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-blue-600 text-white flex items-center justify-center shadow-sm">
            <Wallet size={22} />
          </div>
          <span className="tracking-tight text-emerald-800">Gesto<span className="text-blue-600">Pago</span></span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
                  active
                    ? 'bg-gradient-to-r from-emerald-50 to-blue-50 text-teal-800 border border-teal-200/70 shadow-2xs'
                    : 'text-slate-600 hover:text-teal-800 hover:bg-emerald-50/50'
                }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* User Info & Logout */}
        <div className="flex items-center gap-3">
          <Link
            to="/perfil"
            title="Ir a Mi Perfil"
            className="flex items-center gap-2 text-sm text-slate-600 hover:bg-slate-100 px-2.5 py-1.5 rounded-xl transition"
          >
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-semibold text-xs">
              {user?.usuario?.slice(0, 2).toUpperCase() || 'U'}
            </div>
            <span className="hidden sm:inline font-medium text-slate-700">{user?.usuario}</span>
          </Link>

          <button
            onClick={handleLogout}
            title="Cerrar Sesión"
            className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
