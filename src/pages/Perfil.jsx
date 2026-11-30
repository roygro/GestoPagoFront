import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  User,
  MapPin,
  Briefcase,
  ShieldCheck,
  Mail,
  Phone,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function Perfil() {
  const { user } = useAuth();
  const [perfil, setPerfil] = useState(null);
  const [loading, setLoading] = useState(true);

  // Google Authenticator (TOTP)
  const [totpHabilitado, setTotpHabilitado] = useState(false);
  const [mostrarConfigTotp, setMostrarConfigTotp] = useState(false);
  const [totpSetup, setTotpSetup] = useState(null);
  const [codigoActivarTotp, setCodigoActivarTotp] = useState('');
  const [loadingTotp, setLoadingTotp] = useState(false);
  const [msgTotp, setMsgTotp] = useState(null);
  const [errorTotp, setErrorTotp] = useState(null);

  useEffect(() => {
    const cargarDatos = async () => {
      setLoading(true);
      try {
        const [resPerfil, resTotp] = await Promise.allSettled([
          api.get('/clientes/mi-perfil'),
          api.get('/auth/2fa/totp/estado'),
        ]);

        if (resPerfil.status === 'fulfilled') {
          setPerfil(resPerfil.value.data?.datos || resPerfil.value.data);
        }
        if (resTotp.status === 'fulfilled') {
          setTotpHabilitado(Boolean(resTotp.value.data?.datos?.habilitado));
        }
      } catch (err) {
        console.warn('Error al cargar perfil:', err);
      } finally {
        setLoading(false);
      }
    };
    cargarDatos();
  }, [user]);

  const handleConfigurarTotp = async () => {
    setLoadingTotp(true);
    setErrorTotp(null);
    setMsgTotp(null);
    try {
      const res = await api.post('/auth/2fa/totp/configurar');
      setTotpHabilitado(false);
      setTotpSetup(res.data?.datos);
      setMostrarConfigTotp(true);
    } catch (err) {
      setErrorTotp(err.response?.data?.mensaje || 'No se pudo generar el QR de Google Authenticator.');
    } finally {
      setLoadingTotp(false);
    }
  };

  const handleActivarTotp = async () => {
    if (!codigoActivarTotp || codigoActivarTotp.trim().length !== 6) {
      setErrorTotp('Ingresa el código de 6 dígitos generado por Google Authenticator.');
      return;
    }
    setLoadingTotp(true);
    setErrorTotp(null);
    try {
      await api.post('/auth/2fa/totp/activar', { codigo: codigoActivarTotp.trim() });
      setTotpHabilitado(true);
      setMostrarConfigTotp(false);
      setTotpSetup(null);
      setCodigoActivarTotp('');
      setMsgTotp('✓ Google Authenticator activado correctamente.');
    } catch (err) {
      setErrorTotp(err.response?.data?.mensaje || 'El código de Google Authenticator es incorrecto.');
    } finally {
      setLoadingTotp(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
        <div className="h-32 bg-slate-200/70 rounded-3xl animate-pulse" />
        <div className="h-64 bg-slate-200/70 rounded-3xl animate-pulse" />
      </div>
    );
  }

  const nombreCompleto = perfil
    ? [perfil.nombre, perfil.segundoNombre, perfil.apellidoPaterno, perfil.apellidoMaterno]
        .filter(Boolean)
        .join(' ')
    : user?.usuario || 'Usuario';

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Mi Perfil y Seguridad</h1>
        <p className="text-sm text-slate-500 mt-1">
          Consulta tu información personal, domicilio y administra tu aplicación de autenticación (2FA).
        </p>
      </div>

      {/* Tarjeta Cabecera de Usuario */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-xl font-bold shadow-md shrink-0">
          {nombreCompleto.slice(0, 2).toUpperCase()}
        </div>
        <div className="text-center sm:text-left flex-1">
          <h2 className="text-xl font-bold text-slate-900">{nombreCompleto}</h2>
          <p className="text-xs text-slate-500 font-mono mt-0.5">Usuario: @{user?.usuario}</p>
          <div className="flex flex-wrap justify-center sm:justify-start gap-4 mt-2 text-xs text-slate-600">
            {perfil?.correoElectronico && (
              <span className="inline-flex items-center gap-1.5">
                <Mail size={14} className="text-blue-600" />
                {perfil.correoElectronico}
              </span>
            )}
            {perfil?.telefonoMovil && (
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Phone size={14} className="text-blue-600" />
                {perfil.telefonoMovil}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Datos Personales y Laborales */}
      {perfil && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
              <User size={16} />
              <span>Datos Personales</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">CURP:</span>
                <span className="font-mono font-semibold text-slate-800">{perfil.curp}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">RFC:</span>
                <span className="font-mono font-semibold text-slate-800">{perfil.rfc}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Fecha Nacimiento:</span>
                <span className="font-semibold text-slate-800">{perfil.fechaNacimiento}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Estado Civil:</span>
                <span className="font-semibold text-slate-800">{perfil.estadoCivil}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Nacionalidad:</span>
                <span className="font-semibold text-slate-800">{perfil.nacionalidad}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
                <Briefcase size={16} />
                <span>Información Laboral</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Empresa:</span>
                  <span className="font-semibold text-slate-800">{perfil.empresa || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Profesión:</span>
                  <span className="font-semibold text-slate-800">{perfil.ocupacion}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Ingreso Mensual:</span>
                  <span className="font-bold text-emerald-600">
                    ${Number(perfil.ingresoMensual || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
                  </span>
                </div>
              </div>
            </div>

            {perfil.domicilio && (
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase tracking-wider">
                  <MapPin size={16} />
                  <span>Domicilio</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {perfil.domicilio.calle} #{perfil.domicilio.numeroExterior}
                  {perfil.domicilio.numeroInterior ? ` Int. ${perfil.domicilio.numeroInterior}` : ''}, Col.{' '}
                  {perfil.domicilio.colonia}, CP {perfil.domicilio.codigoPostal}, {perfil.domicilio.municipio},{' '}
                  {perfil.domicilio.estado}.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Seguridad: Google Authenticator */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
            <ShieldCheck size={18} className="text-blue-600" />
            <span>Seguridad 2FA — Google Authenticator</span>
          </div>
          {totpHabilitado && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              <CheckCircle2 size={14} />
              Activo
            </span>
          )}
        </div>

        {msgTotp && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <span>{msgTotp}</span>
          </div>
        )}

        {errorTotp && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{errorTotp}</span>
          </div>
        )}

        <p className="text-xs text-slate-500">
          Vincula la app Google Authenticator para generar códigos de 6 dígitos en tu celular y autorizar tus pagos sin depender del correo.
        </p>

        <div>
          <button
            type="button"
            onClick={handleConfigurarTotp}
            disabled={loadingTotp}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition cursor-pointer disabled:opacity-50"
          >
            {loadingTotp
              ? 'Generando QR...'
              : totpHabilitado
              ? 'Volver a vincular (generar nuevo QR)'
              : 'Vincular Google Authenticator (Código QR)'}
          </button>
        </div>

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
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl cursor-pointer disabled:opacity-50"
                  >
                    Activar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
