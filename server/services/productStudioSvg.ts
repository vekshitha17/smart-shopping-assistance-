import type { Product } from '../../src/types/ssa';

export type ProductMediaAngle = 'front' | 'angle' | 'detail' | 'box';

export const VALID_PRODUCT_ANGLES: ReadonlyArray<ProductMediaAngle> = [
  'front',
  'angle',
  'detail',
  'box',
];

function escapeXml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

interface ProductPalette {
  bgStart: string;
  bgEnd: string;
  surface: string;
  bodyPrimary: string;
  bodySecondary: string;
  accent: string;
  highlight: string;
  ink: string;
  muted: string;
}

const COLOR_KEYWORDS: Array<{ keys: string[]; primary: string; secondary: string; accent: string }> = [
  { keys: ['desert titanium', 'gold', 'champagne', 'bronze', 'copper', 'amber'], primary: '#C8A97E', secondary: '#9E7F56', accent: '#E8D2B0' },
  { keys: ['silverblue', 'ice blue', 'sky', 'glacier', 'blue', 'cobalt', 'sapphire', 'navy', 'indigo'], primary: '#42649B', secondary: '#27406B', accent: '#8BB2E8' },
  { keys: ['emerald', 'green', 'alpine', 'olive', 'sage', 'mint', 'teal', 'jade', 'huracán', 'lamborghini'], primary: '#2F7D63', secondary: '#1D5442', accent: '#76C9A9' },
  { keys: ['red', 'crimson', 'burgundy', 'maroon', 'ruby', 'coral', 'ferrari', 'scarlet'], primary: '#B83945', secondary: '#7D222B', accent: '#F08C96' },
  { keys: ['pink', 'rose', 'blush', 'berry', 'magenta', 'botanical', 'barbie'], primary: '#C7658E', secondary: '#8E3D5F', accent: '#F4B6CE' },
  { keys: ['purple', 'violet', 'lavender', 'plum', 'lilac'], primary: '#6A54B5', secondary: '#483685', accent: '#B8A8F0' },
  { keys: ['orange', 'tangerine', 'terracotta', 'peach', 'sunset'], primary: '#D46D38', secondary: '#9C481E', accent: '#F6B18B' },
  { keys: ['yellow', 'lemon', 'mustard', 'sunflower'], primary: '#D4A128', secondary: '#9B7113', accent: '#F6DA84' },
  { keys: ['white', 'starlight', 'ivory', 'cream', 'pearl', 'porcelain', 'snow', 'chalk'], primary: '#E8EAF0', secondary: '#BFC5D2', accent: '#6254E8' },
  { keys: ['silver', 'titanium', 'platinum', 'chrome', 'steel', 'grey', 'gray', 'graphite', 'millennium'], primary: '#7B8494', secondary: '#525A68', accent: '#C6CDD9' },
  { keys: ['black', 'obsidian', 'midnight', 'onyx', 'charcoal', 'matte black', 'carbon'], primary: '#272B36', secondary: '#161922', accent: '#6478F5' },
];

const CATEGORY_STUDIO_BACKDROPS: Record<string, { bgStart: string; bgEnd: string; surface: string; ink: string; muted: string }> = {
  Electronics: { bgStart: '#EEF4FF', bgEnd: '#DCE7FF', surface: '#FFFFFF', ink: '#1E2540', muted: '#5A6485' },
  Fashion: { bgStart: '#FFF5F0', bgEnd: '#FCE4DC', surface: '#FFFFFF', ink: '#312328', muted: '#745D63' },
  'Beauty & Personal Care': { bgStart: '#FFF0F5', bgEnd: '#F5E3F8', surface: '#FFFFFF', ink: '#31212F', muted: '#725B6D' },
  'Home & Kitchen': { bgStart: '#F6F4EC', bgEnd: '#E8E6D6', surface: '#FFFFFF', ink: '#282B24', muted: '#61665B' },
  'Grocery & Food': { bgStart: '#F0F9EE', bgEnd: '#DDF0D6', surface: '#FFFFFF', ink: '#203022', muted: '#526A54' },
  'Baby & Kids': { bgStart: '#FFF4E9', bgEnd: '#E5F2FE', surface: '#FFFFFF', ink: '#262B36', muted: '#636B78' },
  'Toys & Games': { bgStart: '#FFF9E9', bgEnd: '#FCEAC2', surface: '#FFFFFF', ink: '#31291D', muted: '#6F6351' },
  'Sports & Fitness': { bgStart: '#EEF8F1', bgEnd: '#D7EDE0', surface: '#FFFFFF', ink: '#1C2E25', muted: '#4E6B5D' },
  'Books & Stationery': { bgStart: '#F8F3EA', bgEnd: '#ECE4F4', surface: '#FFFFFF', ink: '#292434', muted: '#645D72' },
  Automotive: { bgStart: '#EFF3F8', bgEnd: '#DCE4F0', surface: '#FFFFFF', ink: '#1F2633', muted: '#5A6478' },
};

const FALLBACK_BRAND_SWATCHES = [
  { primary: '#3A5BA0', secondary: '#243C70', accent: '#8EB2F2' },
  { primary: '#2D6A62', secondary: '#1B4741', accent: '#80CFC3' },
  { primary: '#7A4988', secondary: '#522C5D', accent: '#C99CD6' },
  { primary: '#A84A58', secondary: '#732D38', accent: '#E89EA9' },
  { primary: '#4C6444', secondary: '#31422B', accent: '#A6C49B' },
  { primary: '#B36E2C', secondary: '#7D4A18', accent: '#F2C08A' },
  { primary: '#3D4859', secondary: '#252D38', accent: '#98A8BD' },
  { primary: '#5650B8', secondary: '#383385', accent: '#ACA8F0' },
];

function resolveProductPalette(product: Product): ProductPalette {
  const backdrop = CATEGORY_STUDIO_BACKDROPS[product.category] ?? CATEGORY_STUDIO_BACKDROPS.Electronics;
  const searchText = `${product.name} ${product.variants?.[0]?.label ?? ''}`.toLowerCase();
  const h = hashString(`${product.brand}:${product.id}:${product.name}`);

  for (const kw of COLOR_KEYWORDS) {
    if (kw.keys.some((k) => searchText.includes(k))) {
      return {
        ...backdrop,
        bodyPrimary: kw.primary,
        bodySecondary: kw.secondary,
        accent: kw.accent,
        highlight: '#FFFFFF',
      };
    }
  }

  const swatch = FALLBACK_BRAND_SWATCHES[h % FALLBACK_BRAND_SWATCHES.length];
  return {
    ...backdrop,
    bodyPrimary: swatch.primary,
    bodySecondary: swatch.secondary,
    accent: swatch.accent,
    highlight: '#FFFFFF',
  };
}

