import type { CatalogQualityReport, Product } from '../../src/types/ssa';

// All 30 verified high-resolution local studio photographs under /src/assets/images/.
// Each studio photograph is assigned strictly 1-to-1 to a single flagship product (NEVER duplicated across multiple products).
export const VERIFIED_IMAGES = {
  smartphone: '/src/assets/images/ssa_smartphone_flagship_1796609178002.jpg',
  laptop: '/src/assets/images/ssa_laptop_ultrabook_1796611260398.jpg',
  oledTv: '/src/assets/images/ssa_oled_smart_tv_1796646497131.jpg',
  tablet: '/src/assets/images/ssa_tablet_stylus_1796646497530.jpg',
  earbuds: '/src/assets/images/ssa_wireless_earbuds_1796646498899.jpg',
  headphones: '/src/assets/images/product_studio_headphones_1796570260185.jpg',
  speaker: '/src/assets/images/product_desktop_speaker_1796570263851.jpg',
  camera: '/src/assets/images/product_mirrorless_camera_1796570261298.jpg',
  keyboard: '/src/assets/images/product_mechanical_keyboard_1796570262221.jpg',
  hub: '/src/assets/images/product_usb_dock_1796570264369.jpg',
  apparel: '/src/assets/images/ssa_fashion_apparel_1796609177644.jpg',
  womenEthnic: '/src/assets/images/ssa_women_ethnic_fashion_1796646499996.jpg',
  sneakers: '/src/assets/images/ssa_running_sneakers_1796611260515.jpg',
  watch: '/src/assets/images/ssa_wristwatch_luxury_1796614819400.jpg',
  backpack: '/src/assets/images/ssa_backpack_bags_1796614819248.jpg',
  beauty: '/src/assets/images/ssa_beauty_skincare_1796609177261.jpg',
  makeup: '/src/assets/images/ssa_makeup_cosmetics_1796646499675.jpg',
  haircare: '/src/assets/images/ssa_shampoo_haircare_1796614820629.jpg',
  appliance: '/src/assets/images/ssa_home_appliance_1796611261614.jpg',
  kitchen: '/src/assets/images/ssa_kitchen_appliance_1796609179153.jpg',
  lamp: '/src/assets/images/product_desk_lamp_1796570263827.jpg',
  grocery: '/src/assets/images/ssa_grocery_essentials_1796611262359.jpg',
  books: '/src/assets/images/ssa_books_stationery_1796609180745.jpg',
  fitness: '/src/assets/images/ssa_sports_fitness_1796609178360.jpg',
  babyCare: '/src/assets/images/ssa_baby_kids_care_1796611264616.jpg',
  diapers: '/src/assets/images/ssa_diapers_baby_pack_1796614818028.jpg',
  legoToys: '/src/assets/images/ssa_lego_toys_blocks_1796614817675.jpg',
  boardGames: '/src/assets/images/ssa_boardgames_puzzles_1796614821014.jpg',
  actionVehicles: '/src/assets/images/ssa_action_vehicles_toys_1796646500342.jpg',
  automotive: '/src/assets/images/ssa_automotive_gear_1796611264816.jpg',
} as const;

