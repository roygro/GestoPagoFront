import React, { useState } from 'react';
import { Zap, Phone, Wifi, Tv, Droplet, Flame, CreditCard, Gamepad2, Music, Film, ShoppingBag } from 'lucide-react';

const LOGO_URLS = {
  telcel: 'https://puertalavictoria.mx/wp-content/uploads/2024/01/telceel.webp',
  cfe: 'https://www.google.com/s2/favicons?sz=128&domain=cfe.mx',
  movistar: 'https://www.google.com/s2/favicons?sz=128&domain=movistar.com.mx',
  att: 'https://www.google.com/s2/favicons?sz=128&domain=att.com.mx',
  unefon: 'https://www.google.com/s2/favicons?sz=128&domain=unefon.com.mx',
  bait: 'https://www.google.com/s2/favicons?sz=128&domain=mibait.com',
  telmex: 'https://www.google.com/s2/favicons?sz=128&domain=telmex.com',
  totalplay: 'https://www.google.com/s2/favicons?sz=128&domain=totalplay.com.mx',
  izzi: 'https://www.google.com/s2/favicons?sz=128&domain=izzi.mx',
  megacable: 'https://www.google.com/s2/favicons?sz=128&domain=megacable.com.mx',
  sky: 'https://www.google.com/s2/favicons?sz=128&domain=sky.com.mx',
  netflix: 'https://www.google.com/s2/favicons?sz=128&domain=netflix.com',
  spotify: 'https://www.google.com/s2/favicons?sz=128&domain=spotify.com',
  xbox: 'https://www.google.com/s2/favicons?sz=128&domain=xbox.com',
  psn: 'https://www.google.com/s2/favicons?sz=128&domain=playstation.com',
  amazon: 'https://www.google.com/s2/favicons?sz=128&domain=amazon.com.mx',
};