function detectSilhouetteType(product: Product): string {
  const cat = product.category.toLowerCase();
  const sub = product.subcategory.toLowerCase();
  const name = product.name.toLowerCase();

  if (cat.includes('electronic')) {
    if (sub.includes('television') || name.includes('oled') || name.includes('smart tv') || name.includes('qled') || name.includes('monitor')) return 'tv';
    if (sub.includes('tablet') || name.includes('ipad') || name.includes('galaxy tab') || name.includes('tab ')) return 'tablet';
    if (sub.includes('laptop') || name.includes('macbook') || name.includes('thinkpad') || name.includes('inspiron') || name.includes('zenbook') || name.includes('victus') || name.includes('katana') || name.includes('nitro')) return 'laptop';
    if (sub.includes('earbud') || name.includes('airpods') || name.includes('buds') || name.includes('earbud') || name.includes('tws')) return 'earbuds';
    if (sub.includes('headphone') || name.includes('headphone') || name.includes('wh-1000') || name.includes('quietcomfort')) return 'headphones';
    if (sub.includes('smartwatch') || name.includes('watch')) return 'watch';
    if (sub.includes('camera') || name.includes('camera') || name.includes('gopro') || name.includes('alpha') || name.includes('eos')) return 'camera';
    if (sub.includes('speaker') || name.includes('speaker') || name.includes('soundbar') || name.includes('echo')) return 'speaker';
    if (name.includes('keyboard')) return 'keyboard';
    if (sub.includes('smartphone') || name.includes('iphone') || name.includes('galaxy') || name.includes('pixel') || name.includes('5g') || name.includes('phone')) return 'smartphone';
    return 'accessory';
  }

  if (cat.includes('fashion')) {
    if (sub.includes('footwear') || name.includes('shoe') || name.includes('sneaker') || name.includes('boot') || name.includes('sandal') || name.includes('clog') || name.includes('loafer') || name.includes('slide')) return 'sneaker';
    if (sub.includes('watch') || name.includes('watch') || name.includes('chronograph') || name.includes('g-shock')) return 'watch';
    if (sub.includes('handbag') || sub.includes('bag') || name.includes('backpack') || name.includes('tote') || name.includes('bag') || name.includes('wallet') || name.includes('suitcase') || name.includes('trolley')) return 'bag';
    if (sub.includes('jewel') || name.includes('ring') || name.includes('necklace') || name.includes('earring') || name.includes('pendant') || name.includes('bracelet')) return 'jewellery';
    if (sub.includes('women') || name.includes('kurta') || name.includes('dress') || name.includes('saree') || name.includes('lehenga')) return 'women_apparel';
    return 'men_apparel';
  }

  if (cat.includes('beauty')) {
    if (sub.includes('makeup') || name.includes('lipstick') || name.includes('mascara') || name.includes('foundation') || name.includes('compact') || name.includes('kajal') || name.includes('blush')) return 'makeup';
    if (sub.includes('hair') || name.includes('shampoo') || name.includes('conditioner') || name.includes('hair')) return 'shampoo';
    if (sub.includes('sunscreen') || name.includes('spf') || name.includes('sunscreen') || name.includes('cleanser') || name.includes('face wash')) return 'tube';
    if (sub.includes('moisturizer') || name.includes('cream') || name.includes('balm') || name.includes('gel')) return 'jar';
    return 'serum';
  }

  if (cat.includes('home')) {
    if (sub.includes('lighting') || name.includes('lamp') || name.includes('bulb') || name.includes('light')) return 'lamp';
    if (sub.includes('cookware') || name.includes('cooker') || name.includes('pan') || name.includes('tawa') || name.includes('kadhai') || name.includes('bottle') || name.includes('flask')) return 'cookware';
    if (sub.includes('kitchen') || name.includes('fryer') || name.includes('mixer') || name.includes('kettle') || name.includes('coffee') || name.includes('toaster') || name.includes('microwave') || name.includes('purifier')) return 'kitchen_appliance';
    return 'home_appliance';
  }

  if (cat.includes('grocery')) return 'grocery';

  if (cat.includes('baby')) {
    if (sub.includes('diaper') || name.includes('diaper') || name.includes('pants') || name.includes('wipe')) return 'diaper';
    if (sub.includes('school') || name.includes('backpack') || name.includes('bag')) return 'bag';
    if (sub.includes('clothing') || name.includes('romper') || name.includes('bodysuit') || name.includes('dress')) return 'women_apparel';
    if (sub.includes('learning') || name.includes('puzzle') || name.includes('activity') || name.includes('craft')) return 'boardgame';
    return 'shampoo';
  }

  if (cat.includes('toy')) {
    if (sub.includes('board') || sub.includes('puzzle') || name.includes('monopoly') || name.includes('uno') || name.includes('chess') || name.includes('puzzle') || name.includes('scrabble') || name.includes('jenga')) return 'boardgame';
    if (sub.includes('action') || sub.includes('vehicle') || name.includes('hot wheels') || name.includes('car') || name.includes('nerf') || name.includes('rc')) return 'vehicle_toy';
    return 'lego';
  }

  if (cat.includes('sport')) {
    if (name.includes('watch') || name.includes('forerunner') || name.includes('fitbit') || name.includes('tracker')) return 'watch';
    if (name.includes('shoe') || name.includes('cleat')) return 'sneaker';
    if (name.includes('bag') || name.includes('backpack') || name.includes('duffel')) return 'bag';
    if (sub.includes('yoga') || name.includes('yoga') || name.includes('mat')) return 'yogamat';
    return 'fitness';
  }

  if (cat.includes('book')) {
    if (sub.includes('stationery') || sub.includes('office') || name.includes('pen') || name.includes('notebook') || name.includes('marker')) return 'stationery';
    return 'book';
  }

  if (cat.includes('auto')) {
    if (name.includes('helmet')) return 'helmet';
    return 'automotive';
  }

  return 'accessory';
}