export const ALLOWED_IMAGES_BY_CATEGORY: Record<string, string[]> = {
  Electronics: [
    VERIFIED_IMAGES.smartphone,
    VERIFIED_IMAGES.laptop,
    VERIFIED_IMAGES.oledTv,
    VERIFIED_IMAGES.tablet,
    VERIFIED_IMAGES.earbuds,
    VERIFIED_IMAGES.headphones,
    VERIFIED_IMAGES.speaker,
    VERIFIED_IMAGES.camera,
    VERIFIED_IMAGES.keyboard,
    VERIFIED_IMAGES.hub,
    VERIFIED_IMAGES.watch,
  ],
  Fashion: [
    VERIFIED_IMAGES.apparel,
    VERIFIED_IMAGES.womenEthnic,
    VERIFIED_IMAGES.sneakers,
    VERIFIED_IMAGES.watch,
    VERIFIED_IMAGES.backpack,
  ],
  'Beauty & Personal Care': [
    VERIFIED_IMAGES.beauty,
    VERIFIED_IMAGES.makeup,
    VERIFIED_IMAGES.haircare,
  ],
  'Home & Kitchen': [
    VERIFIED_IMAGES.appliance,
    VERIFIED_IMAGES.kitchen,
    VERIFIED_IMAGES.lamp,
  ],
  'Grocery & Food': [VERIFIED_IMAGES.grocery],
  'Baby & Kids': [
    VERIFIED_IMAGES.babyCare,
    VERIFIED_IMAGES.diapers,
    VERIFIED_IMAGES.backpack,
    VERIFIED_IMAGES.apparel,
    VERIFIED_IMAGES.legoToys,
  ],
  'Toys & Games': [
    VERIFIED_IMAGES.legoToys,
    VERIFIED_IMAGES.boardGames,
    VERIFIED_IMAGES.actionVehicles,
  ],
  'Sports & Fitness': [
    VERIFIED_IMAGES.fitness,
    VERIFIED_IMAGES.sneakers,
    VERIFIED_IMAGES.watch,
    VERIFIED_IMAGES.backpack,
  ],
  'Books & Stationery': [VERIFIED_IMAGES.books],
  Automotive: [VERIFIED_IMAGES.automotive],
};

/**
 * Deterministic, category- and subcategory-strict image resolver (used for flagship 1-to-1 matching and validation).
 */
