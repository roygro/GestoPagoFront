import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Wallet, CreditCard, Layers, ArrowUpRight, ShieldCheck, Zap, Phone, Wifi } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [cuentas, setCuentas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCuentas = async () => {
      try {
        const res = await api.get('/cuentas/activas');
        const list = res.data?.datos || res.data || [];
        setCuentas(Array.isArray(list) ? list : []);
      } catch (err) {
        console.warn('No se pudieron obtener las cuentas automáticamente:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCuentas();
  }, [user]);

  const saldoTotal = cuentas.reduce((acc, c) => {
    const s = Number(c.saldo?.saldoDisponible || c.saldo || 0);
    return acc + (isNaN(s) ? 0 : s);
  }, 0);

  const quickServices = [
    { name: 'CFE Luz', category: 'Electricidad', icon: Zap, color: 'bg-amber-500' },
    { name: 'Telcel / AT&T', category: 'Recargas', icon: Phone, color: 'bg-blue-500' },
    { name: 'Telmex / Totalplay', category: 'Internet', icon: Wifi, color: 'bg-emerald-500' },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto px-4 py-6">
      {/* Welcome Card */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-700 rounded-3xl p-6 md:p-8 text-white shadow-xl shadow-teal-500/20 relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-medium backdrop-blur-sm mb-3">
            <ShieldCheck size={14} />
            <span>Sesión segura activa</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            Hola, {user?.nombre || user?.usuario || 'Usuario'} 👋
          </h1>
          <p className="text-blue-100 text-sm mt-1 max-w-xl">
            Gestiona tus cuentas bancarias, consulta tu saldo y realiza pagos de servicios en segundos.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/20">
              <span className="text-xs text-blue-200 block">Saldo Total Disponible</span>
              <span className="text-2xl md:text-3xl font-extrabold tracking-tight">
                ${saldoTotal.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
              </span>
            </div>

            <Link
              to="/pagos"
              className="bg-white text-blue-700 hover:bg-blue-50 font-semibold px-5 py-3 rounded-2xl shadow-md transition text-sm flex items-center gap-2"
            >
              <CreditCard size={18} />
              <span>Pagar Servicio</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Services Banner */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800">Servicios Populares</h2>
          <Link to="/catalogo" className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
            <span>Ver catálogo completo</span>
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {quickServices.map((srv, idx) => {
            const Icon = srv.icon;
            return (
              <Link
                key={idx}
                to="/pagos"
                className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition group flex items-center gap-4"
              >
                <div className={`w-12 h-12 rounded-xl ${srv.color} text-white flex items-center justify-center shadow-sm shrink-0`}>
                  <Icon size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 text-sm group-hover:text-blue-600 transition">{srv.name}</h3>
                  <span className="text-xs text-slate-500">{srv.category}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Cuentas Overview */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Wallet className="text-blue-600" size={20} />
            <h2 className="text-lg font-bold text-slate-800">Cuentas Registradas</h2>
          </div>
          <Link to="/cuentas" className="text-xs font-semibold text-blue-600 hover:underline">
            Gestionar cuentas
          </Link>
        </div>

        {loading ? (
          <p className="text-slate-400 text-sm py-4">Cargando tus cuentas...</p>
        ) : cuentas.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <p className="text-sm">Aún no tienes cuentas asociadas o registradas.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cuentas.map((c, i) => {
              const saldoNum = Number(c.saldo?.saldoDisponible || c.saldo || 0);
              return (
                <div key={i} className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 flex justify-between items-center">
                  <div>
                    <span className="text-xs font-mono text-slate-500">Cuenta #{c.numeroCuenta || c.id}</span>
                    <p className="text-sm font-semibold text-slate-800">{c.estatus || 'ACTIVA'}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">Saldo</span>
                    <span className="text-base font-bold text-emerald-600">
                      ${saldoNum.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