function renderSmartphone(product: Product, p: ProductPalette, angle: ProductMediaAngle): string {
  const brandLower = product.brand.toLowerCase();
  const isSide = angle === 'angle';
  const tilt = isSide ? 'transform="translate(40,0) skewY(-3)"' : '';

  // Brand-authentic camera architecture
  let cameraModule = '';
  if (brandLower.includes('apple')) {
    // Triangular Pro triple-lens square island
    cameraModule = `
      <rect x="334" y="136" width="70" height="72" rx="18" fill="${p.bodySecondary}" stroke="${p.accent}" stroke-width="1.5" opacity="0.95"/>
      <circle cx="354" cy="156" r="12" fill="#10131C" stroke="${p.accent}" stroke-width="2"/>
      <circle cx="354" cy="156" r="5" fill="#293855"/>
      <circle cx="354" cy="188" r="12" fill="#10131C" stroke="${p.accent}" stroke-width="2"/>
      <circle cx="354" cy="188" r="5" fill="#293855"/>
      <circle cx="384" cy="172" r="12" fill="#10131C" stroke="${p.accent}" stroke-width="2"/>
      <circle cx="384" cy="172" r="5" fill="#293855"/>
      <circle cx="384" cy="151" r="4" fill="#FFF3D4"/>
    `;
  } else if (brandLower.includes('google') || brandLower.includes('pixel')) {
    // Full-width horizontal camera visor bar
    cameraModule = `
      <rect x="318" y="156" width="164" height="36" rx="18" fill="${p.bodySecondary}" stroke="${p.accent}" stroke-width="2"/>
      <rect x="332" y="164" width="84" height="20" rx="10" fill="#10131C"/>
      <circle cx="348" cy="174" r="7" fill="#2A3954" stroke="${p.accent}" stroke-width="1.5"/>
      <circle cx="374" cy="174" r="7" fill="#2A3954" stroke="${p.accent}" stroke-width="1.5"/>
      <circle cx="400" cy="174" r="6" fill="#2A3954" stroke="${p.accent}" stroke-width="1.5"/>
      <circle cx="456" cy="174" r="5" fill="#FFF3D4"/>
    `;
  } else if (brandLower.includes('oneplus') || brandLower.includes('vivo') || brandLower.includes('xiaomi') || brandLower.includes('oppo')) {
    // Circular Leica/Hasselblad/Zeiss module
    cameraModule = `
      <circle cx="400" cy="186" r="42" fill="#161922" stroke="${p.accent}" stroke-width="3"/>
      <circle cx="400" cy="186" r="34" fill="#1F2430"/>
      <circle cx="386" cy="174" r="10" fill="#0B0E14" stroke="${p.accent}" stroke-width="1.5"/>
      <circle cx="414" cy="174" r="10" fill="#0B0E14" stroke="${p.accent}" stroke-width="1.5"/>
      <circle cx="386" cy="200" r="10" fill="#0B0E14" stroke="${p.accent}" stroke-width="1.5"/>
      <circle cx="414" cy="200" r="6" fill="#FFF3D4"/>
    `;
  } else if (brandLower.includes('nothing')) {
    // Iconic Glyph LED geometry
    cameraModule = `
      <rect x="334" y="138" width="32" height="68" rx="16" fill="#161922" stroke="#FFFFFF" stroke-width="1.5"/>
      <circle cx="350" cy="156" r="9" fill="#2A3447"/>
      <circle cx="350" cy="186" r="9" fill="#2A3447"/>
      <circle cx="400" cy="265" r="46" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-dasharray="110 22" opacity="0.9"/>
      <line x1="400" y1="326" x2="400" y2="375" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.9"/>
      <circle cx="400" cy="390" r="4" fill="#FFFFFF"/>
    `;
  } else {
    // Samsung / Motorola / Realme floating vertical lenses
    cameraModule = `
      <circle cx="348" cy="152" r="13" fill="#11141D" stroke="${p.accent}" stroke-width="2"/>
      <circle cx="348" cy="152" r="5" fill="#31476B"/>
      <circle cx="348" cy="186" r="13" fill="#11141D" stroke="${p.accent}" stroke-width="2"/>
      <circle cx="348" cy="186" r="5" fill="#31476B"/>
      <circle cx="348" cy="220" r="13" fill="#11141D" stroke="${p.accent}" stroke-width="2"/>
      <circle cx="348" cy="220" r="5" fill="#31476B"/>
      <circle cx="380" cy="168" r="8" fill="#11141D" stroke="${p.accent}" stroke-width="1.5"/>
      <circle cx="380" cy="196" r="4.5" fill="#FFF3D4"/>
    `;
  }

  if (angle === 'front') {
    // Dual view: Sleek Front Display slightly overlapped with Signature Rear Chassis
    return `
      <g ${tilt}>
        <!-- Rear body offset right -->
        <rect x="382" y="106" width="166" height="332" rx="28" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="3" filter="url(#drop)"/>
        <g transform="translate(64, -10)">${cameraModule}</g>
        <text x="465" y="388" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" letter-spacing="2.2" fill="#FFFFFF" opacity="0.82">${escapeXml(product.brand.toUpperCase())}</text>

        <!-- Front Display offset left -->
        <rect x="248" y="92" width="174" height="346" rx="28" fill="#121622" stroke="${p.bodyPrimary}" stroke-width="4" filter="url(#drop)"/>
        <rect x="258" y="102" width="154" height="326" rx="20" fill="url(#screenGrad)"/>
        <!-- Dynamic Island / Punch hole -->
        ${brandLower.includes('apple')
          ? '<rect x="308" y="112" width="54" height="14" rx="7" fill="#0B0D14"/>'
          : '<circle cx="335" cy="118" r="5" fill="#0B0D14"/>'}
        <!-- Abstract Wallpaper Waves -->
        <path d="M258 310 Q315 240 365 285 T412 250 L412 428 L258 428 Z" fill="${p.accent}" opacity="0.35"/>
        <path d="M258 350 Q320 295 380 340 T412 315 L412 428 L258 428 Z" fill="#FFFFFF" opacity="0.22"/>
        <text x="335" y="180" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="28" font-weight="600" fill="#FFFFFF" opacity="0.92">10:08</text>
        <text x="335" y="202" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#FFFFFF" opacity="0.72">${escapeXml(product.modelNumber)}</text>
      </g>
    `;
  }

  // Rear / 3/4 hardware view
  return `
    <g ${tilt}>
      <rect x="310" y="96" width="180" height="352" rx="30" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4" filter="url(#drop)"/>
      <rect x="318" y="104" width="164" height="336" rx="24" fill="none" stroke="#FFFFFF" stroke-width="1" opacity="0.28"/>
      ${cameraModule}
      <text x="400" y="376" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="15" font-weight="700" letter-spacing="3" fill="#FFFFFF" opacity="0.88">${escapeXml(product.brand.toUpperCase())}</text>
      <text x="400" y="396" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#FFFFFF" opacity="0.65">${escapeXml(product.modelNumber)}</text>
    </g>
  `;
}

function renderLaptop(product: Product, p: ProductPalette, angle: ProductMediaAngle): string {
  const isGaming = product.name.toLowerCase().includes('gaming') || product.name.toLowerCase().includes('rog') || product.name.toLowerCase().includes('katana') || product.name.toLowerCase().includes('legion') || product.name.toLowerCase().includes('victus');
  const shift = angle === 'angle' ? 'transform="translate(12,0) skewX(-4)"' : '';
  return `
    <g ${shift} filter="url(#drop)">
      <!-- Screen Lid -->
      <rect x="200" y="108" width="400" height="252" rx="16" fill="${p.bodySecondary}" stroke="${p.bodyPrimary}" stroke-width="4"/>
      <rect x="214" y="122" width="372" height="224" rx="8" fill="url(#screenGrad)"/>
      <path d="M214 275 Q320 190 430 250 T586 210 L586 346 L214 346 Z" fill="${p.accent}" opacity="0.4"/>
      ${isGaming ? `<line x1="230" y1="336" x2="570" y2="336" stroke="#FF4D6D" stroke-width="3" opacity="0.85"/>` : ''}
      <circle cx="400" cy="115" r="3" fill="#3B4256"/>
      <text x="400" y="218" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="22" font-weight="700" letter-spacing="2" fill="#FFFFFF">${escapeXml(product.brand.toUpperCase())}</text>
      <text x="400" y="244" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="12" fill="#FFFFFF" opacity="0.82">${escapeXml(product.modelNumber)}</text>
      <!-- Base Keyboard Deck -->
      <path d="M150 364 L650 364 L676 404 C679 410 674 416 666 416 L134 416 C126 416 121 410 124 404 Z" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="2"/>
      <rect x="235" y="372" width="330" height="16" rx="4" fill="#181C26" opacity="0.55"/>
      <rect x="355" y="394" width="90" height="14" rx="4" fill="#FFFFFF" opacity="0.25"/>
    </g>
  `;
}

