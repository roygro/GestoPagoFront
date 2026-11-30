import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Wallet,
  UserPlus,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Briefcase,
  User,
  Lock,
  Search,
  Eye,
  EyeOff
} from 'lucide-react';

// Limpia acentos y caracteres especiales para generar el prefijo de CURP/RFC
const normalizarTexto = (texto) =>
  (texto || '')
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-ZÑ\s]/g, '');

const obtenerPrimeraVocalInterna = (palabra) => {
  const limpia = normalizarTexto(palabra);
  for (let i = 1; i < limpia.length; i++) {
    if ('AEIOU'.includes(limpia[i])) {
      return limpia[i];
    }
  }
  return 'X';
};

const calcularPrefijosCurpRfc = ({ nombre, segundoNombre, apellidoPaterno, apellidoMaterno, fechaNacimiento, sexo }) => {
  const pat = normalizarTexto(apellidoPaterno);
  const mat = normalizarTexto(apellidoMaterno);
  const nom = normalizarTexto(nombre);
  const nom2 = normalizarTexto(segundoNombre);

  if (!pat || pat.length < 2 || !nom || !fechaNacimiento || fechaNacimiento.length < 10) {
    return { curpPrefix: '', rfcPrefix: '' };
  }

  const l1 = pat[0] === 'Ñ' ? 'X' : pat[0];
  const l2 = obtenerPrimeraVocalInterna(pat);
  const l3 = mat ? (mat[0] === 'Ñ' ? 'X' : mat[0]) : 'X';

  // Regla oficial: si el primer nombre es JOSE o MARIA y tiene segundo nombre, se usa el segundo
  let nombreParaInicial = nom;
  if ((nom === 'JOSE' || nom === 'MARIA') && nom2) {
    nombreParaInicial = nom2;
  }
  const l4 = nombreParaInicial[0] === 'Ñ' ? 'X' : nombreParaInicial[0];

  // fechaNacimiento viene en formato YYYY-MM-DD
  const partes = fechaNacimiento.split('-');
  if (partes.length !== 3) return { curpPrefix: '', rfcPrefix: '' };
  const yy = partes[0].slice(-2);
  const mm = partes[1];
  const dd = partes[2];

  const base10 = `${l1}${l2}${l3}${l4}${yy}${mm}${dd}`;
  const letraSexo = sexo === 'M' ? 'H' : sexo === 'F' ? 'M' : '';

  return {
    rfcPrefix: base10,
    curpPrefix: base10 + letraSexo,
  };
};

// Obtiene un monto numérico representativo (> 0) para un rango salarial
const montoRepresentativoRango = (rango) => {
  if (!rango) return '15000.00';
  const min = Number(rango.minimo || 0);
  const max = Number(rango.maximo || 0);
  if (min <= 0 && max > 0) return (max / 2).toFixed(2);
  if (min > 0 && max > min && max < 900000) return ((min + max) / 2).toFixed(2);
  if (min > 0) return min.toFixed(2);
  return '15000.00';
};

