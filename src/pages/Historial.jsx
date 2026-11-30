import React, { useEffect, useState } from 'react';
import api from '../services/api';
import ServiceLogo from '../utils/serviceLogos';
import {
  History,
  Calendar,
  CreditCard,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Printer,
  X,
  FileText
} from 'lucide-react';

export default function Historial() {
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('ALL');
  const [detalleModal, setDetalleModal] = useState(null);

  const fetchHistorial = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/pagos/historial');
      const list = res.data?.datos || res.data || [];
      setHistorial(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(
        err.response?.data?.mensaje ||
        err.response?.data?.message ||
        'No se pudo obtener el historial de transacciones de pago.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistorial();
  }, []);

  const getStatusBadge = (estatus) => {
    switch (estatus) {
      case 'EXITOSA':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 size={13} className="text-emerald-600" />
            <span>Exitosa</span>
          </span>
        );
      case 'PENDIENTE_CONCILIACION':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock size={13} className="text-amber-600" />
            <span>Pendiente</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
            <XCircle size={13} className="text-red-600" />
            <span>Rechazada</span>
          </span>
        );
    }
  };

  const filteredHistorial = historial.filter((item) => {
    const sTerm = searchTerm.toLowerCase();
    const matchSearch =
      (item.referencia && item.referencia.toLowerCase().includes(sTerm)) ||
      (item.telefono && item.telefono.toLowerCase().includes(sTerm)) ||
      (item.numeroCuenta && item.numeroCuenta.includes(sTerm)) ||
      (item.numAutorizacion && item.numAutorizacion.toLowerCase().includes(sTerm)) ||
      (item.idTxProveedor && item.idTxProveedor.toLowerCase().includes(sTerm)) ||
      (item.upc && item.upc.toLowerCase().includes(sTerm));

    const matchEstado =
      filtroEstado === 'ALL' || item.estatus === filtroEstado;

    return matchSearch && matchEstado;
  });

  const getServiceName = (item) => {
    if (item.idServicio === 133) return 'Tiempo Aire / Recarga Móvil';
    if (item.idServicio === 1) return 'CFE Suministrador de Servicios';
    if (item.idServicio === 2) return 'Telmex Telefonía e Internet';
    return `Servicio GestoPago (${item.idServicio})`;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Historial de Pagos y Transacciones</h1>
          <p className="text-sm text-slate-500 mt-1">
            Registro oficial y auditoría de transacciones realizadas a través de la pasarela GestoPago.
          </p>
        </div>

        <button
          onClick={fetchHistorial}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-xl shadow-sm transition disabled:opacity-50 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          <span>Actualizar</span>
        </button>
      </div>

      {/* Buscador y Filtros */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por referencia, folio, teléfono o cuenta..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
          {['ALL', 'EXITOSA', 'PENDIENTE_CONCILIACION', 'RECHAZADA'].map((st) => (
            <button
              key={st}
              onClick={() => setFiltroEstado(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                filtroEstado === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'ALL'
                ? `Todos (${historial.length})`
                : st === 'EXITOSA'
                ? 'Exitosas'
                : st === 'PENDIENTE_CONCILIACION'
                ? 'Pendientes'
                : 'Rechazadas'}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Tabla / Lista de Pagos */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-20 bg-slate-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filteredHistorial.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          <History size={44} className="mx-auto text-slate-300 mb-3" />
          <p className="font-semibold text-slate-700">No hay pagos registrados</p>
          <p className="text-xs text-slate-400 mt-1">
            Las operaciones que realices en la pasarela de pagos aparecerán aquí en tiempo real.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Servicio / Proveedor</th>
                  <th className="py-3.5 px-4">Referencia / Teléfono</th>
                  <th className="py-3.5 px-4">Fecha</th>
                  <th className="py-3.5 px-4">Importe</th>
                  <th className="py-3.5 px-4">Folio / Tx</th>
                  <th className="py-3.5 px-4">Estado</th>
                  <th className="py-3.5 px-4 text-right">Comprobante</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredHistorial.map((tx) => {
                  const sName = getServiceName(tx);
                  const fechaStr = tx.fechaCreacion
                    ? new Date(tx.fechaCreacion).toLocaleString('es-MX', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })
                    : 'N/A';

                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/60 transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <ServiceLogo name={sName} size="sm" />
                          <div>
                            <p className="font-semibold text-slate-800 text-xs sm:text-sm">{sName}</p>
                            <p className="text-[11px] text-slate-400 font-mono">
                              Cta: •••• {tx.numeroCuenta ? tx.numeroCuenta.slice(-4) : 'N/A'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-xs text-slate-700 font-medium">
                        {tx.referencia || tx.telefono || 'Sin referencia'}
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {fechaStr}
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-800 whitespace-nowrap">
                        ${Number(tx.monto || 0).toFixed(2)} MXN
                      </td>

                      <td className="py-3.5 px-4 font-mono text-xs text-slate-600">
                        {tx.numAutorizacion || tx.idTxProveedor || tx.upc || 'N/A'}
                      </td>

                      <td className="py-3.5 px-4">
                        {getStatusBadge(tx.estatus)}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setDetalleModal(tx)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 text-xs font-semibold transition cursor-pointer"
                        >
                          <Eye size={14} />
                          <span>Ver Ticket</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL COMPROBANTE DIGITAL / TICKET */}
      {detalleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 relative border border-slate-100">
            <button
              onClick={() => setDetalleModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="text-center pt-2">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <FileText size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Comprobante de Pago Digital</h3>
              <p className="text-xs text-slate-400">GestoPago / PuntoRed — UTNG</p>
            </div>

            {/* Ticket body */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-xs font-mono space-y-2.5 text-slate-700">
              <div className="border-b border-dashed border-slate-300 pb-2 flex justify-between items-center">
                <span className="font-bold">ESTADO DE OPERACIÓN:</span>
                <span>{getStatusBadge(detalleModal.estatus)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">Servicio:</span>
                <span className="font-bold text-slate-800">{getServiceName(detalleModal)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">Referencia:</span>
                <span className="font-semibold text-slate-800">{detalleModal.referencia || detalleModal.telefono || 'N/A'}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">Folio Autorización:</span>
                <span className="font-bold text-blue-600">{detalleModal.numAutorizacion || 'N/A'}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">ID Tx Proveedor:</span>
                <span>{detalleModal.idTxProveedor || 'N/A'}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">UPC:</span>
                <span>{detalleModal.upc || 'N/A'}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">Código Respuesta:</span>
                <span className="font-bold">{detalleModal.codigoRespuesta || '01'}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">Cuenta Débito:</span>
                <span>•••• {detalleModal.numeroCuenta ? detalleModal.numeroCuenta.slice(-4) : 'N/A'}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">Fecha y Hora:</span>
                <span>
                  {detalleModal.fechaCreacion
                    ? new Date(detalleModal.fechaCreacion).toLocaleString('es-MX')
                    : 'N/A'}
                </span>
              </div>

              <div className="border-t border-dashed border-slate-300 pt-2.5 flex justify-between items-center text-sm font-bold text-slate-800">
                <span>IMPORTE TOTAL:</span>
                <span className="text-base text-blue-600">${Number(detalleModal.monto || 0).toFixed(2)} MXN</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                <Printer size={15} />
                <span>Imprimir Ticket</span>
              </button>

              <button
                type="button"
                onClick={() => setDetalleModal(null)}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}