function renderTv(product: Product, p: ProductPalette, angle: ProductMediaAngle): string {
  const skew = angle === 'angle' ? 'transform="skewY(-2) translate(0,12)"' : '';
  return `
    <g ${skew} filter="url(#drop)">
      <!-- Ultra-thin 4K OLED Display -->
      <rect x="148" y="102" width="504" height="284" rx="8" fill="#12151E" stroke="${p.bodyPrimary}" stroke-width="5"/>
      <rect x="158" y="112" width="484" height="264" rx="3" fill="url(#screenGrad)"/>
      <path d="M158 290 C250 180 390 340 490 215 C555 135 610 190 642 160 L642 376 L158 376 Z" fill="${p.accent}" opacity="0.55"/>
      <path d="M158 330 C280 240 420 350 642 230 L642 376 L158 376 Z" fill="#FFFFFF" opacity="0.2"/>
      <text x="400" y="232" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="26" font-weight="700" letter-spacing="4" fill="#FFFFFF">${escapeXml(product.brand.toUpperCase())}</text>
      <text x="400" y="260" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" fill="#FFFFFF" opacity="0.85">4K ULTRA HD · ${escapeXml(product.modelNumber)}</text>
      <!-- Architectural Stand -->
      <rect x="382" y="386" width="36" height="32" fill="${p.bodySecondary}"/>
      <rect x="310" y="416" width="180" height="12" rx="6" fill="${p.bodyPrimary}"/>
    </g>
  `;
}

function renderTablet(product: Product, p: ProductPalette, angle: ProductMediaAngle): string {
  return `
    <g filter="url(#drop)" ${angle === 'angle' ? 'transform="rotate(-4 400 260)"' : ''}>
      <rect x="206" y="114" width="346" height="292" rx="22" fill="${p.bodySecondary}" stroke="${p.bodyPrimary}" stroke-width="5"/>
      <rect x="222" y="130" width="314" height="260" rx="12" fill="url(#screenGrad)"/>
      <circle cx="379" cy="122" r="3" fill="#444C60"/>
      <path d="M222 300 Q310 230 390 278 T536 245 L536 390 L222 390 Z" fill="${p.accent}" opacity="0.45"/>
      <text x="379" y="242" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="20" font-weight="700" letter-spacing="2" fill="#FFFFFF">${escapeXml(product.brand.toUpperCase())}</text>
      <text x="379" y="266" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" fill="#FFFFFF" opacity="0.8">${escapeXml(product.modelNumber)}</text>
      <!-- Stylus -->
      <rect x="580" y="142" width="14" height="236" rx="7" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="1.5"/>
      <polygon points="580,376 594,376 587,396" fill="${p.bodySecondary}"/>
    </g>
  `;
}

function renderHeadphones(product: Product, p: ProductPalette): string {
  return `
    <g filter="url(#drop)">
      <path d="M250 280 C250 140 550 140 550 280" fill="none" stroke="${p.bodyPrimary}" stroke-width="24" stroke-linecap="round"/>
      <path d="M266 280 C266 164 534 164 534 280" fill="none" stroke="${p.bodySecondary}" stroke-width="10" stroke-linecap="round"/>
      <!-- Left Earcup -->
      <rect x="218" y="256" width="68" height="126" rx="32" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="3"/>
      <rect x="274" y="268" width="22" height="102" rx="11" fill="#1C202B"/>
      <!-- Right Earcup -->
      <rect x="514" y="256" width="68" height="126" rx="32" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="3"/>
      <rect x="504" y="268" width="22" height="102" rx="11" fill="#1C202B"/>
      <circle cx="252" cy="319" r="14" fill="none" stroke="${p.accent}" stroke-width="3"/>
      <circle cx="548" cy="319" r="14" fill="none" stroke="${p.accent}" stroke-width="3"/>
      <text x="400" y="422" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" letter-spacing="3" fill="${p.ink}" opacity="0.7">${escapeXml(product.brand.toUpperCase())}</text>
    </g>
  `;
}

function renderEarbuds(product: Product, p: ProductPalette): string {
  return `
    <g filter="url(#drop)">
      <!-- Open Charging Case -->
      <rect x="290" y="136" width="220" height="120" rx="44" fill="${p.bodySecondary}" stroke="${p.bodyPrimary}" stroke-width="3"/>
      <rect x="308" y="152" width="184" height="92" rx="34" fill="#181C26"/>
      <!-- Left & Right Earbuds -->
      <ellipse cx="358" cy="212" rx="28" ry="34" fill="url(#prodGrad)" stroke="#FFFFFF" stroke-width="2" opacity="0.95"/>
      <rect x="350" y="228" width="14" height="44" rx="7" fill="${p.accent}"/>
      <ellipse cx="442" cy="212" rx="28" ry="34" fill="url(#prodGrad)" stroke="#FFFFFF" stroke-width="2" opacity="0.95"/>
      <rect x="436" y="228" width="14" height="44" rx="7" fill="${p.accent}"/>
      <!-- Case Lower Body -->
      <rect x="284" y="246" width="232" height="148" rx="48" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="3"/>
      <circle cx="400" cy="284" r="5" fill="#4ADE80"/>
      <text x="400" y="340" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="15" font-weight="700" letter-spacing="3" fill="#FFFFFF" opacity="0.9">${escapeXml(product.brand.toUpperCase())}</text>
    </g>
  `;
}

function renderWatch(product: Product, p: ProductPalette): string {
  const isAppleWatch = product.brand.toLowerCase().includes('apple');
  return `
    <g filter="url(#drop)">
      <!-- Strap -->
      <rect x="356" y="76" width="88" height="388" rx="22" fill="${p.bodySecondary}"/>
      <line x1="376" y1="92" x2="376" y2="160" stroke="#FFFFFF" stroke-width="1.5" opacity="0.25"/>
      <line x1="424" y1="92" x2="424" y2="160" stroke="#FFFFFF" stroke-width="1.5" opacity="0.25"/>
      <!-- Crown -->
      <rect x="488" y="248" width="16" height="32" rx="6" fill="${p.accent}"/>
      ${isAppleWatch
        ? `<rect x="318" y="176" width="164" height="188" rx="40" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="5"/>
           <rect x="332" y="190" width="136" height="160" rx="28" fill="#10131C"/>`
        : `<circle cx="400" cy="270" r="96" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="6"/>
           <circle cx="400" cy="270" r="80" fill="#111520" stroke="${p.accent}" stroke-width="2"/>`}
      <!-- Dial Markings & Hands -->
      <circle cx="400" cy="204" r="3" fill="${p.accent}"/>
      <circle cx="464" cy="270" r="3" fill="${p.accent}"/>
      <circle cx="400" cy="336" r="3" fill="${p.accent}"/>
      <circle cx="336" cy="270" r="3" fill="${p.accent}"/>
      <line x1="400" y1="270" x2="400" y2="226" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="400" y1="270" x2="438" y2="256" stroke="${p.accent}" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="400" cy="270" r="6" fill="#FFFFFF"/>
      <text x="400" y="308" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" letter-spacing="2" fill="#FFFFFF" opacity="0.85">${escapeXml(product.brand.toUpperCase())}</text>
    </g>
  `;
}

function renderCamera(product: Product, p: ProductPalette): string {
  return `
    <g filter="url(#drop)">
      <path d="M230 184 L290 184 L318 148 L442 148 L468 184 L570 184 C584 184 594 194 594 208 L594 374 C594 388 584 398 570 398 L230 398 C216 398 206 388 206 374 L206 208 C206 194 216 184 230 184 Z" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
      <rect x="242" y="162" width="46" height="22" rx="6" fill="${p.bodySecondary}"/>
      <rect x="492" y="166" width="54" height="18" rx="5" fill="${p.accent}"/>
      <!-- Multi-coated Lens -->
      <circle cx="412" cy="292" r="88" fill="#181C26" stroke="${p.accent}" stroke-width="5"/>
      <circle cx="412" cy="292" r="68" fill="#0F131C" stroke="#39435A" stroke-width="3"/>
      <circle cx="412" cy="292" r="46" fill="url(#screenGrad)"/>
      <circle cx="394" cy="274" r="14" fill="#FFFFFF" opacity="0.26"/>
      <text x="275" y="232" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" letter-spacing="1.5" fill="#FFFFFF">${escapeXml(product.brand.toUpperCase())}</text>
    </g>
  `;
}