export function resolveVerifiedProductImage(
  category: string,
  subcategory: string,
  productName: string,
): string {
  const cat = category.trim();
  const sub = subcategory.trim().toLowerCase();
  const name = productName.trim().toLowerCase();

  if (cat === 'Electronics') {
    if (sub.includes('television') || name.includes('oled') || name.includes('qled') || name.includes('smart tv')) {
      return VERIFIED_IMAGES.oledTv;
    }
    if (sub.includes('tablet') || name.includes('ipad') || name.includes('tab ')) {
      return VERIFIED_IMAGES.tablet;
    }
    if (sub.includes('smartphone') || name.includes('iphone') || name.includes('galaxy s') || name.includes('pixel') || name.includes('phone') || name.includes('5g')) {
      if (!sub.includes('tablet') && !sub.includes('laptop')) return VERIFIED_IMAGES.smartphone;
    }
    if (sub.includes('laptop') || sub.includes('monitor') || name.includes('macbook') || name.includes('monitor')) {
      return VERIFIED_IMAGES.laptop;
    }
    if (sub.includes('smartwatch') || name.includes('watch')) {
      return VERIFIED_IMAGES.watch;
    }
    if (sub.includes('earbud') || name.includes('buds') || name.includes('airpods') || name.includes('earbud')) {
      return VERIFIED_IMAGES.earbuds;
    }
    if (sub.includes('headphone') || name.includes('headphone') || name.includes('neckband')) {
      return VERIFIED_IMAGES.headphones;
    }
    if (sub.includes('speaker') || name.includes('speaker') || name.includes('soundbar')) {
      return VERIFIED_IMAGES.speaker;
    }
    if (sub.includes('camera') || name.includes('camera') || name.includes('gopro') || name.includes('eos') || name.includes('alpha')) {
      return VERIFIED_IMAGES.camera;
    }
    if (name.includes('keyboard') || name.includes('mouse')) {
      return VERIFIED_IMAGES.keyboard;
    }
    return VERIFIED_IMAGES.hub;
  }

  if (cat === 'Fashion') {
    if (sub.includes('footwear') || name.includes('shoe') || name.includes('sneaker') || name.includes('boot') || name.includes('sandal') || name.includes('clog') || name.includes('slide') || name.includes('loafer')) {
      return VERIFIED_IMAGES.sneakers;
    }
    if (sub.includes('watch') || name.includes('watch') || name.includes('chronograph') || name.includes('g-shock')) {
      return VERIFIED_IMAGES.watch;
    }
    if (sub.includes('handbag') || sub.includes('bag') || name.includes('backpack') || name.includes('tote') || name.includes('handbag') || name.includes('wallet') || name.includes('suitcase') || name.includes('trolley')) {
      return VERIFIED_IMAGES.backpack;
    }
    if (sub.includes('women') || name.includes('kurta') || name.includes('saree') || name.includes('dress')) {
      return VERIFIED_IMAGES.womenEthnic;
    }
    return VERIFIED_IMAGES.apparel;
  }

  if (cat === 'Beauty & Personal Care') {
    if (sub.includes('makeup') || name.includes('lipstick') || name.includes('compact') || name.includes('mascara') || name.includes('foundation')) {
      return VERIFIED_IMAGES.makeup;
    }
    if (sub.includes('hair') || name.includes('shampoo') || name.includes('conditioner') || name.includes('hair')) {
      return VERIFIED_IMAGES.haircare;
    }
    return VERIFIED_IMAGES.beauty;
  }

  if (cat === 'Home & Kitchen') {
    if (sub.includes('lighting') || sub.includes('furniture') || name.includes('lamp') || name.includes('bulb') || name.includes('chair')) {
      return VERIFIED_IMAGES.lamp;
    }
    if (sub.includes('kitchen') || sub.includes('cookware') || sub.includes('storage') || name.includes('mixer') || name.includes('kettle') || name.includes('cooker') || name.includes('fryer') || name.includes('pan') || name.includes('flask')) {
      return VERIFIED_IMAGES.kitchen;
    }
    return VERIFIED_IMAGES.appliance;
  }

  if (cat === 'Grocery & Food' || cat === 'Grocery & Daily Essentials') {
    return VERIFIED_IMAGES.grocery;
  }

  if (cat === 'Baby & Kids') {
    if (sub.includes('diaper') || name.includes('diaper') || name.includes('pants') || name.includes('wipe')) {
      return VERIFIED_IMAGES.diapers;
    }
    if (sub.includes('school bag') || name.includes('backpack') || name.includes('lunchbox') || name.includes('trolley')) {
      return VERIFIED_IMAGES.backpack;
    }
    if (sub.includes('clothing') || name.includes('bodysuit') || name.includes('sleepsuit') || name.includes('romper') || name.includes('dress')) {
      return VERIFIED_IMAGES.apparel;
    }
    if (sub.includes('learning') || sub.includes('toy') || name.includes('puzzle') || name.includes('activity') || name.includes('craft')) {
      return VERIFIED_IMAGES.legoToys;
    }
    return VERIFIED_IMAGES.babyCare;
  }

  if (cat === 'Toys & Games') {
    if (sub.includes('action') || sub.includes('vehicle') || name.includes('hot wheels') || name.includes('nerf') || name.includes('car')) {
      return VERIFIED_IMAGES.actionVehicles;
    }
    if (sub.includes('board game') || sub.includes('puzzle') || name.includes('monopoly') || name.includes('uno') || name.includes('scrabble') || name.includes('jenga') || name.includes('puzzle') || name.includes('card game')) {
      return VERIFIED_IMAGES.boardGames;
    }
    return VERIFIED_IMAGES.legoToys;
  }

  if (cat === 'Sports & Fitness') {
    if (name.includes('watch') || name.includes('forerunner') || name.includes('venu') || name.includes('fitbit') || name.includes('tracker')) {
      return VERIFIED_IMAGES.watch;
    }
    if (name.includes('shoe') || name.includes('cleat')) {
      return VERIFIED_IMAGES.sneakers;
    }
    if (name.includes('backpack') || name.includes('duffel') || name.includes('kit bag')) {
      return VERIFIED_IMAGES.backpack;
    }
    return VERIFIED_IMAGES.fitness;
  }

  if (cat === 'Books & Stationery' || cat === 'Books & Education') {
    return VERIFIED_IMAGES.books;
  }

  if (cat === 'Automotive') {
    return VERIFIED_IMAGES.automotive;
  }

  return VERIFIED_IMAGES.hub;
}

