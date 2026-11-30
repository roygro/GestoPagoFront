import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ServiceLogo, { getProviderInfo } from '../utils/serviceLogos';
import {
  CreditCard,
  Send,
  Mail,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Search,
  Check,
  Clock,
  Printer,
  ArrowRight,
  RotateCcw
} from 'lucide-react';

export default function Pagos() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const selectedProduct = location.state?.producto;

  const [cuentas, setCuentas] = useState([]);
  const [numCuenta, setNumCuenta] = useState('');
  const [idSer, setIdSer] = useState(selectedProduct?.idSer || 133);
  const [idProd, setIdProd] = useState(selectedProduct?.idProd || 582);
  const [nombreServicio, setNombreServicio] = useState(selectedProduct?.descripcion || 'Servicio General');
  const [monto, setMonto] = useState(selectedProduct?.monto || '50.00');
  const [referencia, setReferencia] = useState('');
  const [telefono, setTelefono] = useState('');
  const [codigo2fa, setCodigo2fa] = useState('');
  const [upc, setUpc] = useState(selectedProduct?.upc || '');

  // Paso 1: Validación de referencia
  const [validandoRef, setValidandoRef] = useState(false);
  const [refValidada, setRefValidada] = useState(false);
  const [refError, setRefError] = useState(null);
  const [refInfo, setRefInfo] = useState(null);

  // Paso 2: 2FA y Pago
  const [loading2fa, setLoading2fa] = useState(false);
  const [msg2fa, setMsg2fa] = useState(null);
  const [loadingPago, setLoadingPago] = useState(false);
  const [pagoResult, setPagoResult] = useState(null);
  const [errorPago, setErrorPago] = useState(null);

  // Google Authenticator (TOTP)
  const [totpHabilitado, setTotpHabilitado] = useState(false);
  const [mostrarConfigTotp, setMostrarConfigTotp] = useState(false);
  const [totpSetup, setTotpSetup] = useState(null);
  const [codigoActivarTotp, setCodigoActivarTotp] = useState('');
  const [loadingTotp, setLoadingTotp] = useState(false);

  useEffect(() => {
    const fetchCuentas = async () => {
      try {
        const res = await api.get('/cuentas/activas');
        const list = res.data?.datos || res.data || [];
        setCuentas(Array.isArray(list) ? list : []);
        if (list.length > 0) {
          setNumCuenta(list[0].numeroCuenta || list[0].id || '');
        }
      } catch (err) {
        console.warn('Error al cargar cuentas:', err);
      }
    };
    const fetchTotpEstado = async () => {
      try {
        const res = await api.get('/auth/2fa/totp/estado');
        setTotpHabilitado(Boolean(res.data?.datos?.habilitado));
      } catch (err) {
        // Ignorar si no disponible
      }
    };
    fetchCuentas();
    fetchTotpEstado();
  }, [user]);

  const handleConfigurarTotp = async () => {
    setLoadingTotp(true);
    setErrorPago(null);
    try {
      const res = await api.post('/auth/2fa/totp/configurar');
      setTotpHabilitado(false);
      setTotpSetup(res.data?.datos);
      setMostrarConfigTotp(true);
    } catch (err) {
      setErrorPago(err.response?.data?.mensaje || 'No se pudo generar el QR de Google Authenticator.');
    } finally {
      setLoadingTotp(false);
    }
  };

  const handleActivarTotp = async () => {
    if (!codigoActivarTotp || codigoActivarTotp.trim().length !== 6) {
      setErrorPago('Ingresa el código de 6 dígitos generado por Google Authenticator.');
      return;
    }
    setLoadingTotp(true);
    setErrorPago(null);
    try {
      await api.post('/auth/2fa/totp/activar', { codigo: codigoActivarTotp.trim() });
      setTotpHabilitado(true);
      setMostrarConfigTotp(false);
      setTotpSetup(null);
      setCodigoActivarTotp('');
      setMsg2fa('✓ Google Authenticator vinculado correctamente. Ya puedes usarlo para autorizar pagos.');
    } catch (err) {
      setErrorPago(err.response?.data?.mensaje || 'El código de Google Authenticator es incorrecto.');
    } finally {
      setLoadingTotp(false);
    }
  };

  // Validar referencia con el backend
  const handleValidarReferencia = async () => {
    const valorReferencia = referencia.trim() || telefono.trim();
    if (!valorReferencia) {
      setRefError('Debes ingresar la referencia o número de teléfono del servicio.');
      return;
    }

    setValidandoRef(true);
    setRefError(null);
    setRefValidada(false);

    try {
      const res = await api.post('/pagos/validar-referencia', {
        idServicio: Number(idSer),
        idProducto: Number(idProd),
        referencia: referencia.trim(),
        telefono: telefono.trim(),
      });

      const data = res.data?.datos || res.data;
      if (data && data.valida) {
        setRefValidada(true);
        setRefInfo(data);
        if (data.montoSugerido && Number(data.montoSugerido) > 0) {
          setMonto(String(data.montoSugerido));
        }
      } else {
        setRefValidada(false);
        setRefError(data?.mensaje || 'La referencia no cumple con los requisitos del proveedor.');
      }
    } catch (err) {
      setRefValidada(false);
      setRefError(
        err.response?.data?.mensaje ||
        err.response?.data?.message ||
        'Error al conectar con la API de validación de referencias.'
      );
    } finally {
      setValidandoRef(false);
    }
  };

  // Solicitar token 2FA
  const handleSolicitar2fa = async () => {
    if (!numCuenta) {
      alert('Selecciona una cuenta de origen.');
      return;
    }
    setLoading2fa(true);
    setMsg2fa(null);
    setErrorPago(null);
    try {
      const res = await api.post('/pagos/solicitar-2fa', { numCuenta });
      const data = res.data?.datos || res.data;
      setMsg2fa(
        `Código 2FA generado y enviado a ${data.correoDestino || 'tu correo registrado'}. Vigencia: ${data.vigenciaMinutos || 5} min.`
      );
    } catch (err) {
      setErrorPago(err.response?.data?.mensaje || 'Error al solicitar el código de seguridad 2FA');
    } finally {
      setLoading2fa(false);
    }
  };

  // Procesar Pago
  const handleProcesarPago = async (e) => {
    e.preventDefault();
    if (!refValidada) {
      alert('Debes validar la referencia con el servicio antes de continuar con el pago.');
      return;
    }
    if (!codigo2fa || codigo2fa.length < 4) {
      alert('Ingresa el código 2FA de 6 dígitos que fue enviado a tu correo.');
      return;
    }

    setLoadingPago(true);
    setErrorPago(null);
    setPagoResult(null);

    const valorTel = telefono.trim() || (referencia.trim().length === 10 ? referencia.trim() : undefined);
    const esTAE = selectedProduct?.tipoFront === 'TAE' || Number(idSer) === 133;
    const refFinal = esTAE ? undefined : (referencia.trim() || undefined);

    const payload = {
      numCuenta,
      idSer: Number(idSer),
      idProd: Number(idProd),
      monto: Number(monto),
      reference: refFinal,
      telefono: valorTel,
      '2FA': codigo2fa.trim(),
      upc: upc || undefined,
    };

    try {
      const res = await api.post('/pagos', payload);
      setPagoResult(res.data?.datos || res.data);
    } catch (err) {
      const msg = err.response?.data?.mensaje || err.response?.data?.message || 'Error al procesar el pago.';
      setErrorPago(msg);
      const datosRechazo = err.response?.data?.datos || {
        nombreProducto: nombreServicio,
        referencia: valorTel || refFinal || 'N/A',
        numAutorizacion: '-1',
        idTx: '-1',
        upc: upc || 'N/A',
        fechaTransaccion: new Date().toLocaleString(),
      };
      setPagoResult({
        ...datosRechazo,
        estatus: 'RECHAZADA',
        mensajeRespuesta: datosRechazo.mensajeRespuesta || msg,
        mensaje: msg,
      });
    } finally {
      setLoadingPago(false);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const provider = getProviderInfo(nombreServicio);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Pasarela de Pagos de Servicios</h1>
        <p className="text-sm text-slate-500 mt-1">
          Validación estricta de referencias con GestoPago y autorización bancaria con doble factor (2FA).
        </p>
      </div>

      {/* RESULTADO DEL PAGO (EXITOSO / RECHAZADO / PENDIENTE) */}
      {pagoResult ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xl space-y-6 text-center">
          {pagoResult.estatus === 'EXITOSA' || pagoResult.codigoRespuesta === '01' ? (
            <>
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 size={38} />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">¡Pago Confirmado y Exitoso!</h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                La operación fue autorizada y confirmada por el proveedor con código de respuesta{' '}
                <span className="font-semibold text-emerald-600 font-mono">01 (Aprobada)</span>.
              </p>
            </>
          ) : pagoResult.estatus === 'PENDIENTE_CONCILIACION' ? (
            <>
              <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <Clock size={38} />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">Transacción Pendiente</h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                El pago quedó pendiente de confirmación por el proveedor. Puedes conciliarlo más tarde en tu historial.
              </p>
            </>
          ) : (
            <>
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <AlertCircle size={38} />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">Pago Rechazado</h2>
              <p className="text-sm text-red-600 max-w-md mx-auto font-medium">
                {pagoResult.mensajeRespuesta || pagoResult.mensaje || 'El proveedor no autorizó la operación.'}
              </p>
            </>
          )}

          {/* Ticket Comprobante Digital */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-left max-w-md mx-auto font-mono text-xs space-y-3 shadow-inner">
            <div className="border-b border-dashed border-slate-300 pb-3 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-800 text-sm">COMPROBANTE DE PAGO</p>
                <p className="text-slate-400">GestoPago PuntoRed</p>
              </div>
              <ServiceLogo name={nombreServicio} size="sm" />
            </div>

            <div className="space-y-1.5 text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Servicio:</span>
                <span className="font-bold text-slate-800">{pagoResult.nombreProducto || nombreServicio}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Referencia:</span>
                <span className="font-semibold text-slate-800">{pagoResult.referencia || referencia || telefono || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Folio Autorización:</span>
                <span className={`font-bold ${pagoResult.estatus === 'RECHAZADA' ? 'text-red-600' : 'text-blue-600'}`}>
                  {pagoResult.numAutorizacion || pagoResult.folio || 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">ID Tx Proveedor:</span>
                <span className="text-slate-700">{pagoResult.idTxProveedor || pagoResult.idTx || pagoResult.transaccionId || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">UPC:</span>
                <span className="text-slate-700 font-mono">{pagoResult.upc || upc || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Fecha y Hora:</span>
                <span className="text-slate-700">{pagoResult.fechaTransaccion || new Date().toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Cuenta Origen:</span>
                <span className="text-slate-700 font-mono">•••• {numCuenta.slice(-4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Estado:</span>
                <span
                  className={`font-bold ${
                    pagoResult.estatus === 'RECHAZADA'
                      ? 'text-red-600'
                      : pagoResult.estatus === 'EXITOSA' || pagoResult.codigoRespuesta === '01'
                      ? 'text-emerald-600'
                      : 'text-slate-700'
                  }`}
                >
                  {pagoResult.estatus || (pagoResult.codigoRespuesta === '01' ? 'EXITOSA' : 'RECHAZADA')}
                </span>
              </div>
            </div>

            <div className="border-t border-dashed border-slate-300 pt-3 flex justify-between items-center text-sm font-bold text-slate-800">
              <span>{pagoResult.estatus === 'RECHAZADA' ? 'TOTAL DEBITADO (NO COBRADO):' : 'TOTAL DEBITADO:'}</span>
              <span className={`text-base ${pagoResult.estatus === 'RECHAZADA' ? 'text-red-600' : 'text-blue-600'}`}>
                {pagoResult.estatus === 'RECHAZADA' ? '$0.00 MXN' : `$${Number(monto).toFixed(2)} MXN`}
              </span>
            </div>

            {pagoResult.correoComprobante && (
              <p className="text-[11px] text-blue-600 font-sans text-center bg-blue-50 py-1 rounded-lg">
                ✓ Comprobante digital enviado a {pagoResult.correoComprobante}
              </p>
            )}

            <div className="border-t border-slate-200 pt-3 text-[10px] text-slate-500 font-sans leading-relaxed text-left">
              <p className="font-bold text-slate-700">Aclaraciones y Reclamaciones:</p>
              <p>
                {pagoResult.leyendaReclamacion ||
                  'Para cualquier duda o aclaración sobre esta transacción, comuníquese a nuestra Línea de Atención a Clientes al 800-000-0000 o al correo soporte@mibanco.com dentro de los 30 días naturales posteriores a la fecha de emisión. Conserve este comprobante para cualquier trámite.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handlePrintReceipt}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl transition cursor-pointer"
            >
              <Printer size={16} />
              <span>Imprimir Comprobante</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPagoResult(null);
                setRefValidada(false);
                setRefInfo(null);
                setCodigo2fa('');
                setMsg2fa(null);
                setReferencia('');
                setTelefono('');
              }}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-md transition cursor-pointer"
            >
              <RotateCcw size={16} />
              <span>Realizar Otro Pago</span>
            </button>
          </div>
        </div>
      ) : (
        /* FORMULARIO DE 2 PASOS */
        <div className="space-y-6">
          {/* Card del Servicio Seleccionado */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <ServiceLogo name={nombreServicio} size="lg" />
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 mb-1">
                  {provider.tag}
                </span>
                <h2 className="text-lg font-bold text-slate-800">{nombreServicio}</h2>
                <p className="text-xs text-slate-400 font-mono">
                  IdServicio: {idSer} • IdProducto: {idProd}
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate('/catalogo')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline shrink-0"
            >
              Cambiar servicio
            </button>
          </div>

          {/* PASO 1: Consulta y Validación de Referencia */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <h3 className="text-base font-bold text-slate-800">Consulta y Validación de Referencia</h3>
              </div>
              {refValidada && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  <Check size={14} /> Referencia Verificada
                </span>
              )}
            </div>

            <p className="text-xs text-slate-500">
              Ingresa el número de referencia, recibo o teléfono asociado al servicio. El sistema validará
              con la API de GestoPago el formato y estatus antes de habilitar el pago.
            </p>

            {refError && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Error de validación de referencia</p>
                  <p className="mt-0.5">{refError}</p>
                </div>
              </div>
            )}

            {refValidada && refInfo && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2.5">
                <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-emerald-600" />
                <div>
                  <p className="font-bold text-emerald-900">Referencia validada exitosamente</p>
                  <p className="mt-0.5">
                    {refInfo.mensaje} — Proveedor: <span className="font-semibold">{refInfo.servicio || nombreServicio}</span>
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Referencia de Pago (Contrato / Recibo)
                </label>
                <input
                  type="text"
                  value={referencia}
                  onChange={(e) => {
                    setReferencia(e.target.value);
                    setRefValidada(false);
                  }}
                  placeholder="Ej. 2572038101"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Número Telefónico (10 dígitos - recargas o TAE)
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  value={telefono}
                  onChange={(e) => {
                    setTelefono(e.target.value);
                    setRefValidada(false);
                  }}
                  placeholder="Ej. 4181234567"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleValidarReferencia}
              disabled={validandoRef || (!referencia && !telefono)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl transition shadow-sm disabled:opacity-50 cursor-pointer"
            >
              <Search size={14} className={validandoRef ? 'animate-spin' : ''} />
              <span>{validandoRef ? 'Consultando API GestoPago...' : 'Verificar y Validar Referencia'}</span>
            </button>
          </div>

          {/* PASO 2: Confirmación, 2FA y Procesamiento de Pago */}
          <form
            onSubmit={handleProcesarPago}
            className={`bg-white rounded-2xl border p-6 md:p-8 shadow-sm space-y-5 transition ${
              refValidada ? 'border-blue-300 ring-2 ring-blue-500/10' : 'border-slate-200 opacity-60 pointer-events-none'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                  2
                </span>
                <h3 className="text-base font-bold text-slate-800">Resumen y Autorización Bancaria (2FA)</h3>
              </div>
              <span className="text-xs text-slate-400">Paso Final</span>
            </div>

            {errorPago && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <span>{errorPago}</span>
              </div>
            )}

            {msg2fa && (
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-xs flex items-start gap-2.5">
                <ShieldCheck size={18} className="shrink-0 mt-0.5" />
                <span>{msg2fa}</span>
              </div>
            )}

            {/* Resumen de la Operación */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2">
              <p className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">Resumen de la Operación</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-slate-600 pt-1">
                <div>
                  <span className="text-slate-400 block">Proveedor:</span>
                  <span className="font-semibold text-slate-800">{nombreServicio}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Referencia:</span>
                  <span className="font-mono font-semibold text-slate-800">{referencia || telefono || 'Validada'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Comisión:</span>
                  <span className="font-semibold text-emerald-600">$0.00 MXN</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Total a Pagar:</span>
                  <span className="font-extrabold text-blue-600 text-sm">${Number(monto || 0).toFixed(2)} MXN</span>
                </div>
              </div>
            </div>

            {/* Cuenta Origen y Monto */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Cuenta Origen de Débito
                </label>
                {cuentas.length > 0 ? (
                  <select
                    value={numCuenta}
                    onChange={(e) => setNumCuenta(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {cuentas.map((c, i) => (
                      <option key={i} value={c.numeroCuenta || c.id}>
                        {c.numeroCuenta || c.id} — Saldo: ${Number(c.saldo?.saldoDisponible || c.saldo || 0).toFixed(2)} MXN
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={numCuenta}
                    onChange={(e) => setNumCuenta(e.target.value)}
                    placeholder="Número de cuenta (16 dígitos)"
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Importe del Pago ($ MXN)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={monto}
                  onChange={(e) => setMonto(e.target.value)}
                  placeholder="50.00"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Código 2FA */}
            <div className="pt-2 border-t border-slate-100">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Código de Doble Factor de Autenticación (2FA)
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  maxLength={6}
                  value={codigo2fa}
                  onChange={(e) => setCodigo2fa(e.target.value)}
                  placeholder="Ingresa los 6 dígitos"
                  required={refValidada}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono text-center tracking-widest font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <button
                  type="button"
                  onClick={handleSolicitar2fa}
                  disabled={loading2fa}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-2 shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  <Mail size={15} />
                  <span>{loading2fa ? 'Enviando correo...' : 'Solicitar Código 2FA'}</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {totpHabilitado
                  ? '✓ Google Authenticator activo: puedes ingresar el código de 6 dígitos de tu app o solicitarlo por correo.'
                  : 'El código de seguridad se enviará al correo registrado, o puedes vincular Google Authenticator.'}
              </p>

              {/* Sección Google Authenticator */}
              <div className="mt-3 pt-3 border-t border-slate-100">
                {totpHabilitado ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                      <ShieldCheck size={14} />
                      Google Authenticator Activo
                    </span>
                    <button
                      type="button"
                      onClick={handleConfigurarTotp}
                      disabled={loadingTotp}
                      className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 underline cursor-pointer disabled:opacity-50"
                    >
                      {loadingTotp ? 'Generando QR...' : 'Volver a vincular (generar nuevo QR)'}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={handleConfigurarTotp}
                      disabled={loadingTotp}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                    >
                      <ShieldCheck size={15} />
                      <span>{loadingTotp ? 'Generando QR...' : 'Vincular Google Authenticator (Código QR)'}</span>
                    </button>

                    {mostrarConfigTotp && totpSetup && (
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                        <p className="text-xs font-bold text-slate-800">Escanea este QR con tu app Google Authenticator:</p>
                        <div className="flex flex-col sm:flex-row items-center gap-4">
                          <img
                            src={totpSetup.qrUrl}
                            alt="QR Google Authenticator"
                            className="w-36 h-36 rounded-xl border border-slate-200 bg-white p-1"
                          />
                          <div className="space-y-2 text-xs text-slate-600 flex-1">
                            <p>Si no puedes escanear el QR, ingresa esta clave manualmente:</p>
                            <p className="font-mono font-bold text-slate-800 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 break-all">
                              {totpSetup.secret}
                            </p>
                            <div className="flex gap-2 pt-1">
                              <input
                                type="text"
                                maxLength={6}
                                value={codigoActivarTotp}
                                onChange={(e) => setCodigoActivarTotp(e.target.value)}
                                placeholder="Código 6 dígitos"
                                className="w-36 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-mono text-center font-bold"
                              />
                              <button
                                type="button"
                                onClick={handleActivarTotp}
                                disabled={loadingTotp}
                                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl cursor-pointer disabled:opacity-50"
                              >
                                Activar
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Botón de Confirmación Explícita */}
            <button
              type="submit"
              disabled={loadingPago || !refValidada}
              className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-blue-500/25 transition flex items-center justify-center gap-2 text-sm disabled:opacity-50 cursor-pointer"
            >
              <Send size={16} />
              <span>
                {loadingPago
                  ? 'Cifrando con AES-256 y enviando a GestoPago...'
                  : `Confirmar y Pagar $${Number(monto || 0).toFixed(2)} MXN`}
              </span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}