function renderSpeaker(product: Product, p: ProductPalette): string {
  const isSoundbar = product.name.toLowerCase().includes('soundbar') || product.name.toLowerCase().includes('bar');
  if (isSoundbar) {
    return `
      <g filter="url(#drop)">
        <rect x="130" y="236" width="540" height="84" rx="22" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
        <rect x="150" y="250" width="500" height="56" rx="14" fill="#181C26" opacity="0.82"/>
        <circle cx="210" cy="278" r="20" fill="#2A3142" stroke="${p.accent}" stroke-width="2"/>
        <circle cx="400" cy="278" r="20" fill="#2A3142" stroke="${p.accent}" stroke-width="2"/>
        <circle cx="590" cy="278" r="20" fill="#2A3142" stroke="${p.accent}" stroke-width="2"/>
        <text x="400" y="362" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="15" font-weight="700" letter-spacing="3" fill="${p.ink}">${escapeXml(product.brand.toUpperCase())}</text>
      </g>
    `;
  }
  return `
    <g filter="url(#drop)">
      <rect x="276" y="122" width="248" height="296" rx="34" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
      <circle cx="400" cy="212" r="46" fill="#171B24" stroke="${p.accent}" stroke-width="4"/>
      <circle cx="400" cy="212" r="18" fill="${p.bodyPrimary}"/>
      <circle cx="400" cy="332" r="56" fill="#171B24" stroke="${p.accent}" stroke-width="4"/>
      <circle cx="400" cy="332" r="22" fill="${p.bodyPrimary}"/>
      <text x="400" y="152" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" letter-spacing="3" fill="#FFFFFF">${escapeXml(product.brand.toUpperCase())}</text>
    </g>
  `;
}

function renderSneaker(product: Product, p: ProductPalette): string {
  return `
    <g filter="url(#drop)">
      <!-- Sculpted Athletic Shoe Silhouette -->
      <path d="M174 344 C174 300 220 278 272 254 L352 184 C368 172 388 184 402 204 C432 232 478 238 518 220 C542 208 564 226 574 252 L616 322 C628 344 618 370 590 374 L214 374 C186 374 174 360 174 344 Z" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
      <!-- Midsole Cushion -->
      <path d="M176 346 L618 346 C622 368 606 386 582 386 L212 386 C188 386 174 370 176 346 Z" fill="#FFFFFF" stroke="${p.bodySecondary}" stroke-width="3"/>
      <!-- Dynamic Brand Accent Stripe -->
      <path d="M276 320 Q390 296 516 254 L532 276 Q408 320 286 336 Z" fill="${p.accent}"/>
      <!-- Laces -->
      <line x1="342" y1="210" x2="366" y2="232" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
      <line x1="366" y1="224" x2="390" y2="246" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
      <line x1="390" y1="238" x2="414" y2="260" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
      <text x="400" y="424" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" letter-spacing="3" fill="${p.ink}">${escapeXml(product.brand.toUpperCase())}</text>
    </g>
  `;
}

function renderApparel(product: Product, p: ProductPalette, isWomen: boolean): string {
  return `
    <g filter="url(#drop)">
      ${isWomen
        ? `<path d="M326 116 L364 116 Q400 156 436 116 L474 116 L546 178 L508 232 L470 202 L494 416 L306 416 L330 202 L292 232 L254 178 Z" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
           <path d="M362 126 L400 226 L438 126" fill="none" stroke="${p.accent}" stroke-width="4"/>
           <line x1="322" y1="386" x2="478" y2="386" stroke="${p.accent}" stroke-width="5"/>`
        : `<path d="M322 118 L364 118 Q400 148 436 118 L478 118 L556 176 L518 242 L478 214 L478 412 L322 412 L322 214 L282 242 L244 176 Z" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
           <line x1="400" y1="146" x2="400" y2="410" stroke="#FFFFFF" stroke-width="2" opacity="0.35"/>
           <rect x="420" y="218" width="38" height="44" rx="6" fill="${p.bodySecondary}" opacity="0.5"/>`}
      <!-- Woven Brand Neck Label -->
      <rect x="368" y="138" width="64" height="22" rx="4" fill="#FFFFFF" opacity="0.9"/>
      <text x="400" y="153" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9" font-weight="700" fill="${p.ink}">${escapeXml(product.brand.slice(0, 10).toUpperCase())}</text>
    </g>
  `;
}

function renderBag(product: Product, p: ProductPalette): string {
  return `
    <g filter="url(#drop)">
      <path d="M338 148 C338 92 462 92 462 148" fill="none" stroke="${p.bodySecondary}" stroke-width="14" stroke-linecap="round"/>
      <rect x="276" y="148" width="248" height="266" rx="44" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
      <rect x="312" y="268" width="176" height="106" rx="20" fill="${p.bodySecondary}" opacity="0.45"/>
      <line x1="322" y1="288" x2="478" y2="288" stroke="${p.accent}" stroke-width="4" stroke-linecap="round"/>
      <rect x="358" y="200" width="84" height="32" rx="8" fill="#FFFFFF" opacity="0.92"/>
      <text x="400" y="220" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="${p.ink}">${escapeXml(product.brand.slice(0, 12).toUpperCase())}</text>
    </g>
  `;
}

function renderBeautyVessel(product: Product, p: ProductPalette, kind: string): string {
  if (kind === 'makeup') {
    return `
      <g filter="url(#drop)">
        <!-- Compact Powder -->
        <circle cx="320" cy="316" r="82" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
        <circle cx="320" cy="316" r="64" fill="${p.accent}" opacity="0.5"/>
        <!-- Matte Lipstick -->
        <rect x="444" y="246" width="66" height="150" rx="10" fill="#1F222E" stroke="${p.accent}" stroke-width="2"/>
        <rect x="454" y="182" width="46" height="68" rx="6" fill="#D4AF7A"/>
        <path d="M460 182 L460 132 C460 116 494 128 494 148 L494 182 Z" fill="${p.bodyPrimary}"/>
        <text x="320" y="320" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" letter-spacing="1.5" fill="#FFFFFF">${escapeXml(product.brand.slice(0, 11).toUpperCase())}</text>
      </g>
    `;
  }
  if (kind === 'jar') {
    return `
      <g filter="url(#drop)">
        <rect x="298" y="176" width="204" height="52" rx="14" fill="${p.bodySecondary}"/>
        <rect x="284" y="224" width="232" height="174" rx="28" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="3"/>
        <rect x="314" y="264" width="172" height="92" rx="12" fill="#FFFFFF" opacity="0.92"/>
        <text x="400" y="302" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" letter-spacing="1.5" fill="${p.ink}">${escapeXml(product.brand.toUpperCase())}</text>
        <text x="400" y="326" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="${p.muted}">${escapeXml(product.subcategory)}</text>
      </g>
    `;
  }
  if (kind === 'tube') {
    return `
      <g filter="url(#drop)">
        <path d="M324 106 L476 106 L458 354 L342 354 Z" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="3"/>
        <rect x="358" y="354" width="84" height="52" rx="8" fill="${p.bodySecondary}"/>
        <rect x="344" y="168" width="112" height="114" rx="10" fill="#FFFFFF" opacity="0.92"/>
        <text x="400" y="218" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="${p.ink}">${escapeXml(product.brand.toUpperCase())}</text>
        <text x="400" y="242" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="${p.muted}">${escapeXml(product.subcategory)}</text>
      </g>
    `;
  }
  // Serum dropper or shampoo pump bottle
  return `
    <g filter="url(#drop)">
      <rect x="382" y="92" width="36" height="58" rx="16" fill="#232634"/>
      <rect x="366" y="146" width="68" height="32" rx="6" fill="${p.accent}"/>
      <rect x="318" y="176" width="164" height="236" rx="28" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="3"/>
      <rect x="336" y="228" width="128" height="122" rx="12" fill="#FFFFFF" opacity="0.93"/>
      <text x="400" y="278" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" letter-spacing="1" fill="${p.ink}">${escapeXml(product.brand.slice(0, 14).toUpperCase())}</text>
      <text x="400" y="302" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="${p.muted}">${escapeXml(product.subcategory)}</text>
      <line x1="364" y1="322" x2="436" y2="322" stroke="${p.accent}" stroke-width="3"/>
    </g>
  `;
}

