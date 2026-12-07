export interface CategoryThemePalette {
  id: string;
  key: string;
  label: string;
  tagline: string;
  bg: string;
  secondary: string;
  accent: string;
  accentDeep: string; // WCAG AA 4.5:1 compliant button background with white text
  highlight: string;
  card: string;
  border: string;
  ink: string;
  muted: string;
  heroGradient: string;
  softWash: string;
}

export const NEUTRAL_THEME: CategoryThemePalette = {
  id: 'neutral',
  key: 'neutral',
  label: 'All Categories',
  tagline: 'Compare genuine brands and verified offers across every shopping category.',
  bg: '#F8F9FC',
  secondary: '#F2EFFF',
  accent: '#6254E8',
  accentDeep: '#5144D4',
  highlight: '#CFC8F8',
  card: '#FFFFFF',
  border: '#E7E7F0',
  ink: '#24243A',
  muted: '#66687E',
  heroGradient: 'linear-gradient(135deg, #F2EFFF 0%, #EEF4FF 48%, #F8F9FC 100%)',
  softWash: '#F2EFFF',
};

export const COMPARE_NEUTRAL_THEME: CategoryThemePalette = {
  id: 'compare',
  key: 'compare',
  label: 'Comparison Workspace',
  tagline: 'Clean neutral canvas for objective side-by-side product and price evaluation.',
  bg: '#F8F9FC',
  secondary: '#F1F3F9',
  accent: '#6254E8',
  accentDeep: '#5144D4',
  highlight: '#D5DCF0',
  card: '#FFFFFF',
  border: '#E4E6F0',
  ink: '#24243A',
  muted: '#66687E',
  heroGradient: 'linear-gradient(180deg, #F3F5FA 0%, #F8F9FC 100%)',
  softWash: '#F1F3F9',
};

export const CATEGORY_THEMES: Record<string, CategoryThemePalette> = {
  electronics: {
    id: 'electronics',
    key: 'electronics',
    label: 'Electronics',
    tagline: 'Flagship smartphones, ultrabooks, studio audio, cameras, and precision desk tech.',
    bg: '#EEF4FF',
    secondary: '#E1EAFF',
    accent: '#6478F5',
    accentDeep: '#485CE0',
    highlight: '#A9B9FF',
    card: '#FFFFFF',
    border: '#D6E2FF',
    ink: '#1E2540',
    muted: '#5A6485',
    heroGradient: 'linear-gradient(135deg, #E1EAFF 0%, #ECE9FF 55%, #EEF4FF 100%)',
    softWash: '#E6EEFF',
  },
  fashion: {
    id: 'fashion',
    key: 'fashion',
    label: 'Fashion',
    tagline: 'Contemporary wardrobe essentials, athletic footwear, watches, and handcrafted accessories.',
    bg: '#FFF5F0',
    secondary: '#FCE8E2',
    accent: '#C77C87',
    accentDeep: '#9E5460',
    highlight: '#E8B7B5',
    card: '#FFFFFF',
    border: '#F2DDD6',
    ink: '#312328',
    muted: '#745D63',
    heroGradient: 'linear-gradient(135deg, #FCE8E2 0%, #FDF0EA 55%, #FFF5F0 100%)',
    softWash: '#FCECE6',
  },
  beauty: {
    id: 'beauty',
    key: 'beauty',
    label: 'Beauty & Personal Care',
    tagline: 'Dermatologist-trusted skincare, botanical haircare, and refined everyday cosmetics.',
    bg: '#FFF0F5',
    secondary: '#F5E8FF',
    accent: '#C47DA9',
    accentDeep: '#99537F',
    highlight: '#E9B8D3',
    card: '#FFFFFF',
    border: '#F0DAE8',
    ink: '#31212F',
    muted: '#725B6D',
    heroGradient: 'linear-gradient(135deg, #FFE8F1 0%, #F5E8FF 55%, #FFF0F5 100%)',
    softWash: '#FAEAF3',
  },
  home: {
    id: 'home',
    key: 'home',
    label: 'Home & Kitchen',
    tagline: 'Energy-efficient appliances, culinary cookware, architectural lighting, and modern living.',
    bg: '#F6F4EC',
    secondary: '#EAEBDD',
    accent: '#839477',
    accentDeep: '#5A6D4E',
    highlight: '#C6D1B8',
    card: '#FFFFFF',
    border: '#E2E0D2',
    ink: '#282B24',
    muted: '#61665B',
    heroGradient: 'linear-gradient(135deg, #EAEBDD 0%, #F4F1E6 55%, #F6F4EC 100%)',
    softWash: '#EFEFE3',
  },
  grocery: {
    id: 'grocery',
    key: 'grocery',
    label: 'Grocery & Food',
    tagline: 'Everyday pantry staples, cold-pressed oils, dairy, artisanal snacks, and fresh beverages.',
    bg: '#F0F9EE',
    secondary: '#E1F3D9',
    accent: '#6DA66C',
    accentDeep: '#447A44',
    highlight: '#F4D98B',
    card: '#FFFFFF',
    border: '#D7EAD0',
    ink: '#203022',
    muted: '#526A54',
    heroGradient: 'linear-gradient(135deg, #E1F3D9 0%, #F8F6DC 55%, #F0F9EE 100%)',
    softWash: '#E6F5E0',
  },
  baby: {
    id: 'baby',
    key: 'baby',
    label: 'Baby & Kids',
    tagline: 'Gentle hypoallergenic care, soft diapers, ergonomic strollers, and kids essentials.',
    bg: '#FFF4E9',
    secondary: '#E8F5FF',
    accent: '#80AFCB',
    accentDeep: '#4B7F9E',
    highlight: '#F3C8A7',
    card: '#FFFFFF',
    border: '#EEDECB',
    ink: '#262B36',
    muted: '#636B78',
    heroGradient: 'linear-gradient(135deg, #FFEEDB 0%, #E8F5FF 55%, #FFF4E9 100%)',
    softWash: '#F7EFE6',
  },
  toys: {
    id: 'toys',
    key: 'toys',
    label: 'Toys & Games',
    tagline: 'Creative LEGO sets, STEM builders, classic board games, puzzles, and collectible action play.',
    bg: '#FFF9E9',
    secondary: '#EAF5FF',
    accent: '#E8A75B',
    accentDeep: '#B36F24',
    highlight: '#A8C9F0',
    card: '#FFFFFF',
    border: '#EFE3C5',
    ink: '#31291D',
    muted: '#6F6351',
    heroGradient: 'linear-gradient(135deg, #FFF3D4 0%, #EAF5FF 55%, #FFF9E9 100%)',
    softWash: '#FBF2DC',
  },
  sports: {
    id: 'sports',
    key: 'sports',
    label: 'Sports & Fitness',
    tagline: 'Performance training gear, racquets, home gym strength kits, yoga, and GPS wearables.',
    bg: '#EEF8F1',
    secondary: '#DDF0E5',
    accent: '#4D9974',
    accentDeep: '#357958',
    highlight: '#A8D6B9',
    card: '#FFFFFF',
    border: '#D2E8DA',
    ink: '#1C2E25',
    muted: '#4E6B5D',
    heroGradient: 'linear-gradient(135deg, #DDF0E5 0%, #EAF5F0 55%, #EEF8F1 100%)',
    softWash: '#E3F4EA',
  },
  books: {
    id: 'books',
    key: 'books',
    label: 'Books & Stationery',
    tagline: 'Bestselling literature, exam prep, engineering textbooks, notebooks, and fine writing instruments.',
    bg: '#F8F3EA',
    secondary: '#EEE8F8',
    accent: '#8C79AE',
    accentDeep: '#6B5690',
    highlight: '#D9BBA0',
    card: '#FFFFFF',
    border: '#E6DDD0',
    ink: '#292434',
    muted: '#645D72',
    heroGradient: 'linear-gradient(135deg, #EEE8F8 0%, #F7EFE5 55%, #F8F3EA 100%)',
    softWash: '#F2ECF7',
  },
  automotive: {
    id: 'automotive',
    key: 'automotive',
    label: 'Automotive',
    tagline: 'Dash cameras, ISI-certified helmets, tyre inflators, and vehicle care kits.',
    bg: '#EFF3F8',
    secondary: '#E2E9F2',
    accent: '#566C9E',
    accentDeep: '#3E5382',
    highlight: '#AEBDD9',
    card: '#FFFFFF',
    border: '#D7E0EC',
    ink: '#1F2633',
    muted: '#5A6478',
    heroGradient: 'linear-gradient(135deg, #E2E9F2 0%, #EDF2F8 55%, #EFF3F8 100%)',
    softWash: '#E6ECF4',
  },
};