export function getProviderInfo(name = '') {
  const lower = (name || '').toLowerCase();

  if (lower.includes('cfe') || lower.includes('luz')) {
    return {
      key: 'cfe',
      brand: 'CFE',
      color: 'bg-[#007A33]',
      textColor: 'text-[#007A33]',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
      icon: Zap,
      tag: 'Electricidad',
    };
  }

  if (lower.includes('telcel') || lower.includes('amigo')) {
    return {
      key: 'telcel',
      brand: 'Telcel',
      color: 'bg-[#0033A0]',
      textColor: 'text-[#0033A0]',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      icon: Phone,
      tag: 'Telefonía Móvil',
    };
  }

  if (lower.includes('movistar')) {
    return {
      key: 'movistar',
      brand: 'Movistar',
      color: 'bg-[#019DF4]',
      textColor: 'text-[#019DF4]',
      bgColor: 'bg-sky-50',
      borderColor: 'border-sky-200',
      icon: Phone,
      tag: 'Telefonía Móvil',
    };
  }

  if (lower.includes('at&t') || lower.includes('att')) {
    return {
      key: 'att',
      brand: 'AT&T',
      color: 'bg-[#00A8E0]',
      textColor: 'text-[#00A8E0]',
      bgColor: 'bg-sky-50',
      borderColor: 'border-sky-200',
      icon: Phone,
      tag: 'Telefonía Móvil',
    };
  }

  if (lower.includes('unefon')) {
    return {
      key: 'unefon',
      brand: 'Unefon',
      color: 'bg-[#FACC15]',
      textColor: 'text-amber-700',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      icon: Phone,
      tag: 'Telefonía Móvil',
    };
  }

  if (lower.includes('bait')) {
    return {
      key: 'bait',
      brand: 'Bait',
      color: 'bg-[#0071CE]',
      textColor: 'text-blue-700',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      icon: Phone,
      tag: 'Telefonía Móvil',
    };
  }

  if (lower.includes('virgin')) {
    return {
      key: 'virgin',
      brand: 'Virgin Mobile',
      color: 'bg-[#E10A0A]',
      textColor: 'text-red-700',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      icon: Phone,
      tag: 'Telefonía Móvil',
    };
  }

  if (lower.includes('telmex') || lower.includes('infinitum')) {
    return {
      key: 'telmex',
      brand: 'Telmex',
      color: 'bg-[#0055A4]',
      textColor: 'text-[#0055A4]',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      icon: Wifi,
      tag: 'Internet y Telefonía',
    };
  }

  if (lower.includes('totalplay')) {
    return {
      key: 'totalplay',
      brand: 'Totalplay',
      color: 'bg-[#5B21B6]',
      textColor: 'text-purple-700',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      icon: Wifi,
      tag: 'Internet y TV',
    };
  }

  if (lower.includes('izzi')) {
    return {
      key: 'izzi',
      brand: 'izzi',
      color: 'bg-[#DB2777]',
      textColor: 'text-pink-700',
      bgColor: 'bg-pink-50',
      borderColor: 'border-pink-200',
      icon: Tv,
      tag: 'Televisión e Internet',
    };
  }

  if (lower.includes('megacable')) {
    return {
      key: 'megacable',
      brand: 'Megacable',
      color: 'bg-[#1D4ED8]',
      textColor: 'text-blue-700',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      icon: Tv,
      tag: 'Televisión e Internet',
    };
  }

  if (lower.includes('sky') || lower.includes('vetv')) {
    return {
      key: 'sky',
      brand: 'SKY',
      color: 'bg-[#0284C7]',
      textColor: 'text-sky-700',
      bgColor: 'bg-sky-50',
      borderColor: 'border-sky-200',
      icon: Tv,
      tag: 'Televisión Satelital',
    };
  }

  if (lower.includes('dish')) {
    return {
      key: 'dish',
      brand: 'Dish',
      color: 'bg-[#DC2626]',
      textColor: 'text-red-700',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      icon: Tv,
      tag: 'Televisión Satelital',
    };
  }

  if (lower.includes('netflix')) {
    return {
      key: 'netflix',
      brand: 'Netflix',
      color: 'bg-[#141414]',
      textColor: 'text-red-700',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      icon: Film,
      tag: 'Entretenimiento',
    };
  }

  if (lower.includes('spotify')) {
    return {
      key: 'spotify',
      brand: 'Spotify',
      color: 'bg-[#1DB954]',
      textColor: 'text-emerald-700',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
      icon: Music,
      tag: 'Música',
    };
  }

  if (lower.includes('xbox')) {
    return {
      key: 'xbox',
      brand: 'Xbox',
      color: 'bg-[#107C10]',
      textColor: 'text-emerald-700',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
      icon: Gamepad2,
      tag: 'Videojuegos',
    };
  }

  if (lower.includes('playstation') || lower.includes('psn')) {
    return {
      key: 'psn',
      brand: 'PlayStation',
      color: 'bg-[#003791]',
      textColor: 'text-blue-700',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      icon: Gamepad2,
      tag: 'Videojuegos',
    };
  }

  if (lower.includes('amazon')) {
    return {
      key: 'amazon',
      brand: 'Amazon',
      color: 'bg-[#232F3E]',
      textColor: 'text-slate-700',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      icon: ShoppingBag,
      tag: 'Compras',
    };
  }

  if (lower.includes('agua') || lower.includes('sapal') || lower.includes('siapa') || lower.includes('sacmex')) {
    return {
      key: 'agua',
      brand: 'Agua Potable',
      color: 'bg-cyan-600',
      textColor: 'text-cyan-700',
      bgColor: 'bg-cyan-50',
      borderColor: 'border-cyan-200',
      icon: Droplet,
      tag: 'Servicio de Agua',
    };
  }

  if (lower.includes('gas') || lower.includes('naturgy')) {
    return {
      key: 'gas',
      brand: 'Gas Natural',
      color: 'bg-amber-600',
      textColor: 'text-amber-700',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      icon: Flame,
      tag: 'Servicio de Gas',
    };
  }

  return {
    key: 'default',
    brand: name || 'Servicio',
    color: 'bg-gradient-to-br from-emerald-600 to-blue-600',
    textColor: 'text-teal-700',
    bgColor: 'bg-teal-50',
    borderColor: 'border-teal-200',
    icon: CreditCard,
    tag: 'Servicio GestoPago',
  };
}