/**
 * Builds a guaranteed-unique multi-angle image gallery (4 distinct views) for a single product.
 * If `exclusiveStudioPhoto` is supplied (strictly 1-to-1 per studio photo, never reused on two products),
 * it becomes view #1 alongside 3 unique product-specific angles. Otherwise all 4 views are unique product-specific studio renders.
 */
export function buildUniqueProductImageGallery(
  productId: string,
  exclusiveStudioPhoto?: string | null,
): string[] {
  const safeId = encodeURIComponent(productId);
  const frontUrl = `/api/product-images/${safeId}/front.svg`;
  const angleUrl = `/api/product-images/${safeId}/angle.svg`;
  const detailUrl = `/api/product-images/${safeId}/detail.svg`;
  const boxUrl = `/api/product-images/${safeId}/box.svg`;

  if (exclusiveStudioPhoto && exclusiveStudioPhoto.trim()) {
    return [exclusiveStudioPhoto, angleUrl, detailUrl, boxUrl];
  }
  return [frontUrl, angleUrl, detailUrl, boxUrl];
}

export function isValidProductImageUrl(imageUrl: string | undefined): boolean {
  if (!imageUrl || !imageUrl.trim()) return false;
  const trimmed = imageUrl.trim();
  if (
    trimmed.startsWith('/api/product-images/') ||
    trimmed.startsWith('/src/assets/images/') ||
    trimmed.startsWith('/uploads/reviews/')
  ) {
    return !trimmed.includes('..');
  }
  if (trimmed.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed);
      const host = parsed.hostname.toLowerCase();
      if (
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host === '0.0.0.0' ||
        host.startsWith('169.254.') ||
        host.startsWith('10.') ||
        host.startsWith('192.168.')
      ) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function isImageValidForCategory(category: string, imageUrl: string | undefined): boolean {
  if (!imageUrl || !imageUrl.trim()) return false;
  if (imageUrl.startsWith('/api/product-images/')) return true;
  if (imageUrl.startsWith('https://')) return isValidProductImageUrl(imageUrl);
  const allowed = ALLOWED_IMAGES_BY_CATEGORY[category];
  if (!allowed) return imageUrl.startsWith('/src/assets/images/');
  return allowed.includes(imageUrl);
}

export function auditCatalogImageIntegrity(products: Product[]): CatalogQualityReport {
  const brandSet = new Set<string>();
  const skuSet = new Set<string>();
  const primaryImgSet = new Set<string>();
  const categoryBreakdown: Record<string, number> = {};
  let duplicateSkuCount = 0;
  let missingImageCount = 0;
  let crossCategoryImageMismatches = 0;
  let duplicateImageUrlCount = 0;

  for (const p of products) {
    brandSet.add(p.brand);
    categoryBreakdown[p.category] = (categoryBreakdown[p.category] ?? 0) + 1;
    const sku = (p.identifiers?.sku || p.modelNumber || p.id).trim().toUpperCase();
    if (skuSet.has(sku)) {
      duplicateSkuCount += 1;
    } else {
      skuSet.add(sku);
    }

    const img = p.images?.[0];
    if (!img || !img.trim()) {
      missingImageCount += 1;
    } else {
      if (!isImageValidForCategory(p.category, img)) {
        crossCategoryImageMismatches += 1;
      }
      if (primaryImgSet.has(img)) {
        duplicateImageUrlCount += 1;
      } else {
        primaryImgSet.add(img);
      }
    }
  }

  return {
    totalProducts: products.length,
    distinctBrands: brandSet.size,
    duplicateSkuCount,
    missingImageCount,
    crossCategoryImageMismatches,
    duplicateImageUrlCount,
    categoryBreakdown,
    verifiedAt: new Date().toISOString(),
  };
}