function renderAppliance(product: Product, p: ProductPalette, kind: string): string {
  if (kind === 'cookware') {
    return `
      <g filter="url(#drop)">
        <rect x="200" y="242" width="84" height="16" rx="8" fill="#1E222E"/>
        <rect x="516" y="242" width="84" height="16" rx="8" fill="#1E222E"/>
        <path d="M276 218 L524 218 L508 378 C506 394 494 404 478 404 L322 404 C306 404 294 394 292 378 Z" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
        <ellipse cx="400" cy="218" rx="124" ry="22" fill="${p.accent}"/>
        <rect x="372" y="182" width="56" height="20" rx="10" fill="#1E222E"/>
        <text x="400" y="324" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="15" font-weight="700" letter-spacing="2" fill="#FFFFFF">${escapeXml(product.brand.toUpperCase())}</text>
      </g>
    `;
  }
  if (kind === 'lamp') {
    return `
      <g filter="url(#drop)">
        <polygon points="310,122 490,122 532,244 268,244" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
        <rect x="392" y="244" width="16" height="148" fill="${p.bodySecondary}"/>
        <ellipse cx="400" cy="396" rx="84" ry="18" fill="${p.bodyPrimary}" stroke="${p.bodySecondary}" stroke-width="3"/>
        <circle cx="400" cy="246" r="24" fill="#FFF2B2" opacity="0.8"/>
      </g>
    `;
  }
  if (kind === 'kitchen_appliance') {
    return `
      <g filter="url(#drop)">
        <rect x="288" y="122" width="224" height="284" rx="34" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
        <rect x="320" y="154" width="160" height="58" rx="12" fill="#161922"/>
        <text x="400" y="190" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="22" font-weight="600" fill="${p.accent}">180°C</text>
        <rect x="322" y="246" width="156" height="126" rx="16" fill="${p.bodySecondary}" opacity="0.5"/>
        <rect x="386" y="274" width="28" height="72" rx="10" fill="#FFFFFF" opacity="0.85"/>
        <text x="400" y="232" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" letter-spacing="2" fill="#FFFFFF">${escapeXml(product.brand.toUpperCase())}</text>
      </g>
    `;
  }
  // Home appliance (washer/fridge/AC)
  return `
    <g filter="url(#drop)">
      <rect x="268" y="102" width="264" height="316" rx="18" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
      <rect x="268" y="102" width="264" height="56" rx="18" fill="${p.bodySecondary}" opacity="0.85"/>
      <circle cx="484" cy="130" r="14" fill="${p.accent}"/>
      <circle cx="400" cy="284" r="88" fill="#161A24" stroke="${p.accent}" stroke-width="6"/>
      <circle cx="400" cy="284" r="64" fill="url(#screenGrad)" opacity="0.65"/>
      <text x="330" y="135" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" letter-spacing="2" fill="#FFFFFF">${escapeXml(product.brand.toUpperCase())}</text>
    </g>
  `;
}

function renderToys(product: Product, p: ProductPalette, kind: string): string {
  if (kind === 'boardgame') {
    return `
      <g filter="url(#drop)">
        <rect x="224" y="118" width="352" height="292" rx="18" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
        <rect x="252" y="146" width="296" height="236" rx="10" fill="#FFFFFF" opacity="0.92"/>
        <!-- Grid squares -->
        <rect x="278" y="172" width="54" height="54" rx="8" fill="${p.bodyPrimary}"/>
        <rect x="342" y="172" width="54" height="54" rx="8" fill="${p.accent}"/>
        <rect x="406" y="172" width="54" height="54" rx="8" fill="${p.bodySecondary}"/>
        <rect x="470" y="172" width="54" height="54" rx="8" fill="${p.bodyPrimary}" opacity="0.6"/>
        <text x="400" y="294" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="22" font-weight="700" fill="${p.ink}">${escapeXml(product.brand.toUpperCase())}</text>
        <text x="400" y="324" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="${p.muted}">${escapeXml(product.name.slice(0, 34))}</text>
      </g>
    `;
  }
  if (kind === 'vehicle_toy') {
    return `
      <g filter="url(#drop)">
        <!-- Die-cast Racing Car -->
        <path d="M180 318 L234 260 L330 222 L494 222 L566 266 L622 292 L622 340 L180 340 Z" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
        <path d="M336 236 L474 236 L526 270 L282 270 Z" fill="#182032"/>
        <line x1="210" y1="298" x2="594" y2="298" stroke="${p.accent}" stroke-width="7"/>
        <circle cx="282" cy="342" r="42" fill="#181C26" stroke="#FFFFFF" stroke-width="4"/>
        <circle cx="282" cy="342" r="18" fill="${p.accent}"/>
        <circle cx="526" cy="342" r="42" fill="#181C26" stroke="#FFFFFF" stroke-width="4"/>
        <circle cx="526" cy="342" r="18" fill="${p.accent}"/>
        <text x="400" y="422" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" letter-spacing="3" fill="${p.ink}">${escapeXml(product.brand.toUpperCase())}</text>
      </g>
    `;
  }
  // LEGO / Building Blocks — unique colored brick sculpture + collector box
  return `
    <g filter="url(#drop)">
      <!-- Collector Set Box -->
      <rect x="206" y="128" width="290" height="278" rx="16" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
      <rect x="228" y="150" width="96" height="44" rx="8" fill="#D92D20"/>
      <text x="276" y="178" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="700" fill="#FFFFFF">${escapeXml(product.brand.slice(0, 8).toUpperCase())}</text>
      <text x="232" y="242" font-family="Plus Jakarta Sans, sans-serif" font-size="15" font-weight="700" fill="#FFFFFF">${escapeXml(product.name.slice(0, 22))}</text>
      <text x="232" y="266" font-family="Plus Jakarta Sans, sans-serif" font-size="13" fill="#FFFFFF" opacity="0.85">${escapeXml(product.name.slice(22, 46))}</text>
      <!-- Studded Interlocking Bricks -->
      <rect x="448" y="280" width="146" height="82" rx="10" fill="${p.accent}" stroke="${p.bodySecondary}" stroke-width="3"/>
      <rect x="466" y="264" width="28" height="16" rx="4" fill="${p.accent}" stroke="${p.bodySecondary}" stroke-width="2"/>
      <rect x="506" y="264" width="28" height="16" rx="4" fill="${p.accent}" stroke="${p.bodySecondary}" stroke-width="2"/>
      <rect x="546" y="264" width="28" height="16" rx="4" fill="${p.accent}" stroke="${p.bodySecondary}" stroke-width="2"/>
      <rect x="478" y="206" width="110" height="62" rx="10" fill="${p.bodySecondary}" stroke="#FFFFFF" stroke-width="2"/>
      <rect x="498" y="192" width="24" height="14" rx="4" fill="${p.bodySecondary}"/>
      <rect x="542" y="192" width="24" height="14" rx="4" fill="${p.bodySecondary}"/>
    </g>
  `;
}