function BrandSvg({ providerKey, Icon, iconSize }) {
  switch (providerKey) {
    case 'telcel':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1">
          <rect width="64" height="64" rx="14" fill="#0033A0" />
          <path d="M12 22 C24 14, 42 14, 52 22" stroke="#FACC15" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <text x="32" y="40" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="14" letterSpacing="-0.5">
            telcel
          </text>
        </svg>
      );
    case 'cfe':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1">
          <rect width="64" height="64" rx="14" fill="#007A33" />
          <path d="M35 12 L21 34 H31 L27 52 L43 29 H33 Z" fill="#FACC15" />
          <text x="32" y="57" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="11" letterSpacing="1">
            CFE
          </text>
        </svg>
      );
    case 'movistar':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1">
          <rect width="64" height="64" rx="14" fill="#019DF4" />
          <path d="M14 40 C16 20, 26 20, 32 34 C38 20, 48 20, 50 40" stroke="#FFFFFF" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="49" cy="18" r="4" fill="#5BC500" />
        </svg>
      );
    case 'att':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1">
          <rect width="64" height="64" rx="14" fill="#00A8E0" />
          <circle cx="32" cy="28" r="14" fill="#FFFFFF" fillOpacity="0.2" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M19 25 H45 M18 31 H46 M22 20 H42" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          <text x="32" y="54" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="11">
            AT&amp;T
          </text>
        </svg>
      );
    case 'unefon':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1">
          <rect width="64" height="64" rx="14" fill="#FACC15" />
          <text x="32" y="38" textAnchor="middle" fill="#1E293B" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="13">
            UNEFON
          </text>
        </svg>
      );
    case 'bait':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1">
          <rect width="64" height="64" rx="14" fill="#0071CE" />
          <text x="32" y="39" textAnchor="middle" fill="#FFC220" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="17">
            bait
          </text>
        </svg>
      );
    case 'telmex':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1">
          <rect width="64" height="64" rx="14" fill="#0055A4" />
          <path d="M18 24 Q32 14 46 24" stroke="#38BDF8" strokeWidth="3" fill="none" strokeLinecap="round" />
          <text x="32" y="42" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="12">
            TELMEX
          </text>
        </svg>
      );
    case 'totalplay':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1">
          <rect width="64" height="64" rx="14" fill="#4C1D95" />
          <polygon points="27,18 43,28 27,38" fill="#34D399" />
          <text x="32" y="52" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="9.5">
            Totalplay
          </text>
        </svg>
      );
    case 'izzi':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1">
          <rect width="64" height="64" rx="14" fill="#DB2777" />
          <text x="32" y="40" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="19">
            izzi
          </text>
        </svg>
      );
    case 'megacable':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1">
          <rect width="64" height="64" rx="14" fill="#1D4ED8" />
          <text x="32" y="34" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="11">
            MEGA
          </text>
          <text x="32" y="46" textAnchor="middle" fill="#93C5FD" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="8.5">
            CABLE
          </text>
        </svg>
      );
    case 'sky':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1">
          <rect width="64" height="64" rx="14" fill="#0284C7" />
          <text x="32" y="40" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="18" letterSpacing="1">
            SKY
          </text>
        </svg>
      );
    case 'dish':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1">
          <rect width="64" height="64" rx="14" fill="#DC2626" />
          <text x="32" y="39" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="16">
            dish
          </text>
        </svg>
      );
    case 'netflix':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1">
          <rect width="64" height="64" rx="14" fill="#141414" />
          <text x="32" y="44" textAnchor="middle" fill="#E50914" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="30">
            N
          </text>
        </svg>
      );
    case 'spotify':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1">
          <rect width="64" height="64" rx="14" fill="#1DB954" />
          <path d="M18 25 C28 21, 40 22, 47 26" stroke="#111827" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M20 33 C28 30, 38 31, 44 34" stroke="#111827" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M22 41 C28 39, 36 39, 41 42" stroke="#111827" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'xbox':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1">
          <rect width="64" height="64" rx="14" fill="#107C10" />
          <circle cx="32" cy="32" r="16" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M22 22 L42 42 M42 22 L22 42" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'psn':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1">
          <rect width="64" height="64" rx="14" fill="#003791" />
          <text x="32" y="40" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="16">
            PSN
          </text>
        </svg>
      );
    default:
      return <Icon size={iconSize} />;
  }
}

export default function ServiceLogo({ name = '', size = 'md' }) {
  const [imgError, setImgError] = useState(false);
  const info = getProviderInfo(name);
  const Icon = info.icon;
  const logoUrl = LOGO_URLS[info.key];

  const sizeClasses = {
    sm: 'w-9 h-9 rounded-xl text-xs',
    md: 'w-12 h-12 rounded-2xl text-sm',
    lg: 'w-16 h-16 rounded-2xl text-base',
  };

  const iconSizes = {
    sm: 18,
    md: 22,
    lg: 28,
  };

  const showImg = Boolean(logoUrl) && !imgError;
  const hasCustomSvg = !['default', 'agua', 'gas', 'virgin', 'amazon'].includes(info.key);

  return (
    <div
      className={`${sizeClasses[size] || sizeClasses.md} ${
        showImg || hasCustomSvg ? 'bg-white border border-slate-200/80' : `${info.color} text-white`
      } flex items-center justify-center font-bold shadow-sm shrink-0 overflow-hidden`}
      title={info.brand}
    >
      {showImg ? (
        <img
          src={logoUrl}
          alt={info.brand}
          className="w-full h-full object-contain p-1"
          onError={() => setImgError(true)}
          loading="lazy"
        />
      ) : (
        <BrandSvg providerKey={info.key} Icon={Icon} iconSize={iconSizes[size] || iconSizes.md} />
      )}
    </div>
  );
}