export function resolveCategoryTheme(categoryName?: string | null): CategoryThemePalette {
  if (!categoryName) return NEUTRAL_THEME;
  const normalized = categoryName.trim().toLowerCase();
  if (!normalized || normalized === 'all' || normalized === 'all categories') {
    return NEUTRAL_THEME;
  }
  if (normalized === 'compare') {
    return COMPARE_NEUTRAL_THEME;
  }
  if (normalized.includes('electronic') || normalized.includes('phone') || normalized.includes('laptop') || normalized.includes('computer') || normalized.includes('camera') || normalized.includes('audio')) {
    return CATEGORY_THEMES.electronics;
  }
  if (normalized.includes('fashion') || normalized.includes('cloth') || normalized.includes('shoe') || normalized.includes('footwear') || normalized.includes('apparel') || normalized.includes('bag') || normalized.includes('watch')) {
    return CATEGORY_THEMES.fashion;
  }
  if (normalized.includes('beauty') || normalized.includes('personal') || normalized.includes('skincare') || normalized.includes('cosmetic') || normalized.includes('hair')) {
    return CATEGORY_THEMES.beauty;
  }
  if (normalized.includes('home') || normalized.includes('kitchen') || normalized.includes('furniture') || normalized.includes('appliance')) {
    return CATEGORY_THEMES.home;
  }
  if (normalized.includes('grocery') || normalized.includes('food') || normalized.includes('snack') || normalized.includes('beverage') || normalized.includes('pantry')) {
    return CATEGORY_THEMES.grocery;
  }
  if (normalized.includes('toy') || normalized.includes('game') || normalized.includes('lego') || normalized.includes('puzzle')) {
    return CATEGORY_THEMES.toys;
  }
  if (normalized.includes('baby') || normalized.includes('kid') || normalized.includes('diaper')) {
    return CATEGORY_THEMES.baby;
  }
  if (normalized.includes('sport') || normalized.includes('fitness') || normalized.includes('gym') || normalized.includes('yoga') || normalized.includes('outdoor')) {
    return CATEGORY_THEMES.sports;
  }
  if (normalized.includes('book') || normalized.includes('stationery') || normalized.includes('education') || normalized.includes('pen') || normalized.includes('notebook')) {
    return CATEGORY_THEMES.books;
  }
  if (normalized.includes('auto') || normalized.includes('car') || normalized.includes('bike')) {
    return CATEGORY_THEMES.automotive;
  }
  return NEUTRAL_THEME;
}

export function slugifyBrand(brand: string): string {
  return brand
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
