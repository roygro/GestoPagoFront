import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Wallet, ShieldCheck, RefreshCw, PlusCircle, CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function Cuentas() {
  const { user } = useAuth();
  const [cuentas, setCuentas] = useState([]);
  const [loading, setLoading] = useState(true);

  // Estado para abono/depósito
  const [cuentaDeposito, setCuentaDeposito] = useState(null);
  const [montoDeposito, setMontoDeposito] = useState('500.00');
  const [loadingDeposito, setLoadingDeposito] = useState(false);
  const [msgDeposito, setMsgDeposito] = useState(null);
  const [errorDeposito, setErrorDeposito] = useState(null);

  const fetchCuentas = async () => {
    setLoading(true);
    try {
      const res = await api.get('/cuentas/activas');
      const list = res.data?.datos || res.data || [];
      setCuentas(Array.isArray(list) ? list : []);
    } catch (err) {
      console.warn('Error al cargar cuentas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCuentas();
  }, [user]);

  const handleDepositar = async (e) => {
    e.preventDefault();
    if (!cuentaDeposito) return;
    const montoNum = Number(montoDeposito);
    if (!montoNum || montoNum < 1 || montoNum > 50000) {
      setErrorDeposito('El monto debe estar entre $1.00 y $50,000.00 MXN.');
      return;
    }

    setLoadingDeposito(true);
    setErrorDeposito(null);
    setMsgDeposito(null);

    try {
      await api.post('/cuentas/depositar', {
        numeroCuenta: cuentaDeposito,
        monto: montoNum,
      });
      setMsgDeposito(`✓ Se abonaron $${montoNum.toFixed(2)} MXN a la cuenta •••• ${cuentaDeposito.slice(-4)}.`);
      setCuentaDeposito(null);
      await fetchCuentas();
    } catch (err) {
      setErrorDeposito(err.response?.data?.mensaje || 'No se pudo realizar el depósito.');
    } finally {
      setLoadingDeposito(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Mis Cuentas Bancarias</h1>
          <p className="text-sm text-slate-500 mt-1">
            Consulta el saldo en tiempo real, abona fondos y administra tus cuentas registradas.
          </p>
        </div>
        <button
          onClick={fetchCuentas}
          disabled={loading}
          className="p-2.5 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl transition cursor-pointer"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {msgDeposito && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5">
          <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
          <span className="font-semibold">{msgDeposito}</span>
        </div>
      )}

      {errorDeposito && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5">
          <AlertCircle size={18} className="shrink-0" />
          <span>{errorDeposito}</span>
        </div>
      )}

      {/* Panel de Abono/Depósito */}
      {cuentaDeposito && (
        <form
          onSubmit={handleDepositar}
          className="bg-white rounded-3xl border border-blue-200 shadow-lg p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Abonar Saldo a Cuenta</h3>
              <p className="text-xs text-slate-500 font-mono">
                Cuenta destino: {cuentaDeposito.replace(/(\d{4})/g, '$1 ').trim()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCuentaDeposito(null);
                setErrorDeposito(null);
              }}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {['100.00', '200.00', '500.00', '1000.00'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setMontoDeposito(preset)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  montoDeposito === preset
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                +${Number(preset).toLocaleString('es-MX')}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="number"
              step="0.01"
              min="1"
              max="50000"
              value={montoDeposito}
              onChange={(e) => setMontoDeposito(e.target.value)}
              placeholder="Monto a depositar ($ MXN)"
              required
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={loadingDeposito}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <PlusCircle size={16} />
              <span>{loadingDeposito ? 'Procesando...' : 'Confirmar Abono'}</span>
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 bg-slate-200/70 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : cuentas.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-500">
          <Wallet size={48} className="mx-auto text-slate-300 mb-3" />
          <h3 className="font-bold text-slate-700">Sin cuentas activas</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            No se encontraron cuentas activas asociadas a este usuario.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {cuentas.map((c, idx) => {
            const saldoNum = Number(c.saldo?.saldoDisponible || c.saldo || 0);
            return (
              <div
                key={idx}
                className="bg-gradient-to-br from-emerald-900 via-teal-900 to-blue-950 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[220px]"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between relative z-10">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                      Cuenta Bancaria
                    </span>
                    <p className="text-sm font-mono text-slate-200 mt-0.5 tracking-wider">
                      {c.numeroCuenta ? c.numeroCuenta.replace(/(\d{4})/g, '$1 ').trim() : `•••• •••• •••• ${c.id}`}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-blue-400">
                    <Wallet size={20} />
                  </div>
                </div>

                {/* Card Balance */}
                <div className="relative z-10 my-4">
                  <span className="text-xs text-slate-400 block font-medium">Saldo Disponible</span>
                  <span className="text-2xl md:text-3xl font-extrabold tracking-tight">
                    ${saldoNum.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
                  </span>
                </div>

                {/* Card Footer */}
                <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-white/10 relative z-10">
                  <div className="flex items-center gap-1.5 text-emerald-400">
                    <ShieldCheck size={14} />
                    <span className="font-medium">{c.estatus || 'ACTIVA'}</span>
                  </div>

                  {c.numeroCuenta && (
                    <button
                      type="button"
                      onClick={() => {
                        setCuentaDeposito(c.numeroCuenta);
                        setMsgDeposito(null);
                        setErrorDeposito(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition cursor-pointer"
                    >
                      <PlusCircle size={14} />
                      <span>Abonar Saldo</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
