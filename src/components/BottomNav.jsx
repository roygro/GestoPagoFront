import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Grid, Wallet, Layers, CreditCard, History } from 'lucide-react';

export default function BottomNav() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) return null;

  const items = [
    { to: '/', label: 'Inicio', icon: Grid },
    { to: '/cuentas', label: 'Cuentas', icon: Wallet },
    { to: '/catalogo', label: 'Servicios', icon: Layers },
    { to: '/pagos', label: 'Pagar', icon: CreditCard },
    { to: '/historial', label: 'Historial', icon: History },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-40 px-2 py-1 shadow-lg">
      <div className="flex justify-around items-center">
        {items.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center py-2 px-3 rounded-lg text-xs font-medium transition ${
                active ? 'text-emerald-600' : 'text-slate-500 hover:text-teal-700'
              }`}
            >
              <Icon size={20} className={active ? 'stroke-[2.5px]' : ''} />
              <span className="mt-1">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
