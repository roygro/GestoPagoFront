import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Search, Layers, CreditCard, RefreshCw, Zap, Phone, Wifi, AlertCircle } from 'lucide-react';
import ServiceLogo, { getProviderInfo } from '../utils/serviceLogos';

export default function Catalogo() {
  const [productosMap, setProductosMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState('ALL');
  const navigate = useNavigate();

  const fetchProductos = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/productos');
      setProductosMap(res.data?.datos || {});
    } catch (err) {
      console.error(err);
      setError('No se pudo conectar con el catálogo de productos o la sesión ha expirado.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductos();
  }, []);

  const categorias = Object.keys(productosMap);

  const getCategoryIcon = (servicioName = '') => {
    const s = servicioName.toLowerCase();
    if (s.includes('cfe') || s.includes('luz') || s.includes('elect')) return Zap;
    if (s.includes('tel') || s.includes('movi') || s.includes('att') || s.includes('recarga') || s.includes('unefon')) return Phone;
    if (s.includes('net') || s.includes('cable') || s.includes('totalplay') || s.includes('izzi')) return Wifi;
    return Layers;
  };

  // Filtrar productos
  const filteredProducts = [];
  categorias.forEach((catKey) => {
    if (selectedCategoria === 'ALL' || selectedCategoria === catKey) {
      const items = productosMap[catKey] || [];
      items.forEach((item) => {
        const servicioText = item.servicio || '';
        const productoText = item.nombreProducto || '';
        const matches =
          servicioText.toLowerCase().includes(searchTerm.toLowerCase()) ||
          productoText.toLowerCase().includes(searchTerm.toLowerCase()) ||
          String(item.idServicio || '').includes(searchTerm) ||
          String(item.idProducto || '').includes(searchTerm);

        if (matches) {
          filteredProducts.push({ ...item, categoriaKey: catKey });
        }
      });
    }
  });

  const handlePagar = (prod) => {
    navigate('/pagos', {
      state: {
        producto: {
          idSer: prod.idServicio,
          idProd: prod.idProducto,
          monto: prod.precio && Number(prod.precio) > 0 ? prod.precio : '',
          descripcion: prod.nombreProducto || prod.servicio,
          legend: prod.legend,
        },
      },
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Catálogo de Servicios y Recargas</h1>
          <p className="text-sm text-slate-500 mt-1">
            Consulta los servicios autorizados por GestoPago / PuntoRed listos para pago en línea.
          </p>
        </div>

        <button
          onClick={fetchProductos}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-xl shadow-sm transition disabled:opacity-50 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          <span>Actualizar</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por servicio (ej. CFE, Telcel, Megacable, Abib)..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50"
          />
        </div>

        {categorias.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
            <button
              onClick={() => setSelectedCategoria('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategoria === 'ALL'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Todos ({Object.values(productosMap).flat().length})
            </button>
            {categorias.map((catKey) => (
              <button
                key={catKey}
                onClick={() => setSelectedCategoria(catKey)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  selectedCategoria === catKey
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Categoría {catKey} ({productosMap[catKey]?.length || 0})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-start gap-3">
          <AlertCircle size={20} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Aviso de conexión</p>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Grid of products */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-32 rounded-2xl bg-slate-200/70 animate-pulse" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          <Layers size={40} className="mx-auto text-slate-300 mb-3" />
          <p className="font-medium text-slate-700">No se encontraron productos</p>
          <p className="text-xs text-slate-400 mt-1">Prueba ajustando el término de búsqueda o categoría.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.slice(0, 60).map((prod, idx) => {
            const Icon = getCategoryIcon(prod.servicio);
            const precioNum = Number(prod.precio || 0);

            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <ServiceLogo name={prod.servicio || prod.nombreProducto} size="md" />
                    <div className="text-right">
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md block">
                        Servicio: #{prod.idServicio}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                        Prod: #{prod.idProducto}
                      </span>
                    </div>
                  </div>
                  <h3 className="font-bold text-slate-800 text-sm line-clamp-2">
                    {prod.nombreProducto || prod.servicio}
                  </h3>
                  <span className="text-xs text-blue-600 font-medium block mt-1">{prod.servicio}</span>
                  {prod.legend && (
                    <p className="text-[11px] text-slate-400 mt-1 italic line-clamp-1">{prod.legend}</p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-semibold">Precio / Tarifa</span>
                    <span className="text-xs font-bold text-slate-700">
                      {precioNum > 0 ? `$${precioNum.toFixed(2)} MXN` : 'Monto Variable'}
                    </span>
                  </div>
                  <button
                    onClick={() => handlePagar(prod)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
                  >
                    <CreditCard size={14} />
                    <span>Pagar</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