function renderBookOrStationery(product: Product, p: ProductPalette, kind: string): string {
  if (kind === 'stationery') {
    return `
      <g filter="url(#drop)">
        <rect x="266" y="114" width="224" height="296" rx="14" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
        <rect x="286" y="114" width="18" height="296" fill="${p.bodySecondary}"/>
        <rect x="336" y="176" width="122" height="58" rx="8" fill="#FFFFFF" opacity="0.92"/>
        <text x="397" y="210" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="${p.ink}">${escapeXml(product.brand.toUpperCase())}</text>
        <!-- Precision Pen -->
        <rect x="528" y="138" width="18" height="240" rx="9" fill="#232634" stroke="${p.accent}" stroke-width="2"/>
        <polygon points="528,376 546,376 537,406" fill="${p.accent}"/>
      </g>
    `;
  }
  const titleWords = product.name.split(/\s+/);
  const line1 = titleWords.slice(0, 3).join(' ');
  const line2 = titleWords.slice(3, 6).join(' ');
  return `
    <g filter="url(#drop)">
      <!-- 3D Hardcover Book -->
      <rect x="284" y="96" width="244" height="328" rx="10" fill="#F4EFE6" stroke="${p.bodySecondary}" stroke-width="2"/>
      <rect x="268" y="88" width="246" height="328" rx="10" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
      <rect x="268" y="88" width="28" height="328" rx="6" fill="${p.bodySecondary}"/>
      <rect x="314" y="126" width="178" height="252" rx="6" fill="none" stroke="${p.accent}" stroke-width="2" opacity="0.7"/>
      <text x="403" y="172" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" letter-spacing="2.5" fill="${p.accent}">${escapeXml(product.brand.toUpperCase())}</text>
      <text x="403" y="232" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="20" font-weight="700" fill="#FFFFFF">${escapeXml(line1.slice(0, 18))}</text>
      <text x="403" y="262" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="18" font-weight="600" fill="#FFFFFF" opacity="0.9">${escapeXml(line2.slice(0, 20))}</text>
      <line x1="358" y1="296" x2="448" y2="296" stroke="${p.accent}" stroke-width="3"/>
      <text x="403" y="346" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#FFFFFF" opacity="0.75">${escapeXml(product.subcategory.toUpperCase())}</text>
    </g>
  `;
}

function renderDiaperOrGrocery(product: Product, p: ProductPalette, isDiaper: boolean): string {
  return `
    <g filter="url(#drop)">
      <!-- Stand-up Pack -->
      <rect x="256" y="122" width="288" height="292" rx="28" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
      <path d="M342 122 L342 98 C342 92 348 88 354 88 L446 88 C452 88 458 92 458 98 L458 122" fill="none" stroke="${p.bodySecondary}" stroke-width="10"/>
      <rect x="284" y="162" width="232" height="196" rx="18" fill="#FFFFFF" opacity="0.94"/>
      <text x="400" y="220" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="22" font-weight="700" fill="${p.ink}">${escapeXml(product.brand.toUpperCase())}</text>
      <text x="400" y="254" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600" fill="${p.bodySecondary}">${escapeXml(product.name.slice(0, 28))}</text>
      <rect x="326" y="284" width="148" height="36" rx="18" fill="${p.accent}" opacity="0.35"/>
      <text x="400" y="307" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="${p.ink}">${isDiaper ? 'SOFT CARE PACK' : escapeXml(product.subcategory.toUpperCase())}</text>
    </g>
  `;
}

function renderFitnessOrAuto(product: Product, p: ProductPalette, kind: string): string {
  if (kind === 'helmet') {
    return `
      <g filter="url(#drop)">
        <path d="M248 292 C248 164 334 116 426 116 C512 116 566 184 566 276 C566 354 510 392 426 392 L292 392 C264 392 248 356 248 292 Z" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
        <path d="M402 204 L556 218 L544 304 L402 292 Z" fill="#121622" stroke="${p.accent}" stroke-width="3"/>
        <text x="336" y="264" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">${escapeXml(product.brand.toUpperCase())}</text>
      </g>
    `;
  }
  if (kind === 'yogamat') {
    return `
      <g filter="url(#drop)">
        <rect x="200" y="198" width="380" height="148" rx="74" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
        <circle cx="516" cy="272" r="64" fill="${p.bodySecondary}" stroke="${p.accent}" stroke-width="5"/>
        <circle cx="516" cy="272" r="36" fill="none" stroke="#FFFFFF" stroke-width="3" opacity="0.6"/>
        <text x="336" y="278" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="18" font-weight="700" letter-spacing="3" fill="#FFFFFF">${escapeXml(product.brand.toUpperCase())}</text>
      </g>
    `;
  }
  // Dumbbell / Sports / Auto accessory
  return `
    <g filter="url(#drop)">
      <rect x="276" y="250" width="248" height="36" rx="12" fill="#323846"/>
      <rect x="206" y="178" width="54" height="180" rx="16" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
      <rect x="254" y="200" width="34" height="136" rx="10" fill="${p.accent}"/>
      <rect x="540" y="178" width="54" height="180" rx="16" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
      <rect x="512" y="200" width="34" height="136" rx="10" fill="${p.accent}"/>
      <text x="400" y="408" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="15" font-weight="700" letter-spacing="3" fill="${p.ink}">${escapeXml(product.brand.toUpperCase())}</text>
    </g>
  `;
}

function renderPrimarySilhouette(product: Product, p: ProductPalette, angle: ProductMediaAngle): string {
  const kind = detectSilhouetteType(product);
  switch (kind) {
    case 'smartphone':
      return renderSmartphone(product, p, angle);
    case 'laptop':
      return renderLaptop(product, p, angle);
    case 'tv':
      return renderTv(product, p, angle);
    case 'tablet':
      return renderTablet(product, p, angle);
    case 'headphones':
      return renderHeadphones(product, p);
    case 'earbuds':
      return renderEarbuds(product, p);
    case 'watch':
      return renderWatch(product, p);
    case 'camera':
      return renderCamera(product, p);
    case 'speaker':
      return renderSpeaker(product, p);
    case 'sneaker':
      return renderSneaker(product, p);
    case 'women_apparel':
      return renderApparel(product, p, true);
    case 'men_apparel':
      return renderApparel(product, p, false);
    case 'bag':
      return renderBag(product, p);
    case 'makeup':
    case 'jar':
    case 'tube':
    case 'serum':
    case 'shampoo':
      return renderBeautyVessel(product, p, kind);
    case 'cookware':
    case 'lamp':
    case 'kitchen_appliance':
    case 'home_appliance':
      return renderAppliance(product, p, kind);
    case 'boardgame':
    case 'vehicle_toy':
    case 'lego':
      return renderToys(product, p, kind);
    case 'book':
    case 'stationery':
      return renderBookOrStationery(product, p, kind);
    case 'diaper':
      return renderDiaperOrGrocery(product, p, true);
    case 'grocery':
      return renderDiaperOrGrocery(product, p, false);
    case 'helmet':
    case 'yogamat':
    case 'fitness':
    case 'automotive':
      return renderFitnessOrAuto(product, p, kind);
    default:
      return renderBag(product, p);
  }
}