export default function Registro() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [pasoActual, setPasoActual] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [correoDuplicado, setCorreoDuplicado] = useState(false);
  const [clienteIdCreado, setClienteIdCreado] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess] = useState(false);

  // Catálogos
  const [estadosCiviles, setEstadosCiviles] = useState([]);
  const [nacionalidades, setNacionalidades] = useState([]);
  const [profesiones, setProfesiones] = useState([]);
  const [rangosSalario, setRangosSalario] = useState([]);

  // Códigos postales
  const [buscandoCp, setBuscandoCp] = useState(false);
  const [coloniasDisponibles, setColoniasDisponibles] = useState([]);
  const [cpMensaje, setCpMensaje] = useState(null);

  // Guarda los últimos prefijos autogenerados para no sobreescribir el sufijo del usuario
  const prevPrefixesRef = useRef({ curpPrefix: '', rfcPrefix: '' });

  // Formulario
  const [form, setForm] = useState({
    // Paso 1: Personales
    nombre: '',
    segundoNombre: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    fechaNacimiento: '1998-05-15',
    curp: '',
    rfc: '',
    sexo: 'M',
    nacionalidad: 'Mexicano',
    estadoCivil: 'SOLTERO',

    // Paso 2: Domicilio
    domicilio: {
      codigoPostal: '',
      estado: '',
      municipio: '',
      colonia: '',
      calle: '',
      numeroExterior: '',
      numeroInterior: '',
    },

    // Paso 3: Laboral
    empresa: '',
    ocupacion: 'Ingeniería en Sistemas / Software',
    ingresoMensual: '15000.00',

    // Paso 4: Contacto y Credenciales
    correoElectronico: '',
    telefonoMovil: '',
    usuario: '',
    password: '',
    confirmPassword: '',
  });

  // Cargar catálogos al montar el componente
  useEffect(() => {
    const cargarCatalogos = async () => {
      try {
        const [resCiviles, resNac, resProf, resRangos] = await Promise.allSettled([
          api.get('/catalogos/estado-civil'),
          api.get('/catalogos/nacionalidades'),
          api.get('/catalogos/profesiones'),
          api.get('/catalogos/rangos-salario'),
        ]);

        if (resCiviles.status === 'fulfilled') {
          const list = resCiviles.value.data?.datos || [];
          setEstadosCiviles(list);
          if (list.length > 0) setForm((p) => ({ ...p, estadoCivil: list[0].clave }));
        }

        if (resNac.status === 'fulfilled') {
          const list = resNac.value.data?.datos || [];
          setNacionalidades(list);
          if (list.length > 0) setForm((p) => ({ ...p, nacionalidad: list[0].nacionalidad }));
        }

        if (resProf.status === 'fulfilled') {
          const list = resProf.value.data?.datos || [];
          setProfesiones(list);
          if (list.length > 0) setForm((p) => ({ ...p, ocupacion: list[0].nombre }));
        }

        if (resRangos.status === 'fulfilled') {
          const list = resRangos.value.data?.datos || [];
          setRangosSalario(list);
          if (list.length > 0) {
            setForm((p) => ({ ...p, ingresoMensual: montoRepresentativoRango(list[0]) }));
          }
        }
      } catch (err) {
        console.warn('Error al cargar catálogos:', err);
      }
    };
    cargarCatalogos();
  }, []);

  // Autogenerar prefijos de CURP y RFC cuando cambian los datos base
  useEffect(() => {
    const { curpPrefix, rfcPrefix } = calcularPrefijosCurpRfc(form);
    const prev = prevPrefixesRef.current;

    if (!curpPrefix && !rfcPrefix) return;

    setForm((current) => {
      let nextCurp = current.curp;
      let nextRfc = current.rfc;

      if (curpPrefix) {
        if (!current.curp || current.curp === prev.curpPrefix) {
          nextCurp = curpPrefix;
        } else if (prev.curpPrefix && current.curp.startsWith(prev.curpPrefix)) {
          const suffix = current.curp.slice(prev.curpPrefix.length);
          nextCurp = (curpPrefix + suffix).slice(0, 18);
        }
      }

      if (rfcPrefix) {
        if (!current.rfc || current.rfc === prev.rfcPrefix) {
          nextRfc = rfcPrefix;
        } else if (prev.rfcPrefix && current.rfc.startsWith(prev.rfcPrefix)) {
          const suffix = current.rfc.slice(prev.rfcPrefix.length);
          nextRfc = (rfcPrefix + suffix).slice(0, 13);
        }
      }

      if (nextCurp === current.curp && nextRfc === current.rfc) {
        return current;
      }
      return { ...current, curp: nextCurp, rfc: nextRfc };
    });

    prevPrefixesRef.current = { curpPrefix, rfcPrefix };
  }, [
    form.nombre,
    form.segundoNombre,
    form.apellidoPaterno,
    form.apellidoMaterno,
    form.fechaNacimiento,
    form.sexo,
  ]);

  // Verificar en tiempo real que el correo no esté ya registrado
  useEffect(() => {
    const email = form.correoElectronico.trim();
    if (!email || validarCampo('correoElectronico', email, form)) {
      setCorreoDuplicado(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await api.get(`/clientes/existe-correo?correo=${encodeURIComponent(email)}`);
        const existe = Boolean(res.data?.datos?.existe);
        setCorreoDuplicado(existe);
        setFieldErrors((prev) => {
          const copy = { ...prev };
          if (existe) {
            copy.correoElectronico = 'Este correo electrónico ya está registrado.';
          } else if (copy.correoElectronico === 'Este correo electrónico ya está registrado.') {
            delete copy.correoElectronico;
          }
          return copy;
        });
      } catch (err) {
        // Ignorar error de red en pre-validación; el backend también valida al enviar
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [form.correoElectronico]);

  // Valida un campo individual en tiempo real
  const validarCampo = (name, value, currentForm) => {
    const val = (value ?? '').toString().trim();
    const regexNombre = /^\p{L}[\p{L}' -]{1,49}$/u;

    switch (name) {
      case 'nombre':
        if (!val) return 'El primer nombre es obligatorio.';
        if (val.length < 2 || val.length > 50) return 'El nombre debe tener entre 2 y 50 caracteres.';
        if (!regexNombre.test(val)) return 'Solo se permiten letras, espacios, apóstrofes o guiones.';
        return null;

      case 'segundoNombre':
        if (!val) return null; // Opcional
        if (val.length < 2 || val.length > 50) return 'El segundo nombre debe tener entre 2 y 50 caracteres.';
        if (!/^[\p{L}' -]{2,50}$/u.test(val)) return 'Solo se permiten letras, espacios, apóstrofes o guiones.';
        return null;

      case 'apellidoPaterno':
        if (!val) return 'El apellido paterno es obligatorio.';
        if (val.length < 2 || val.length > 50) return 'Debe tener entre 2 y 50 caracteres.';
        if (!regexNombre.test(val)) return 'Solo se permiten letras, espacios, apóstrofes o guiones.';
        return null;

      case 'apellidoMaterno':
        if (!val) return 'El apellido materno es obligatorio.';
        if (val.length < 2 || val.length > 50) return 'Debe tener entre 2 y 50 caracteres.';
        if (!regexNombre.test(val)) return 'Solo se permiten letras, espacios, apóstrofes o guiones.';
        return null;

      case 'fechaNacimiento': {
        if (!val) return 'La fecha de nacimiento es obligatoria.';
        const hoy = new Date();
        const nac = new Date(val + 'T00:00:00');
        let edad = hoy.getFullYear() - nac.getFullYear();
        const m = hoy.getMonth() - nac.getMonth();
        if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--;
        if (nac > hoy) return 'La fecha de nacimiento no puede ser futura.';
        if (edad < 18) return 'Debes ser mayor de 18 años para registrarte.';
        return null;
      }

      case 'curp': {
        const curp = val.toUpperCase();
        if (!curp) return 'La CURP es obligatoria.';
        if (!/^[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z0-9]{2}$/.test(curp)) {
          return 'CURP inválida (debe tener 18 caracteres con formato oficial).';
        }
        if (currentForm.fechaNacimiento) {
          const yymmdd = currentForm.fechaNacimiento.replace(/-/g, '').slice(2, 8);
          if (curp.slice(4, 10) !== yymmdd) {
            return 'La fecha en la CURP no coincide con la fecha de nacimiento.';
          }
        }
        return null;
      }

      case 'rfc': {
        const rfc = val.toUpperCase();
        if (!rfc) return 'El RFC es obligatorio.';
        if (!/^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{2,3}$/.test(rfc)) {
          return 'RFC inválido (debe tener 12 o 13 caracteres).';
        }
        if (rfc.length === 13 && currentForm.fechaNacimiento) {
          const yymmdd = currentForm.fechaNacimiento.replace(/-/g, '').slice(2, 8);
          if (rfc.slice(4, 10) !== yymmdd) {
            return 'La fecha en el RFC no coincide con la fecha de nacimiento.';
          }
        }
        return null;
      }

      case 'sexo':
      case 'estadoCivil':
      case 'nacionalidad':
        return !val ? 'Selecciona una opción.' : null;

      case 'domicilio.codigoPostal':
        if (!val) return 'El código postal es obligatorio.';
        if (!/^\d{5}$/.test(val)) return 'Debe contener exactamente 5 dígitos numéricos.';
        return null;

      case 'domicilio.estado':
        return !val ? 'El estado es obligatorio.' : null;

      case 'domicilio.municipio':
        return !val ? 'El municipio es obligatorio.' : null;

      case 'domicilio.colonia':
        return !val ? 'La colonia es obligatoria.' : null;

      case 'domicilio.calle':
        if (!val) return 'La calle es obligatoria.';
        if (val.length < 2 || val.length > 100) return 'La calle debe tener entre 2 y 100 caracteres.';
        return null;

      case 'domicilio.numeroExterior':
        if (!val) return 'El número exterior es obligatorio.';
        if (val.length > 10) return 'No debe exceder 10 caracteres.';
        return null;

      case 'domicilio.numeroInterior':
        return val.length > 10 ? 'No debe exceder 10 caracteres.' : null;

      case 'empresa':
        if (!val) return 'El nombre de la empresa es obligatorio.';
        if (val.length < 3 || val.length > 150) return 'La empresa debe tener entre 3 y 150 caracteres.';
        return null;

      case 'ocupacion':
        return !val ? 'Selecciona una profesión del catálogo.' : null;

      case 'ingresoMensual':
        return !val || Number(val) <= 0 ? 'Selecciona un rango salarial válido.' : null;

      case 'correoElectronico': {
        const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
        if (!val) return 'El correo electrónico es obligatorio.';
        if (!emailRegex.test(val)) return 'Ingresa un correo válido (ej. usuario@gmail.com).';
        if (val.length > 100) return 'El correo no debe exceder 100 caracteres.';
        const dominio = val.split('@')[1]?.toLowerCase() || '';
        const dominiosPermitidos = new Set([
          'gmail.com', 'hotmail.com', 'hotmail.es', 'outlook.com', 'outlook.es',
          'live.com', 'live.com.mx', 'yahoo.com', 'yahoo.com.mx', 'yahoo.es',
          'icloud.com', 'me.com', 'proton.me', 'protonmail.com', 'msn.com', 'aol.com',
        ]);
        const esInstitucional = dominio.endsWith('.edu.mx') || dominio.endsWith('.gob.mx') || dominio.endsWith('.org.mx') || dominio.endsWith('.edu');
        if (!dominiosPermitidos.has(dominio) && !esInstitucional) {
          return 'Usa un dominio reconocido (@gmail.com, @hotmail.com, @outlook.com, @yahoo.com o .edu.mx).';
        }
        return null;
      }

      case 'telefonoMovil':
        if (!val) return 'El teléfono móvil es obligatorio.';
        if (!/^\d{10}$/.test(val)) return 'Debe contener exactamente 10 dígitos numéricos.';
        return null;

      case 'usuario':
        if (!val) return 'El nombre de usuario es obligatorio.';
        if (!/^[A-Za-z0-9._-]{4,50}$/.test(val)) {
          return 'Debe tener entre 4 y 50 caracteres (letras, números, punto, guion o guion bajo, sin espacios).';
        }
        return null;

      case 'password':
        if (!value) return 'La contraseña es obligatoria.';
        if (value.length < 8 || value.length > 72) {
          return 'La contraseña debe tener entre 8 y 72 caracteres.';
        }
        if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)\S+$/.test(value)) {
          return 'Debe incluir al menos 1 mayúscula, 1 minúscula y 1 número, sin espacios.';
        }
        return null;

      case 'confirmPassword':
        if (!value) return 'Confirma tu contraseña.';
        if (value !== currentForm.password) return 'Las contraseñas no coinciden.';
        return null;

      default:
        return null;
    }
  };

  const clearFieldError = (fieldName) => {
    setFieldErrors((prev) => {
      if (!prev[fieldName]) return prev;
      const copy = { ...prev };
      delete copy[fieldName];
      return copy;
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const finalValue = name === 'curp' || name === 'rfc' ? value.toUpperCase() : value;

    let nextForm;
    if (name.startsWith('domicilio.')) {
      const field = name.split('.')[1];
      nextForm = {
        ...form,
        domicilio: { ...form.domicilio, [field]: finalValue },
      };

      // Si cambió el código postal y tiene 5 dígitos, consultar automáticamente la API
      if (field === 'codigoPostal') {
        if (finalValue.trim().length === 5 && /^\d{5}$/.test(finalValue.trim())) {
          consultarCodigoPostal(finalValue.trim());
        } else {
          setCpMensaje(null);
        }
      }
    } else {
      nextForm = { ...form, [name]: finalValue };
    }

    setForm(nextForm);

    // Validación en tiempo real al escribir
    const errMsg = validarCampo(name, finalValue, nextForm);
    setFieldErrors((prev) => {
      const copy = { ...prev };
      if (errMsg) {
        copy[name] = errMsg;
      } else {
        delete copy[name];
      }

      // Revalidar campos dependientes si ya tienen valor
      if (name === 'fechaNacimiento') {
        if (nextForm.curp) {
          const curpErr = validarCampo('curp', nextForm.curp, nextForm);
          if (curpErr) copy.curp = curpErr;
          else delete copy.curp;
        }
        if (nextForm.rfc) {
          const rfcErr = validarCampo('rfc', nextForm.rfc, nextForm);
          if (rfcErr) copy.rfc = rfcErr;
          else delete copy.rfc;
        }
      }
      if (name === 'password' && nextForm.confirmPassword) {
        const confErr = validarCampo('confirmPassword', nextForm.confirmPassword, nextForm);
        if (confErr) copy.confirmPassword = confErr;
        else delete copy.confirmPassword;
      }

      return copy;
    });
  };

  const consultarCodigoPostal = async (cp) => {
    setBuscandoCp(true);
    setCpMensaje(null);
    try {
      const res = await api.get(`/catalogos/cp/${cp}`);
      const data = res.data?.datos;
      if (data) {
        const colonias = Array.isArray(data.colonias) ? data.colonias : [];
        setColoniasDisponibles(colonias);
        setForm((prev) => ({
          ...prev,
          domicilio: {
            ...prev.domicilio,
            estado: data.estado || '',
            municipio: data.municipio || '',
            colonia: colonias.length > 0 ? colonias[0] : prev.domicilio.colonia,
          },
        }));
        clearFieldError('domicilio.estado');
        clearFieldError('domicilio.municipio');
        clearFieldError('domicilio.colonia');
        setCpMensaje(`✓ CP ${cp} ubicado: ${data.municipio}, ${data.estado}`);
      }
    } catch (err) {
      setCpMensaje('No se pudo autocompletar el CP. Ingrésalo manualmente.');
    } finally {
      setBuscandoCp(false);
    }
  };

  // Validaciones completas por sección: evalúa TODOS los campos del paso y marca en rojo los inválidos
  const validarPaso = (paso) => {
    const camposPorPaso = {
      1: ['nombre', 'segundoNombre', 'apellidoPaterno', 'apellidoMaterno', 'fechaNacimiento', 'sexo', 'estadoCivil', 'curp', 'rfc', 'nacionalidad'],
      2: ['domicilio.codigoPostal', 'domicilio.estado', 'domicilio.municipio', 'domicilio.colonia', 'domicilio.calle', 'domicilio.numeroExterior', 'domicilio.numeroInterior'],
      3: ['empresa', 'ocupacion', 'ingresoMensual'],
      4: ['correoElectronico', 'telefonoMovil', 'usuario', 'password', 'confirmPassword'],
    };

    const errs = {};
    (camposPorPaso[paso] || []).forEach((campo) => {
      const valor = campo.startsWith('domicilio.') ? form.domicilio[campo.split('.')[1]] : form[campo];
      const msg = validarCampo(campo, valor, form);
      if (msg) errs[campo] = msg;
    });
    if (paso === 4 && !errs.correoElectronico && correoDuplicado) {
      errs.correoElectronico = 'Este correo electrónico ya está registrado.';
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setError('Por favor corrige los campos marcados en rojo antes de continuar.');
      return false;
    }

    setError(null);
    return true;
  };

  const handleSiguiente = (e) => {
    e.preventDefault();
    if (validarPaso(pasoActual)) {
      setPasoActual((prev) => Math.min(prev + 1, 4));
    }
  };

  const handleAnterior = () => {
    setError(null);
    setFieldErrors({});
    setPasoActual((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validarPaso(4)) return;

    setLoading(true);
    setError(null);

    try {
      // 1. Registrar cliente en el backend (si aún no se creó en un intento previo)
      let clienteId = clienteIdCreado;
      if (!clienteId) {
        const clientePayload = {
          nombre: form.nombre.trim(),
          segundoNombre: form.segundoNombre.trim() || null,
          apellidoPaterno: form.apellidoPaterno.trim(),
          apellidoMaterno: form.apellidoMaterno.trim(),
          fechaNacimiento: form.fechaNacimiento,
          curp: form.curp.trim().toUpperCase(),
          rfc: form.rfc.trim().toUpperCase(),
          sexo: form.sexo,
          nacionalidad: form.nacionalidad,
          estadoCivil: form.estadoCivil,
          correoElectronico: form.correoElectronico.trim(),
          telefonoMovil: form.telefonoMovil.trim(),
          ocupacion: form.ocupacion.trim(),
          empresa: form.empresa.trim(),
          ingresoMensual: Number(form.ingresoMensual),
          domicilio: {
            calle: form.domicilio.calle.trim(),
            numeroExterior: form.domicilio.numeroExterior.trim(),
            numeroInterior: form.domicilio.numeroInterior.trim() || null,
            colonia: form.domicilio.colonia.trim(),
            municipio: form.domicilio.municipio.trim(),
            estado: form.domicilio.estado.trim(),
            codigoPostal: form.domicilio.codigoPostal.trim(),
            pais: 'México',
          },
        };

        const resCliente = await api.post('/clientes', clientePayload);
        const clienteCreado = resCliente.data?.datos || resCliente.data;
        clienteId = clienteCreado.id;

        if (!clienteId) {
          throw new Error('No se recibió el ID del cliente registrado.');
        }
        setClienteIdCreado(clienteId);
      }

      // 2. Crear credenciales de acceso para el cliente
      const credencialesPayload = {
        clienteId: clienteId,
        usuario: form.usuario.trim(),
        password: form.password,
      };

      await api.post('/auth/credenciales', credencialesPayload);

      setSuccess(true);

      // 3. Iniciar sesión automáticamente
      const loginRes = await login(form.usuario.trim(), form.password);
      if (loginRes.success) {
        setTimeout(() => {
          navigate('/');
        }, 1500);
      } else {
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (err) {
      const data = err.response?.data;
      const erroresBackend = data?.errores || data?.errors;
      let mensajeDetalle = data?.mensaje || data?.message || 'Error al procesar el registro de usuario.';

      if (Array.isArray(erroresBackend)) {
        const mapped = {};
        const textos = [];
        erroresBackend.forEach((e) => {
          if (e.campo && e.mensaje) {
            mapped[e.campo] = e.mensaje;
            textos.push(`${e.campo}: ${e.mensaje}`);
          }
        });
        setFieldErrors((prev) => ({ ...prev, ...mapped }));
        if (textos.length > 0) {
          mensajeDetalle = `${mensajeDetalle} — ${textos.join(' | ')}`;
        }
      } else if (erroresBackend && typeof erroresBackend === 'object') {
        setFieldErrors((prev) => ({ ...prev, ...erroresBackend }));
      }
      setError(mensajeDetalle);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (fieldName, extra = '') =>
    `w-full px-3 py-2 rounded-xl border text-xs transition focus:outline-none focus:ring-2 ${
      fieldErrors[fieldName]
        ? 'border-red-500 bg-red-50/40 text-red-900 focus:ring-red-500'
        : 'border-slate-200 focus:ring-blue-500'
    } ${extra}`;

  const renderFieldError = (fieldName) =>
    fieldErrors[fieldName] ? (
      <p className="text-[11px] text-red-600 font-medium mt-1">{fieldErrors[fieldName]}</p>
    ) : null;

  const pasos = [
    { num: 1, titulo: 'Datos Personales', icono: User },
    { num: 2, titulo: 'Domicilio y CP', icono: MapPin },
    { num: 3, titulo: 'Laboral y Salario', icono: Briefcase },
    { num: 4, titulo: 'Contacto y Acceso', icono: Lock },
  ];

  const rangosFallback = [
    { id: 1, descripcion: 'Menos de $10,000.00 MXN', minimo: 0, maximo: 10000 },
    { id: 2, descripcion: '$10,001.00 - $20,000.00 MXN', minimo: 10001, maximo: 20000 },
    { id: 3, descripcion: '$20,001.00 - $35,000.00 MXN', minimo: 20001, maximo: 35000 },
    { id: 4, descripcion: '$35,001.00 - $50,000.00 MXN', minimo: 35001, maximo: 50000 },
    { id: 5, descripcion: 'Más de $50,000.00 MXN', minimo: 50001, maximo: 999999 },
  ];
  const listaRangos = rangosSalario.length > 0 ? rangosSalario : rangosFallback;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-8">
      <div className="max-w-2xl w-full bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-10 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
          >
            <ArrowLeft size={16} />
            <span>Volver al Login</span>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md">
              <Wallet size={18} />
            </div>
            <span className="font-bold text-slate-800 text-sm">GestoPago</span>
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Registro de Nuevo Usuario</h1>
          <p className="text-xs text-slate-500 mt-1">
            Registro modular por pasos. Todos tus datos quedan asegurados bajo cifrado y validaciones bancarias.
          </p>
        </div>

        {/* Indicador visual de Pasos (Wizard) */}
        <div className="grid grid-cols-4 gap-2 border-b border-slate-100 pb-5">
          {pasos.map((p) => {
            const activo = pasoActual === p.num;
            const completado = pasoActual > p.num;
            return (
              <div
                key={p.num}
                className={`text-center p-2 rounded-2xl transition border ${
                  activo
                    ? 'bg-blue-50 border-blue-200 text-blue-600'
                    : completado
                    ? 'bg-slate-50 border-slate-200 text-emerald-600'
                    : 'bg-transparent border-transparent text-slate-400 opacity-60'
                }`}
              >
                <div
                  className={`w-7 h-7 mx-auto rounded-full flex items-center justify-center text-xs font-bold mb-1 ${
                    activo
                      ? 'bg-blue-600 text-white shadow-sm'
                      : completado
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {completado ? '✓' : p.num}
                </div>
                <span className="text-[11px] font-semibold block truncate">{p.titulo}</span>
              </div>
            );
          })}
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2.5">
            <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-emerald-600" />
            <div>
              <p className="font-bold">¡Registro completado con éxito!</p>
              <p className="mt-0.5">Iniciando sesión y redirigiendo al panel principal...</p>
            </div>
          </div>
        )}

        <form noValidate onSubmit={pasoActual === 4 ? handleSubmit : handleSiguiente} className="space-y-5">
          {/* PASO 1: DATOS PERSONALES */}
          {pasoActual === 1 && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600">Paso 1: Datos Personales</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Primer Nombre * (mín. 2 car.)</label>
                  <input
                    type="text"
                    name="nombre"
                    maxLength={50}
                    value={form.nombre}
                    onChange={handleChange}
                    placeholder="Juan"
                    className={inputClass('nombre')}
                  />
                  {renderFieldError('nombre')}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Segundo Nombre (Opcional)</label>
                  <input
                    type="text"
                    name="segundoNombre"
                    maxLength={50}
                    value={form.segundoNombre}
                    onChange={handleChange}
                    placeholder="Carlos (opcional)"
                    className={inputClass('segundoNombre')}
                  />
                  {renderFieldError('segundoNombre')}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Apellido Paterno * (mín. 2 car.)</label>
                  <input
                    type="text"
                    name="apellidoPaterno"
                    maxLength={50}
                    value={form.apellidoPaterno}
                    onChange={handleChange}
                    placeholder="Pérez"
                    className={inputClass('apellidoPaterno')}
                  />
                  {renderFieldError('apellidoPaterno')}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Apellido Materno * (mín. 2 car.)</label>
                  <input
                    type="text"
                    name="apellidoMaterno"
                    maxLength={50}
                    value={form.apellidoMaterno}
                    onChange={handleChange}
                    placeholder="López"
                    className={inputClass('apellidoMaterno')}
                  />
                  {renderFieldError('apellidoMaterno')}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha Nacimiento *</label>
                  <input
                    type="date"
                    name="fechaNacimiento"
                    value={form.fechaNacimiento}
                    onChange={handleChange}
                    className={inputClass('fechaNacimiento')}
                  />
                  {renderFieldError('fechaNacimiento')}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Sexo *</label>
                  <select
                    name="sexo"
                    value={form.sexo}
                    onChange={handleChange}
                    className={inputClass('sexo')}
                  >
                    <option value="M">Masculino (M)</option>
                    <option value="F">Femenino (F)</option>
                    <option value="Otros">Otros</option>
                  </select>
                  {renderFieldError('sexo')}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Estado Civil *</label>
                  <select
                    name="estadoCivil"
                    value={form.estadoCivil}
                    onChange={handleChange}
                    className={inputClass('estadoCivil')}
                  >
                    {estadosCiviles.length > 0 ? (
                      estadosCiviles.map((ec, i) => (
                        <option key={i} value={ec.clave}>
                          {ec.descripcion || ec.clave}
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="SOLTERO">Soltero(a)</option>
                        <option value="CASADO">Casado(a)</option>
                        <option value="UNION_LIBRE">Unión Libre</option>
                      </>
                    )}
                  </select>
                  {renderFieldError('estadoCivil')}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">CURP (18 car.) *</label>
                  <input
                    type="text"
                    name="curp"
                    maxLength={18}
                    value={form.curp}
                    onChange={handleChange}
                    placeholder="PELJ980515HGTRPN09"
                    className={inputClass('curp', 'font-mono uppercase')}
                  />
                  {renderFieldError('curp')}
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Se autogenera el inicio; completa los caracteres restantes (estado, consonantes y homoclave).
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">RFC (12-13 car.) *</label>
                  <input
                    type="text"
                    name="rfc"
                    maxLength={13}
                    value={form.rfc}
                    onChange={handleChange}
                    placeholder="PELJ980515AB1"
                    className={inputClass('rfc', 'font-mono uppercase')}
                  />
                  {renderFieldError('rfc')}
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Se autogeneran los primeros 10 caracteres; completa la homoclave (2-3 caracteres).
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nacionalidad *</label>
                <select
                  name="nacionalidad"
                  value={form.nacionalidad}
                  onChange={handleChange}
                  className={inputClass('nacionalidad')}
                >
                  {nacionalidades.length > 0 ? (
                    nacionalidades.map((n, i) => (
                      <option key={i} value={n.nacionalidad}>
                        {n.nacionalidad} ({n.pais})
                      </option>
                    ))
                  ) : (
                    <option value="Mexicano">Mexicano</option>
                  )}
                </select>
                {renderFieldError('nacionalidad')}
              </div>
            </div>
          )}

          {/* PASO 2: DOMICILIO Y CÓDIGO POSTAL */}
          {pasoActual === 2 && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Paso 2: Domicilio y Autocompletado por Código Postal
              </h3>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl text-xs text-blue-800 flex items-center justify-between">
                <span>Al ingresar los 5 dígitos de tu CP, se cargarán el Estado, Municipio y Colonias automáticamente.</span>
                {buscandoCp && <Search size={16} className="animate-spin text-blue-600 shrink-0 ml-2" />}
              </div>

              {cpMensaje && (
                <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5">
                  {cpMensaje}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Código Postal (5 dígitos) *</label>
                  <input
                    type="text"
                    maxLength={5}
                    name="domicilio.codigoPostal"
                    value={form.domicilio.codigoPostal}
                    onChange={handleChange}
                    placeholder="37800"
                    className={inputClass('domicilio.codigoPostal', 'font-mono font-bold')}
                  />
                  {renderFieldError('domicilio.codigoPostal')}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Estado *</label>
                  <input
                    type="text"
                    name="domicilio.estado"
                    value={form.domicilio.estado}
                    onChange={handleChange}
                    placeholder="Guanajuato"
                    className={inputClass('domicilio.estado', 'bg-slate-50')}
                  />
                  {renderFieldError('domicilio.estado')}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Municipio / Alcaldía *</label>
                  <input
                    type="text"
                    name="domicilio.municipio"
                    value={form.domicilio.municipio}
                    onChange={handleChange}
                    placeholder="Dolores Hidalgo"
                    className={inputClass('domicilio.municipio', 'bg-slate-50')}
                  />
                  {renderFieldError('domicilio.municipio')}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Colonia *</label>
                  {coloniasDisponibles.length > 0 ? (
                    <select
                      name="domicilio.colonia"
                      value={form.domicilio.colonia}
                      onChange={handleChange}
                      className={inputClass('domicilio.colonia', 'font-medium')}
                    >
                      {coloniasDisponibles.map((col, idx) => (
                        <option key={idx} value={col}>
                          {col}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      name="domicilio.colonia"
                      value={form.domicilio.colonia}
                      onChange={handleChange}
                      placeholder="Centro"
                      className={inputClass('domicilio.colonia')}
                    />
                  )}
                  {renderFieldError('domicilio.colonia')}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Calle *</label>
                  <input
                    type="text"
                    name="domicilio.calle"
                    maxLength={100}
                    value={form.domicilio.calle}
                    onChange={handleChange}
                    placeholder="Av. Hidalgo"
                    className={inputClass('domicilio.calle')}
                  />
                  {renderFieldError('domicilio.calle')}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Número Exterior *</label>
                  <input
                    type="text"
                    name="domicilio.numeroExterior"
                    maxLength={10}
                    value={form.domicilio.numeroExterior}
                    onChange={handleChange}
                    placeholder="123"
                    className={inputClass('domicilio.numeroExterior')}
                  />
                  {renderFieldError('domicilio.numeroExterior')}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Número Interior (Opcional)</label>
                  <input
                    type="text"
                    name="domicilio.numeroInterior"
                    maxLength={10}
                    value={form.domicilio.numeroInterior}
                    onChange={handleChange}
                    placeholder="Depto 4B"
                    className={inputClass('domicilio.numeroInterior')}
                  />
                  {renderFieldError('domicilio.numeroInterior')}
                </div>
              </div>
            </div>
          )}

          {/* PASO 3: INFORMACIÓN LABORAL Y SALARIOS */}
          {pasoActual === 3 && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Paso 3: Información Laboral e Ingreso Mensual
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre de la Empresa * (mín. 3 caracteres)
                </label>
                <input
                  type="text"
                  name="empresa"
                  maxLength={150}
                  value={form.empresa}
                  onChange={handleChange}
                  placeholder="GestoPago Soluciones Digitales"
                  className={inputClass('empresa')}
                />
                {renderFieldError('empresa')}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Profesión / Ocupación (Catálogo Estandarizado) *
                </label>
                <select
                  name="ocupacion"
                  value={form.ocupacion}
                  onChange={handleChange}
                  className={inputClass('ocupacion')}
                >
                  {profesiones.length > 0 ? (
                    profesiones.map((p) => (
                      <option key={p.id} value={p.nombre}>
                        {p.nombre}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="Ingeniería en Sistemas / Software">Ingeniería en Sistemas / Software</option>
                      <option value="Licenciatura en Administración">Licenciatura en Administración</option>
                      <option value="Contaduría Pública y Finanzas">Contaduría Pública y Finanzas</option>
                      <option value="Derecho y Asesoría Jurídica">Derecho y Asesoría Jurídica</option>
                      <option value="Medicina y Ciencias de la Salud">Medicina y Ciencias de la Salud</option>
                      <option value="Docencia y Educación">Docencia y Educación</option>
                      <option value="Comercio y Ventas">Comercio y Ventas</option>
                      <option value="Estudiante">Estudiante</option>
                    </>
                  )}
                </select>
                {renderFieldError('ocupacion')}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ingreso Mensual (Rango Salarial) *
                </label>
                <select
                  name="ingresoMensual"
                  value={form.ingresoMensual}
                  onChange={handleChange}
                  className={inputClass('ingresoMensual', 'font-semibold text-slate-800')}
                >
                  {listaRangos.map((r) => {
                    const valor = montoRepresentativoRango(r);
                    return (
                      <option key={r.id} value={valor}>
                        {r.descripcion}
                      </option>
                    );
                  })}
                </select>
                {renderFieldError('ingresoMensual')}
              </div>
            </div>
          )}

          {/* PASO 4: CONTACTO Y CREDENCIALES */}
          {pasoActual === 4 && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Paso 4: Contacto y Credenciales de Acceso
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Correo Electrónico (Dominio Válido) *
                  </label>
                  <input
                    type="email"
                    name="correoElectronico"
                    maxLength={100}
                    value={form.correoElectronico}
                    onChange={handleChange}
                    placeholder="usuario@dominio.com"
                    className={inputClass('correoElectronico')}
                  />
                  {renderFieldError('correoElectronico')}
                  <p className="text-[10px] text-slate-400 mt-0.5">Se usará para enviar el 2FA y los comprobantes de pago.</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Teléfono Móvil (10 dígitos) *
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    name="telefonoMovil"
                    value={form.telefonoMovil}
                    onChange={handleChange}
                    placeholder="4181234567"
                    className={inputClass('telefonoMovil', 'font-mono')}
                  />
                  {renderFieldError('telefonoMovil')}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre de Usuario Único *</label>
                <input
                  type="text"
                  name="usuario"
                  maxLength={50}
                  value={form.usuario}
                  onChange={handleChange}
                  placeholder="ej. aperez"
                  className={inputClass('usuario')}
                />
                {renderFieldError('usuario')}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Contraseña (8+ car., Mayús, Minús, Núm) *</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Ej. Password123"
                      className={inputClass('password', 'pr-9')}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {renderFieldError('password')}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Confirmar Contraseña *</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      placeholder="Repetir contraseña"
                      className={inputClass('confirmPassword', 'pr-9')}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {renderFieldError('confirmPassword')}
                </div>
              </div>
            </div>
          )}

          {/* Botones de Navegación del Wizard */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 gap-3">
            {pasoActual > 1 ? (
              <button
                type="button"
                onClick={handleAnterior}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Anterior</span>
              </button>
            ) : (
              <div />
            )}

            {pasoActual < 4 ? (
              <button
                type="submit"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer ml-auto"
              >
                <span>Siguiente</span>
                <ArrowRight size={14} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading || success}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-md transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer ml-auto"
              >
                <UserPlus size={15} />
                <span>{loading ? 'Creando cuenta...' : 'Completar Registro'}</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
