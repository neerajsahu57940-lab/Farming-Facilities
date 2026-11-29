import React, { useState } from 'react';
import { MarketplaceCategory } from '../types';

interface ProductVisualCardProps {
  id: string;
  name: string;
  category: MarketplaceCategory | 'Tractor' | 'Harvester' | 'Rotavator' | 'Seed Drill' | 'Drone';
  image?: string;
  className?: string;
  imgClassName?: string;
}

export const ProductGraphicSvg: React.FC<{
  id: string;
  category: string;
  name: string;
}> = ({ id, category, name }) => {
  // Specific bespoke technical/product illustrations for items without photos or fallback states
  if (id === 'p-8' || category === 'Organic Products') {
    return (
      <svg viewBox="0 0 240 160" className="w-full h-full" role="img" aria-label={name}>
        <rect width="240" height="160" fill="#F2F5EB" />
        <ellipse cx="120" cy="140" rx="68" ry="10" fill="#D5DEC8" />
        {/* Compost Sack */}
        <path
          d="M72 44 C72 34, 168 34, 168 44 L176 126 C176 135, 64 135, 64 126 Z"
          fill="#E6DFC8"
          stroke="#6A7B56"
          strokeWidth="2.5"
        />
        <path d="M84 36 C95 26, 145 26, 156 36 L148 44 L92 44 Z" fill="#C9BFA0" stroke="#6A7B56" strokeWidth="2" />
        <rect x="84" y="60" width="72" height="48" rx="6" fill="#15803D" />
        <circle cx="120" cy="77" r="10" fill="#BBF7D0" />
        <path d="M115 79 C117 72, 125 71, 126 79 C121 82, 118 82, 115 79 Z" fill="#15803D" />
        <text x="120" y="99" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
          VERMICOMPOST
        </text>
        <text x="120" y="122" textAnchor="middle" fill="#3D4E42" fontSize="8" fontWeight="600" fontFamily="monospace">
          50 KG · BIO-NPK
        </text>
        {/* Soil granules */}
        <circle cx="52" cy="128" r="4" fill="#5C4033" />
        <circle cx="59" cy="133" r="3" fill="#6F4E37" />
        <circle cx="188" cy="130" r="4" fill="#5C4033" />
        <circle cx="180" cy="134" r="3" fill="#6F4E37" />
      </svg>
    );
  }

  if (id === 'p-10' || category === 'Gardening Products') {
    return (
      <svg viewBox="0 0 240 160" className="w-full h-full" role="img" aria-label={name}>
        <rect width="240" height="160" fill="#EFF5EC" />
        <ellipse cx="120" cy="142" rx="85" ry="9" fill="#D2DFCC" />
        {/* Grow Bag 1 */}
        <rect x="40" y="88" width="44" height="48" rx="5" fill="#1E5631" stroke="#132217" strokeWidth="1.5" />
        <rect x="38" y="84" width="48" height="8" rx="3" fill="#2E7D32" />
        <path d="M62 84 L62 56" stroke="#15803D" strokeWidth="3" />
        <ellipse cx="52" cy="64" rx="10" ry="5" fill="#22C55E" transform="rotate(-25 52 64)" />
        <ellipse cx="72" cy="60" rx="10" ry="5" fill="#16A34A" transform="rotate(25 72 60)" />
        <circle cx="56" cy="70" r="4" fill="#DC2626" />
        <circle cx="69" cy="72" r="3.5" fill="#DC2626" />
        {/* Grow Bag 2 (Coco Peat) */}
        <rect x="98" y="82" width="48" height="54" rx="5" fill="#1E5631" stroke="#132217" strokeWidth="1.5" />
        <rect x="96" y="78" width="52" height="8" rx="3" fill="#2E7D32" />
        <path d="M122 78 L122 44" stroke="#15803D" strokeWidth="3" />
        <ellipse cx="110" cy="54" rx="12" ry="6" fill="#16A34A" transform="rotate(-22 110 54)" />
        <ellipse cx="134" cy="52" rx="12" ry="6" fill="#22C55E" transform="rotate(22 134 52)" />
        <ellipse cx="122" cy="40" rx="7" ry="10" fill="#4ADE80" />
        {/* Trowel + Coco Peat block */}
        <rect x="160" y="106" width="42" height="24" rx="3" fill="#8B5A2B" stroke="#5C3A1B" strokeWidth="1.5" />
        <text x="181" y="121" textAnchor="middle" fill="#FEF3C7" fontSize="6.5" fontWeight="700" fontFamily="sans-serif">
          COCO PEAT
        </text>
        <path d="M174 88 L192 70 L200 78 L182 96 Z" fill="#94A3B8" stroke="#475569" strokeWidth="1.5" />
        <rect x="160" y="96" width="16" height="6" rx="3" fill="#B45309" transform="rotate(-45 168 99)" />
      </svg>
    );
  }

  if (id === 'eq-4' || category === 'Rotavator') {
    return (
      <svg viewBox="0 0 240 160" className="w-full h-full" role="img" aria-label={name}>
        <rect width="240" height="160" fill="#F5F3EA" />
        {/* Field horizon & soil lines */}
        <rect x="0" y="116" width="240" height="44" fill="#D9CCB4" />
        <line x1="16" y1="132" x2="224" y2="132" stroke="#B6A484" strokeWidth="2" strokeDasharray="8 6" />
        {/* Laser Transmitter Tripod on Left */}
        <line x1="42" y1="64" x2="28" y2="120" stroke="#334155" strokeWidth="2.5" />
        <line x1="42" y1="64" x2="56" y2="120" stroke="#334155" strokeWidth="2.5" />
        <rect x="33" y="48" width="18" height="16" rx="3" fill="#D97706" stroke="#132217" strokeWidth="1.5" />
        {/* Laser beam */}
        <line x1="51" y1="54" x2="152" y2="54" stroke="#EF4444" strokeWidth="1.6" strokeDasharray="5 3" />
        {/* Laser Receiver Mast + Scraper Bucket + Rotavator Frame */}
        <line x1="152" y1="50" x2="152" y2="92" stroke="#1E293B" strokeWidth="3" />
        <rect x="147" y="48" width="10" height="12" rx="2" fill="#DC2626" />
        {/* Heavy Scraper & Rotavator Drum */}
        <rect x="114" y="88" width="76" height="24" rx="4" fill="#15803D" stroke="#132217" strokeWidth="2" />
        <path d="M98 112 L114 96 L114 118 Z" fill="#166534" stroke="#132217" strokeWidth="1.5" />
        {/* Support Wheels */}
        <circle cx="195" cy="116" r="12" fill="#1E293B" />
        <circle cx="195" cy="116" r="5" fill="#FACC15" />
        <text x="152" y="103" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="700" fontFamily="sans-serif">
          7FT ROTAVATOR
        </text>
        <text x="120" y="26" textAnchor="middle" fill="#15803D" fontSize="9" fontWeight="700" fontFamily="sans-serif">
          LASER LEVELLER + TILLAGE UNIT
        </text>
      </svg>
    );
  }

  // Category-aware crisp fallback SVG
  const isMachine =
    category === 'Tractor' ||
    category === 'Tractors' ||
    category === 'Harvester' ||
    category === 'Drone' ||
    category === 'Farming Equipment' ||
    category === 'Irrigation Equipment';

  return (
    <svg viewBox="0 0 240 160" className="w-full h-full" role="img" aria-label={name}>
      <rect width="240" height="160" fill="#F2F5F0" />
      <circle cx="120" cy="70" r="34" fill="#E1ECE0" />
      {isMachine ? (
        <g stroke="#15803D" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="96" y="54" width="38" height="22" rx="4" fill="#15803D" fillOpacity="0.15" />
          <circle cx="104" cy="84" r="10" fill="#FFFFFF" />
          <circle cx="136" cy="86" r="7" fill="#FFFFFF" />
          <path d="M134 62 L146 66 L146 78 L134 78" />
        </g>
      ) : (
        <g stroke="#15803D" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="104" y="46" width="32" height="44" rx="6" fill="#15803D" fillOpacity="0.14" />
          <rect x="111" y="38" width="18" height="8" rx="2" fill="#15803D" />
          <path d="M112 68 C117 60, 125 60, 128 68 C122 72, 117 72, 112 68 Z" fill="#15803D" />
        </g>
      )}
      <text x="120" y="128" textAnchor="middle" fill="#132217" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
        {category.toUpperCase()}
      </text>
    </svg>
  );
};

export const ProductVisualCard: React.FC<ProductVisualCardProps> = ({
  id,
  name,
  category,
  image,
  className = 'w-full h-full',
  imgClassName = 'w-full h-full object-cover',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (image && !imgFailed) {
    return (
      <img
        src={image}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={imgClassName}
      />
    );
  }

  return (
    <div className={className}>
      <ProductGraphicSvg id={id} category={category} name={name} />
    </div>
  );
};