function renderDetailView(product: Product, p: ProductPalette): string {
  const specs = Object.entries(product.specifications || {}).slice(0, 4);
  const rows = specs
    .map(([k, v], i) => {
      const y = 216 + i * 64;
      return `
        <rect x="392" y="${y}" width="348" height="52" rx="12" fill="#FFFFFF" stroke="${p.bodyPrimary}" stroke-opacity="0.22" stroke-width="1.5"/>
        <text x="412" y="${y + 21}" font-family="Plus Jakarta Sans, sans-serif" font-size="10" font-weight="700" letter-spacing="1.2" fill="${p.muted}">${escapeXml(k.toUpperCase())}</text>
        <text x="412" y="${y + 40}" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600" fill="${p.ink}">${escapeXml(String(v).slice(0, 38))}</text>
      `;
    })
    .join('');

  return `
    <!-- Scaled product macro silhouette on left -->
    <g transform="translate(-140, 20) scale(0.78)">
      ${renderPrimarySilhouette(product, p, 'angle')}
    </g>
    <!-- Spec Callouts on right -->
    <text x="394" y="138" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" letter-spacing="2" fill="${p.bodySecondary}">DETAIL &amp; ENGINEERING SPECS</text>
    <text x="394" y="172" font-family="Fraunces, Georgia, serif" font-size="22" font-weight="700" fill="${p.ink}">${escapeXml(product.brand)} ${escapeXml(product.modelNumber)}</text>
    <text x="394" y="196" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="${p.muted}">${escapeXml(product.subcategory)} · ${escapeXml(product.variants?.[0]?.label ?? 'Standard')}</text>
    ${rows}
  `;
}

function renderBoxView(product: Product, p: ProductPalette): string {
  return `
    <g filter="url(#drop)">
      <!-- Retail Packaging Box -->
      <rect x="164" y="120" width="232" height="316" rx="18" fill="url(#prodGrad)" stroke="${p.bodySecondary}" stroke-width="4"/>
      <rect x="184" y="142" width="192" height="272" rx="12" fill="#FFFFFF" opacity="0.14"/>
      <text x="280" y="222" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="22" font-weight="700" letter-spacing="3" fill="#FFFFFF">${escapeXml(product.brand.toUpperCase())}</text>
      <line x1="230" y1="242" x2="330" y2="242" stroke="${p.accent}" stroke-width="3"/>
      <text x="280" y="274" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600" fill="#FFFFFF">${escapeXml(product.name.slice(0, 24))}</text>
      <text x="280" y="378" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#FFFFFF" opacity="0.8">SKU: ${escapeXml(product.identifiers?.sku || product.modelNumber)}</text>
    </g>
    <!-- What's in the box card -->
    <rect x="428" y="128" width="218" height="300" rx="18" fill="#FFFFFF" stroke="${p.bodyPrimary}" stroke-opacity="0.22" stroke-width="2"/>
    <text x="452" y="168" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" letter-spacing="1.6" fill="${p.bodySecondary}">IN THE BOX</text>
    <text x="452" y="206" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600" fill="${p.ink}">1. ${escapeXml(product.brand)} Unit</text>
    <text x="452" y="242" font-family="Plus Jakarta Sans, sans-serif" font-size="13" fill="${p.muted}">2. Official Brand Manual</text>
    <text x="452" y="278" font-family="Plus Jakarta Sans, sans-serif" font-size="13" fill="${p.muted}">3. Warranty &amp; Authenticity</text>
    <text x="452" y="314" font-family="Plus Jakarta Sans, sans-serif" font-size="13" fill="${p.muted}">4. Standard Accessories</text>
    <rect x="452" y="352" width="170" height="48" rx="10" fill="${p.bgStart}"/>
    <text x="466" y="372" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="${p.bodySecondary}">MODEL</text>
    <text x="466" y="390" font-family="JetBrains Mono, monospace" font-size="12" font-weight="600" fill="${p.ink}">${escapeXml(product.modelNumber)}</text>
  `;
}

/**
 * Renders a unique, brand-and-model-specific studio SVG visual (800x600 4:3)
 * for any product and viewing angle ('front', 'angle', 'detail', 'box').
 */
export function renderProductStudioSvg(product: Product, angle: ProductMediaAngle): string {
  const p = resolveProductPalette(product);
  const angleLabel =
    angle === 'front'
      ? 'Studio Front View'
      : angle === 'angle'
        ? 'Hardware & Profile View'
        : angle === 'detail'
          ? 'Detail & Specs'
          : 'Retail Packaging';

  const body =
    angle === 'detail'
      ? renderDetailView(product, p)
      : angle === 'box'
        ? renderBoxView(product, p)
        : renderPrimarySilhouette(product, p, angle);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600" role="img" aria-label="${escapeXml(product.name)} - ${escapeXml(angleLabel)}">
  <defs>
    <linearGradient id="studioBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.bgStart}"/>
      <stop offset="100%" stop-color="${p.bgEnd}"/>
    </linearGradient>
    <linearGradient id="prodGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.bodyPrimary}"/>
      <stop offset="100%" stop-color="${p.bodySecondary}"/>
    </linearGradient>
    <linearGradient id="screenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1E2B4D"/>
      <stop offset="50%" stop-color="${p.bodyPrimary}"/>
      <stop offset="100%" stop-color="#13192B"/>
    </linearGradient>
    <filter id="drop" x="-15%" y="-15%" width="130%" height="140%">
      <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="${p.ink}" flood-opacity="0.16"/>
    </filter>
  </defs>

  <!-- Studio Backdrop & Plinth -->
  <rect width="800" height="600" fill="url(#studioBg)"/>
  <ellipse cx="400" cy="456" rx="260" ry="32" fill="${p.ink}" opacity="0.06"/>

  <!-- Subtle Geometric Studio Lighting Arc -->
  <circle cx="690" cy="90" r="170" fill="#FFFFFF" opacity="0.32"/>
  <circle cx="110" cy="510" r="140" fill="${p.accent}" opacity="0.12"/>

  <!-- Main Product Artwork -->
  ${body}

  <!-- Clean Minimal Studio Caption Strip -->
  <rect x="36" y="514" width="728" height="54" rx="14" fill="#FFFFFF" fill-opacity="0.88"/>
  <text x="56" y="538" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" letter-spacing="1.6" fill="${p.bodySecondary}">${escapeXml(product.brand.toUpperCase())} · ${escapeXml(product.subcategory.toUpperCase())}</text>
  <text x="56" y="556" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600" fill="${p.ink}">${escapeXml(product.name.slice(0, 56))}</text>
  <text x="744" y="546" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="${p.muted}">${escapeXml(angleLabel)}</text>
</svg>`;
}
