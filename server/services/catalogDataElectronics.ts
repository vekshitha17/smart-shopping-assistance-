export interface CompactProductEntry {
  brand: string;
  category: string;
  subcategory: string;
  name: string;
  model: string;
  baseInr: number;
  mrpInr: number;
  specs: Record<string, string>;
  variants: string[];
  marketplaces: [string, string, string?];
  rating: number;
  reviews: number;
  trending?: boolean;
  includeInternational?: boolean;
}

// Tuple: [name, subcategory, model, baseInr, mrpInr, specA, specB, variants[]]
type ElecTuple = [string, string, string, number, number, string, string, string[]];

const ELECTRONICS_BY_BRAND: Array<{
  brand: string;
  mps: [string, string, string?];
  rating: number;
  items: ElecTuple[];
}> = [
  {
    brand: 'Apple',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.8,
    items: [
      ['Apple iPhone 16 (128GB, Ultramarine)', 'Smartphones', 'A3287-128', 74900, 79900, '6.1" Super Retina XDR', 'A18 Chip · 48MP Fusion', ['128GB · Ultramarine', '256GB · Black']],
      ['Apple iPhone 16 Plus (256GB, Teal)', 'Smartphones', 'A3290-256', 94900, 99900, '6.7" Super Retina XDR', 'A18 Chip · All-Day Battery', ['256GB · Teal', '512GB · Pink']],
      ['Apple iPhone 15 (128GB, Blue)', 'Smartphones', 'A3090-128', 59900, 69900, '6.1" Dynamic Island OLED', 'A16 Bionic · USB-C', ['128GB · Blue', '256GB · Black']],
      ['Apple MacBook Air 13" M3 (16GB / 256GB)', 'Laptops', 'MRXN3HN/A', 104900, 114900, '13.6" Liquid Retina', 'Apple M3 · 18h Battery', ['16GB/256GB · Midnight', '16GB/512GB · Starlight']],
      ['Apple MacBook Pro 14" M4 (16GB / 512GB)', 'Laptops', 'MW2U3HN/A', 164900, 169900, '14.2" XDR 120Hz', 'Apple M4 · 24h Battery', ['16GB/512GB · Space Black', '24GB/1TB · Silver']],
      ['Apple iPad Air 11" M2 Wi-Fi (128GB)', 'Tablets', 'MUWC3HN/A', 56900, 59900, '11" Liquid Retina', 'Apple M2 · Pencil Pro Ready', ['128GB · Space Grey', '256GB · Blue']],
      ['Apple Watch Series 10 GPS 46mm', 'Smartwatches', 'MWWM3HN/A', 47900, 49900, '46mm Wide-Angle OLED', 'S10 SiP · Sleep Apnea', ['46mm · Jet Black', '42mm · Silver']],
      ['Apple AirPods Pro (2nd Gen, USB-C)', 'Earbuds', 'MTJV3HN/A', 21900, 24900, 'H2 Chip · Adaptive ANC', '30h Case · MagSafe USB-C', ['USB-C · White']],
    ],
  },
  {
    brand: 'Samsung',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.7,
    items: [
      ['Samsung Galaxy S25 5G (256GB, Icyblue)', 'Smartphones', 'SM-S931B', 78999, 80999, '6.2" 120Hz AMOLED 2X', 'Snapdragon 8 Elite', ['12GB/256GB · Icyblue', '12GB/512GB · Navy']],
      ['Samsung Galaxy A55 5G (8GB / 256GB)', 'Smartphones', 'SM-A556E', 35999, 42999, '6.6" 120Hz Super AMOLED', 'Exynos 1480 · IP67', ['8GB/256GB · Awesome Iceblue', '12GB/256GB · Navy']],
      ['Samsung Galaxy M35 5G (6GB / 128GB)', 'Smartphones', 'SM-M356B', 16999, 24499, '6.6" 120Hz sAMOLED', '6000mAh · 50MP OIS', ['6GB/128GB · Moonlight Blue', '8GB/128GB · Daybreak']],
      ['Samsung Galaxy Z Fold6 5G (256GB)', 'Smartphones', 'SM-F956B', 154999, 164999, '7.6" Foldable AMOLED', 'Snapdragon 8 Gen 3 · Galaxy AI', ['12GB/256GB · Silver Shadow', '12GB/512GB · Navy']],
      ['Samsung Galaxy Book4 Pro 14" OLED', 'Laptops', 'NP940XGK', 129990, 145990, '14" 3K 120Hz AMOLED', 'Intel Core Ultra 7 · 16GB', ['16GB/512GB · Moonstone', '16GB/1TB · Grey']],
      ['Samsung Galaxy Tab S9 FE (128GB Wi-Fi)', 'Tablets', 'SM-X510', 33999, 44999, '10.9" 90Hz Display', 'S Pen Included · IP68', ['6GB/128GB · Mint', '8GB/256GB · Lavender']],
      ['Samsung Galaxy Watch7 44mm Bluetooth', 'Smartwatches', 'SM-L310', 29999, 32999, '3nm Exynos W1000', 'Dual-Freq GPS · BioActive', ['44mm · Green', '40mm · Cream']],
      ['Samsung 55" Crystal 4K Vivid Pro Smart TV', 'Televisions', 'UA55DUE77AK', 44990, 64900, '55" 4K UHD HDR10+', 'Crystal Processor 4K · Tizen', ['55-inch', '43-inch']],
    ],
  },
  {
    brand: 'OnePlus',
    mps: ['amazon-in', 'reliance-digital', 'croma'],
    rating: 4.6,
    items: [
      ['OnePlus 13 5G (12GB / 256GB, Midnight Ocean)', 'Smartphones', 'CPH2649', 69999, 72999, '6.82" 2K 120Hz ProXDR', 'Snapdragon 8 Elite · 6000mAh', ['12GB/256GB · Midnight Ocean', '16GB/512GB · Arctic Dawn']],
      ['OnePlus 13R 5G (12GB / 256GB, Nebula Noir)', 'Smartphones', 'CPH2691', 42999, 44999, '6.78" 1.5K 120Hz AMOLED', 'Snapdragon 8 Gen 3 · 6000mAh', ['12GB/256GB · Nebula Noir', '16GB/512GB · Astral Trail']],
      ['OnePlus Nord 4 5G (8GB / 256GB, Mercurial Silver)', 'Smartphones', 'CPH2661', 28999, 32999, 'Metal Unibody · 120Hz', 'Snapdragon 7+ Gen 3 · 100W', ['8GB/256GB · Silver', '12GB/256GB · Oasis Green']],
      ['OnePlus Nord CE 4 Lite 5G (8GB / 128GB)', 'Smartphones', 'CPH2619', 17999, 20999, '6.67" 120Hz AMOLED', '5500mAh · 80W SUPERVOOC', ['8GB/128GB · Super Silver', '8GB/256GB · Mega Blue']],
      ['OnePlus Pad 2 (12GB / 256GB, Nimbus Gray)', 'Tablets', 'OPD2403', 39999, 44999, '12.1" 3K 144Hz Display', 'Snapdragon 8 Gen 3 · 6 Speakers', ['8GB/128GB · Gray', '12GB/256GB · Gray']],
      ['OnePlus Buds Pro 3 Wireless Earbuds', 'Earbuds', 'E512A', 11999, 13999, 'Dual DAC · 50dB ANC', 'Dynaudio EQ · 43h Battery', ['Midnight Opus', 'Lunar Radiance']],
      ['OnePlus Watch 2R Wear OS Smartwatch', 'Smartwatches', 'OPWWE234', 15999, 19999, 'Dual-Engine · 100h Smart', 'Snapdragon W5 · Dual GPS', ['Forest Green', 'Gunmetal Gray']],
    ],
  },
  {
    brand: 'Xiaomi',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.5,
    items: [
      ['Xiaomi 15 5G (12GB / 512GB, Black)', 'Smartphones', '24129PN74I', 64999, 79999, '6.36" 1.5K LTPO AMOLED', 'Leica Summilux · SD 8 Elite', ['12GB/512GB · Black', '12GB/512GB · Green']],
      ['Xiaomi 14 CIVI 5G (8GB / 256GB, Cruise Blue)', 'Smartphones', '24053PY09I', 39999, 54999, 'Quad-Curved 1.5K AMOLED', 'Leica Optics · SD 8s Gen 3', ['8GB/256GB · Cruise Blue', '12GB/512GB · Matcha Green']],
      ['Xiaomi Pad 7 (8GB / 128GB, Graphite Grey)', 'Tablets', '2410CRP4CI', 27999, 34999, '11.2" 3.2K 144Hz Display', 'Snapdragon 7+ Gen 3 · Dolby', ['8GB/128GB · Grey', '12GB/256GB · Sage Green']],
      ['Xiaomi Smart TV X Pro 55" 4K QLED', 'Televisions', 'L55MA-SQIN', 42999, 69999, '55" 4K QLED Dolby Vision', '30W Dolby Audio · Google TV', ['55-inch QLED', '43-inch QLED']],
      ['Xiaomi Power Bank 4i 20000mAh 33W', 'Computer Accessories', 'PB2033ZM', 1899, 3999, '20000mAh · 33W SonicCharge', 'Triple Port USB-C + USB-A', ['Classic Black', 'Olive Green']],
      ['Xiaomi Smart Air Fryer 6.5L', 'Computer Accessories', 'MAF10', 6499, 9999, '360° Convection · 1800W', 'App Control · 220°C', ['6.5L · Matte Black']],
    ],
  },
  {
    brand: 'Redmi',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.4,
    items: [
      ['Redmi Note 14 Pro+ 5G (8GB / 256GB)', 'Smartphones', '24115RA8EI', 29999, 34999, '6.67" 1.5K Curved AMOLED', '50MP Telephoto · IP68 · 6200mAh', ['8GB/256GB · Titan Black', '12GB/512GB · Phantom Purple']],
      ['Redmi Note 14 5G (6GB / 128GB, Mystique White)', 'Smartphones', '24094RAD4I', 17999, 21999, '6.67" 120Hz AMOLED', 'Dimensity 7025 Ultra · 50MP OIS', ['6GB/128GB · White', '8GB/256GB · Titan Black']],
      ['Redmi 13 5G (6GB / 128GB, Hawaiian Blue)', 'Smartphones', '2406ERN9CI', 12499, 17999, '6.79" 120Hz FHD+', 'Snapdragon 4 Gen 2 AE · 108MP', ['6GB/128GB · Blue', '8GB/128GB · Orchid Pink']],
      ['Redmi Pad Pro 5G (8GB / 128GB)', 'Tablets', '24074RPD2I', 23999, 27999, '12.1" 2.5K 120Hz Display', '10000mAh · Quad Speakers', ['8GB/128GB · Graphite', '8GB/256GB · Silver']],
      ['Redmi Watch 5 Active (2" Display, BT Calling)', 'Smartwatches', 'M2351W1', 2499, 4999, '2" HD LCD · 18-Day Battery', '140+ Sports · Clear+ Calling', ['Matte Silver', 'Midnight Black']],
      ['Redmi Buds 5 ANC Wireless Earbuds', 'Earbuds', 'M2316E1', 2499, 4999, '46dB Hybrid ANC', '12.4mm Titanium · 38h Battery', ['Fusion Purple', 'Black']],
    ],
  },
  {
    brand: 'POCO',
    mps: ['flipkart', 'amazon-in'],
    rating: 4.4,
    items: [
      ['POCO F6 5G (12GB / 256GB, Titanium)', 'Smartphones', '24069PC21I', 27999, 33999, '6.67" 1.5K 120Hz AMOLED', 'Snapdragon 8s Gen 3 · 90W', ['8GB/256GB · Black', '12GB/256GB · Titanium']],
      ['POCO X7 Pro 5G (8GB / 256GB, Yellow)', 'Smartphones', '2412DPC0AI', 26999, 31999, '6.67" 1.5K AMOLED · IP68', 'Dimensity 8400 Ultra · 6550mAh', ['8GB/256GB · POCO Yellow', '12GB/256GB · Obsidian']],
      ['POCO M6 Pro 5G (6GB / 128GB, Forest Green)', 'Smartphones', '23076PC4BI', 10999, 16999, '6.79" 90Hz FHD+', 'Snapdragon 4 Gen 2 · 5000mAh', ['6GB/128GB · Forest Green', '8GB/256GB · Power Black']],
      ['POCO C75 5G (4GB / 64GB, Enchanted Green)', 'Smartphones', '24116PCC1I', 7999, 10999, '6.88" 120Hz HD+ Display', 'Snapdragon 4s Gen 2 · 50MP', ['4GB/64GB · Green', '4GB/64GB · Aqua Bliss']],
      ['POCO Pad 5G (8GB / 256GB, Cobalt Blue)', 'Tablets', '2405CPCFBG', 22999, 29999, '12.1" 120Hz 2.5K LCD', 'Snapdragon 7s Gen 2 · 10000mAh', ['8GB/128GB · Pistachio', '8GB/256GB · Cobalt Blue']],
    ],
  },
  {
    brand: 'Vivo',
    mps: ['flipkart', 'amazon-in', 'croma'],
    rating: 4.5,
    items: [
      ['Vivo X200 Pro 5G (16GB / 512GB, Titanium Grey)', 'Smartphones', 'V2413', 94999, 101999, '6.78" LTPO 120Hz AMOLED', 'ZEISS 200MP APO Telephoto', ['16GB/512GB · Titanium Grey']],
      ['Vivo V40 Pro 5G (8GB / 256GB, Ganges Blue)', 'Smartphones', 'V2347', 49999, 54999, '6.78" 120Hz Curved AMOLED', 'ZEISS Triple 50MP · 5500mAh', ['8GB/256GB · Ganges Blue', '12GB/512GB · Titanium']],
      ['Vivo T3 Ultra 5G (8GB / 256GB, Frost Green)', 'Smartphones', 'V2426', 31999, 35999, '6.78" 1.5K 120Hz AMOLED', 'Dimensity 9200+ · 80W Charge', ['8GB/128GB · Lunar Gray', '8GB/256GB · Frost Green']],
      ['Vivo T3 5G (8GB / 128GB, Cosmic Blue)', 'Smartphones', 'V2334', 18499, 22999, '6.67" 120Hz AMOLED', 'Dimensity 7200 · Sony IMX882', ['8GB/128GB · Cosmic Blue', '8GB/256GB · Crystal Flake']],
      ['Vivo Y28s 5G (6GB / 128GB, Vintage Red)', 'Smartphones', 'V2346', 14999, 18999, '6.56" 90Hz Sunlight Display', 'Dimensity 6300 · 5000mAh', ['6GB/128GB · Vintage Red', '8GB/128GB · Twinkling Purple']],
    ],
  },
  {
    brand: 'Oppo',
    mps: ['flipkart', 'amazon-in', 'croma'],
    rating: 4.5,
    items: [
      ['Oppo Find X8 Pro 5G (16GB / 512GB, Space Black)', 'Smartphones', 'CPH2659', 99999, 109999, '6.78" LTPO 120Hz AMOLED', 'Hasselblad Quad 50MP · 5910mAh', ['16GB/512GB · Space Black', '16GB/512GB · Pearl White']],
      ['Oppo Reno13 Pro 5G (12GB / 256GB)', 'Smartphones', 'CPH2697', 49999, 54999, '6.83" 1.5K AMOLED · IP69', 'Dimensity 8350 · 50MP Periscope', ['12GB/256GB · Graphite Grey', '12GB/512GB · Mist Lavender']],
      ['Oppo F27 Pro+ 5G (8GB / 256GB, Dusk Pink)', 'Smartphones', 'CPH2643', 25999, 32999, '6.7" 120Hz 3D Curved AMOLED', 'IP69 Waterproof · 67W Flash', ['8GB/128GB · Midnight Navy', '8GB/256GB · Dusk Pink']],
      ['Oppo K12x 5G (6GB / 128GB, Breeze Blue)', 'Smartphones', 'CPH2667', 12999, 16999, '6.67" 120Hz Display', 'MIL-STD-810H · 45W SUPERVOOC', ['6GB/128GB · Breeze Blue', '8GB/256GB · Midnight Violet']],
      ['Oppo Enco Air3 Pro Wireless Earbuds', 'Earbuds', 'ETE31', 4499, 7999, 'Bamboo Fiber Diaphragm · LDAC', '49dB ANC · 30h Battery', ['Green', 'White']],
    ],
  },
  {
    brand: 'Realme',
    mps: ['flipkart', 'amazon-in'],
    rating: 4.4,
    items: [
      ['Realme GT 7 Pro 5G (12GB / 256GB, Mars Orange)', 'Smartphones', 'RMX5011', 59999, 69999, '6.78" Eco² OLED Plus', 'Snapdragon 8 Elite · 120W', ['12GB/256GB · Mars Orange', '16GB/512GB · Galaxy Grey']],
      ['Realme 14 Pro+ 5G (8GB / 256GB, Pearl White)', 'Smartphones', 'RMX5051', 29999, 34999, '6.83" Quad-Curved 1.5K', '50MP Periscope · 6000mAh', ['8GB/256GB · Pearl White', '12GB/256GB · Suede Grey']],
      ['Realme Narzo 70 Turbo 5G (8GB / 128GB)', 'Smartphones', 'RMX5003', 16999, 20999, '6.67" 120Hz Esports OLED', 'Dimensity 7300 Energy · 45W', ['6GB/128GB · Turbo Yellow', '8GB/128GB · Turbo Purple']],
      ['Realme P1 5G (6GB / 128GB, Peacock Green)', 'Smartphones', 'RMX3870', 14999, 20999, '6.67" 120Hz AMOLED', 'Dimensity 7050 · 45W Charge', ['6GB/128GB · Peacock Green', '8GB/256GB · Phoenix Red']],
      ['Realme Buds Air 6 Pro ANC Earbuds', 'Earbuds', 'RMA2401', 4499, 7999, '50dB ANC · Coaxial Dual Drivers', 'LDAC Hi-Res · 40h Playback', ['Silver Blue', 'Titanium Twilight']],
    ],
  },
  {
    brand: 'Motorola',
    mps: ['flipkart', 'amazon-in', 'reliance-digital'],
    rating: 4.5,
    items: [
      ['Motorola Edge 50 Ultra 5G (12GB / 512GB, Nordic Wood)', 'Smartphones', 'PB270001IN', 49999, 64999, '6.7" 144Hz pOLED · IP68', 'Snapdragon 8s Gen 3 · 125W', ['12GB/512GB · Nordic Wood', '12GB/512GB · Peach Fuzz']],
      ['Motorola Edge 50 Pro 5G (12GB / 256GB, Luxe Lavender)', 'Smartphones', 'PB1K0002IN', 31999, 41999, '6.7" 144Hz Pantone pOLED', 'Snapdragon 7 Gen 3 · 125W', ['8GB/256GB · Black', '12GB/256GB · Luxe Lavender']],
      ['Motorola Edge 50 Fusion 5G (8GB / 128GB)', 'Smartphones', 'PB3T0001IN', 20999, 25999, '6.7" 144Hz Curved pOLED', 'Sony LYT-700C · IP68', ['8GB/128GB · Marshmallow Blue', '12GB/256GB · Hot Pink']],
      ['Motorola G85 5G (8GB / 128GB, Cobalt Blue)', 'Smartphones', 'PB2A0001IN', 16999, 20999, '6.67" 120Hz 3D Curved pOLED', 'Snapdragon 6s Gen 3 · 50MP OIS', ['8GB/128GB · Cobalt Blue', '12GB/256GB · Olive Green']],
      ['Motorola G45 5G (8GB / 128GB, Brilliant Green)', 'Smartphones', 'PB360002IN', 11999, 14999, '6.5" 120Hz Display · Vegan Leather', 'Snapdragon 6s Gen 3 · 50MP', ['4GB/128GB · Blue', '8GB/128GB · Brilliant Green']],
    ],
  },
  {
    brand: 'Google Pixel',
    mps: ['flipkart', 'croma', 'reliance-digital'],
    rating: 4.7,
    items: [
      ['Google Pixel 9 Pro XL 5G (256GB, Hazel)', 'Smartphones', 'GGX8B', 119999, 124999, '6.8" Super Actua 120Hz', 'Tensor G4 · 7 Years Updates', ['16GB/256GB · Hazel', '16GB/512GB · Obsidian']],
      ['Google Pixel 9 5G (256GB, Peony)', 'Smartphones', 'G2YBB', 74999, 79999, '6.3" Actua 120Hz OLED', 'Tensor G4 · 50MP Dual Camera', ['12GB/256GB · Peony', '12GB/256GB · Wintergreen']],
      ['Google Pixel 8a 5G (128GB, Bay)', 'Smartphones', 'G6GPR', 37999, 52999, '6.1" 120Hz Actua OLED', 'Tensor G3 · Magic Editor', ['8GB/128GB · Bay', '8GB/256GB · Obsidian']],
      ['Google Pixel Watch 3 (45mm Wi-Fi)', 'Smartwatches', 'GA05785', 41900, 43900, '45mm Actua 2000-Nit OLED', 'Fitbit Readiness · Wear OS 5', ['45mm · Matte Black', '41mm · Hazel']],
      ['Google Pixel Buds Pro 2 (Hazel)', 'Earbuds', 'GA05762', 20900, 22900, 'Tensor A1 · Silent Seal 2.0', '30h Battery · Spatial Audio', ['Hazel', 'Porcelain']],
    ],
  },
  {
    brand: 'Nothing',
    mps: ['flipkart', 'croma', 'vijay-sales'],
    rating: 4.5,
    items: [
      ['Nothing Phone (2a) Plus 5G (8GB / 256GB, Grey)', 'Smartphones', 'A142P', 24999, 29999, '6.7" 120Hz AMOLED · Glyph', 'Dimensity 7350 Pro · 50MP', ['8GB/256GB · Grey', '12GB/256GB · Black']],
      ['Nothing Phone (2a) 5G (8GB / 128GB, Milk)', 'Smartphones', 'A142', 21999, 25999, '6.7" 120Hz AMOLED · Glyph', 'Dimensity 7200 Pro · 5000mAh', ['8GB/128GB · Milk', '8GB/256GB · Black']],
      ['Nothing CMF Phone 1 5G (6GB / 128GB, Orange)', 'Smartphones', 'A015', 14999, 19999, '6.67" 120Hz Super AMOLED', 'Dimensity 7300 · Modular Back', ['6GB/128GB · Orange', '8GB/128GB · Black']],
      ['Nothing Ear (2024) Hi-Res ANC Earbuds', 'Earbuds', 'B171', 10999, 11999, '11mm Ceramic Driver · LDAC', '45dB Smart ANC · ChatGPT', ['White', 'Black']],
      ['Nothing CMF Watch Pro 2 (1.32" AMOLED)', 'Smartwatches', 'D398', 4999, 5999, 'Interchangeable Bezel · GPS', '11-Day Battery · BT Calling', ['Ash Grey', 'Dark Grey']],
    ],
  },
  {
    brand: 'iQOO',
    mps: ['amazon-in', 'reliance-digital'],
    rating: 4.5,
    items: [
      ['iQOO 13 5G (12GB / 256GB, Legend Edition)', 'Smartphones', 'I2401', 54999, 61999, '6.82" 2K 144Hz LTPO AMOLED', 'Snapdragon 8 Elite · 6000mAh', ['12GB/256GB · Legend', '16GB/512GB · Nardo Grey']],
      ['iQOO Neo 9 Pro 5G (8GB / 256GB, Fiery Red)', 'Smartphones', 'I2304', 33999, 41999, '6.78" 144Hz LTPO AMOLED', 'Snapdragon 8 Gen 2 · 120W', ['8GB/256GB · Fiery Red', '12GB/256GB · Conqueror Black']],
      ['iQOO Z9s Pro 5G (8GB / 256GB, Luxe Marble)', 'Smartphones', 'I2403', 24999, 29999, '6.77" 120Hz Curved AMOLED', 'Snapdragon 7 Gen 3 · 5500mAh', ['8GB/128GB · Flamboyant Orange', '8GB/256GB · Luxe Marble']],
      ['iQOO Z9x 5G (6GB / 128GB, Tornado Green)', 'Smartphones', 'I2219', 13499, 17999, '6.72" 120Hz Display', 'Snapdragon 6 Gen 1 · 6000mAh', ['6GB/128GB · Tornado Green', '8GB/128GB · Storm Grey']],
      ['iQOO Z9 Lite 5G (6GB / 128GB, Aqua Flow)', 'Smartphones', 'I2306', 11499, 15499, '6.56" 90Hz Display · IP64', 'Dimensity 6300 · 50MP Sony AI', ['4GB/128GB · Mocha Brown', '6GB/128GB · Aqua Flow']],
    ],
  },
  {
    brand: 'Nokia',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.2,
    items: [
      ['Nokia G42 5G (6GB / 128GB, So Purple)', 'Smartphones', 'TA-1586', 11999, 16499, '6.56" 90Hz Gorilla Glass', 'Snapdragon 480+ · QuickFix', ['6GB/128GB · So Purple', '8GB/256GB · So Grey']],
      ['Nokia X30 5G (8GB / 256GB, Cloudy Blue)', 'Smartphones', 'TA-1450', 32999, 48999, '6.43" 90Hz PureDisplay AMOLED', '50MP PureView OIS · IP67', ['8GB/256GB · Cloudy Blue']],
      ['Nokia XR21 Rugged 5G (6GB / 128GB)', 'Smartphones', 'TA-1486', 38999, 44999, 'IP69K MIL-STD-810H', 'Drop-Proof · 64MP Dual Cam', ['6GB/128GB · Midnight Black']],
      ['Nokia 3210 4G Classic Edition (Scuba Blue)', 'Smartphones', 'TA-1618', 3999, 4699, '2.4" Display · UPI Scan & Pay', 'YouTube Shorts · USB-C', ['Scuba Blue', 'Y2K Gold']],
      ['Nokia T21 Tablet 10.4" 2K (4GB / 64GB)', 'Tablets', 'TA-1495', 14999, 20999, '10.4" 2K SGS Eye Care', '8200mAh · Active Stylus Ready', ['4GB/64GB · Charcoal Grey']],
    ],
  },
  {
    brand: 'Honor',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.5,
    items: [
      ['Honor 200 Pro 5G (12GB / 512GB, Ocean Cyan)', 'Smartphones', 'ELP-NX9', 49999, 59999, '6.78" Quad-Curved 120Hz', 'Harcourt Portrait · SD 8s Gen 3', ['12GB/512GB · Ocean Cyan', '12GB/512GB · Black']],
      ['Honor 200 5G (8GB / 256GB, Moonlight White)', 'Smartphones', 'ELI-NX9', 27999, 39999, '6.7" 120Hz AMOLED', 'Snapdragon 7 Gen 3 · 100W', ['8GB/256GB · White', '12GB/512GB · Black']],
      ['Honor X9b 5G (8GB / 256GB, Sunrise Orange)', 'Smartphones', 'ALI-NX1', 21999, 30999, 'Ultra-Bounce 360° Display', '5800mAh · 108MP Camera', ['8GB/256GB · Sunrise Orange', '8GB/256GB · Midnight Black']],
      ['Honor Pad 9 12.1" 2.5K (8GB / 256GB)', 'Tablets', 'HEY2-W09', 22999, 34999, '12.1" 120Hz · 8 Speakers', 'Snapdragon 6 Gen 1 · Metal Body', ['8GB/256GB · Space Gray']],
      ['Honor MagicBook X16 2024 (i5-12450H / 16GB)', 'Laptops', 'BRN-F56', 46990, 77999, '16" FHD Anti-Glare IPS', 'Intel i5-12450H · 512GB SSD', ['16GB/512GB · Space Gray']],
    ],
  },
  {
    brand: 'Huawei',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.5,
    items: [
      ['Huawei Watch GT 5 Pro 46mm Titanium', 'Smartwatches', 'VLI-B29', 29999, 34999, 'Aerospace Titanium · Sapphire', '14-Day Battery · ECG · Golf Map', ['46mm · Titanium', '46mm · Black Fluoroelastomer']],
      ['Huawei Watch Fit 3 AMOLED Smartwatch', 'Smartwatches', 'SLO-B09', 12999, 15999, '1.82" Ultra-Slim AMOLED', '10-Day Battery · Built-in GPS', ['Grey Nylon', 'Moon White']],
      ['Huawei FreeBuds Pro 3 ANC Earbuds', 'Earbuds', 'T0018', 15999, 18999, 'Ultra-Hearing Dual Driver', 'LDAC · Pure Voice 2.0', ['Silver Frost', 'Green']],
      ['Huawei MatePad 11.5" PaperMatte Edition', 'Tablets', 'BTK-W09', 26999, 31999, '11.5" 120Hz Anti-Glare', 'Snapdragon 7 Gen 1 · 8GB/256GB', ['8GB/256GB · Space Grey']],
      ['Huawei Band 9 Ultra-Thin Fitness Tracker', 'Smartwatches', 'KIM-B19', 4499, 5999, '1.47" AMOLED · 14-Day', 'TruSleep 4.0 · 5ATM', ['Starry Black', 'Lemon Yellow']],
    ],
  },
  {
    brand: 'HP',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.5,
    items: [
      ['HP Pavilion Plus 14 OLED (Core Ultra 5 / 16GB)', 'Laptops', '14-ew1082TU', 78990, 96990, '14" 2.8K 120Hz OLED', 'Core Ultra 5 125H · 512GB SSD', ['16GB/512GB · Natural Silver']],
      ['HP Spectre x360 14 OLED 2-in-1 (Ultra 7 / 32GB)', 'Laptops', '14-eu0556TU', 159990, 184990, '14" 2.8K Touch OLED', 'Core Ultra 7 · 1TB SSD · Pen', ['32GB/1TB · Nightfall Black']],
      ['HP Victus 15 Gaming (Ryzen 7 / RTX 4050)', 'Laptops', '15-fb2117AX', 76990, 98990, '15.6" 144Hz FHD IPS', 'RTX 4050 6GB · 16GB DDR5', ['16GB/512GB · Mica Silver']],
      ['HP OMEN 16 Gaming (i7-14650HX / RTX 4060)', 'Laptops', '16-wf1096TX', 129990, 159990, '16.1" 165Hz QHD IPS', 'RTX 4060 8GB · 1TB Gen4 SSD', ['16GB/1TB · Shadow Black']],
      ['HP 15s Everyday Thin & Light (i5-1335U / 16GB)', 'Laptops', '15-fd0221TU', 51990, 66990, '15.6" FHD Anti-Glare', '13th Gen i5 · 512GB · MS Office', ['16GB/512GB · Warm Gold']],
      ['HP Smart Tank 589 All-in-One Wi-Fi Printer', 'Computer Accessories', '4A8D9A', 12999, 17828, 'Print/Scan/Copy · Ink Tank', 'Up to 6000 Black / Color Pages', ['Light Basalt']],
    ],
  },
  {
    brand: 'Dell',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.6,
    items: [
      ['Dell XPS 13 9340 (Core Ultra 7 / 16GB / 1TB)', 'Laptops', 'OXS93400001', 159990, 184990, '13.4" FHD+ InfinityEdge', 'Core Ultra 7 · 1.19kg Aluminum', ['16GB/1TB · Platinum', '32GB/1TB · Graphite']],
      ['Dell Inspiron 14 Plus (Core Ultra 7 / 16GB)', 'Laptops', 'OIN74401001', 94990, 114990, '14" 2.2K ComfortView Plus', 'Core Ultra 7 · 1TB SSD', ['16GB/1TB · Ice Blue']],
      ['Dell Inspiron 15 3530 (i5-1335U / 16GB)', 'Laptops', 'OIN35303401', 53490, 68990, '15.6" 120Hz FHD WVA', 'Intel i5-1335U · 512GB NVMe', ['16GB/512GB · Platinum Silver']],
      ['Dell G15 5530 Gaming (i5-13450HX / RTX 3050)', 'Laptops', 'GN55307549', 71990, 94990, '15.6" 120Hz FHD', 'RTX 3050 6GB · 16GB DDR5', ['16GB/1TB · Dark Shadow Gray']],
      ['Dell UltraSharp U2723QE 27" 4K IPS Black Monitor', 'Monitors', 'U2723QE', 54990, 72990, '27" 4K IPS Black · 90W USB-C', '98% DCI-P3 · Built-in KVM', ['27-inch 4K Hub']],
      ['Dell S2722QC 27" 4K UHD USB-C Monitor', 'Monitors', 'S2722QC', 28990, 42990, '27" 4K IPS · 65W USB-C', 'Height Adjustable · Built-in Speakers', ['27-inch 4K']],
    ],
  },
  {
    brand: 'Lenovo',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.6,
    items: [
      ['Lenovo ThinkPad X1 Carbon Gen 12 (Ultra 7)', 'Laptops', '21KC009CIN', 174990, 209990, '14" 2.8K OLED · 1.09kg', 'Carbon Fiber · MIL-STD-810H', ['32GB/1TB · Eclipse Black']],
      ['Lenovo Yoga Slim 7i Aura Edition 15" OLED', 'Laptops', '83HM003CIN', 129990, 149990, '15.3" 2.8K 120Hz PureSight', 'Core Ultra 7 Series 2 · 32GB', ['32GB/1TB · Luna Grey']],
      ['Lenovo IdeaPad Slim 5 (Ryzen 7 8845HS / 16GB)', 'Laptops', '83DB005CIN', 64990, 86990, '14" WUXGA OLED 100% DCI-P3', 'Ryzen 7 · 512GB · Backlit KB', ['16GB/512GB · Cloud Grey']],
      ['Lenovo Legion Slim 5 16" (Ryzen 7 / RTX 4060)', 'Laptops', '83DH003HIN', 124990, 159990, '16" WQXGA 165Hz G-Sync', 'RTX 4060 8GB · 1TB SSD', ['16GB/1TB · Luna Grey']],
      ['Lenovo LOQ 15 Gaming (i5-12450HX / RTX 4050)', 'Laptops', '83GS003UIN', 69990, 95990, '15.6" 144Hz 100% sRGB', 'RTX 4050 6GB · 16GB DDR5', ['16GB/512GB · Luna Grey']],
      ['Lenovo Tab P12 12.7" 3K Tablet + Pen Plus', 'Tablets', 'ZACH0152IN', 24999, 34999, '12.7" 3K Display · Quad JBL', '8GB/256GB · 10200mAh', ['8GB/256GB · Storm Grey']],
    ],
  },
  {
    brand: 'ASUS',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.6,
    items: [
      ['ASUS Zenbook 14 OLED (Core Ultra 7 / 16GB)', 'Laptops', 'UX3405MA', 99990, 124990, '14" 3K 120Hz Lumina OLED', '1.2kg · 75Wh · 1TB SSD', ['16GB/1TB · Ponder Blue', '32GB/1TB · Foggy Silver']],
      ['ASUS Vivobook S 15 OLED (Snapdragon X Elite)', 'Laptops', 'S5507QA', 104990, 129990, '15.6" 3K 120Hz OLED', 'Copilot+ PC · 18h Battery', ['16GB/1TB · Cool Silver']],
      ['ASUS ROG Zephyrus G14 (Ryzen 9 / RTX 4060)', 'Laptops', 'GA403UV', 164990, 194990, '14" 3K 120Hz ROG Nebula OLED', 'CNC Aluminum · 1.5kg', ['16GB/1TB · Eclipse Gray']],
      ['ASUS TUF Gaming A15 (Ryzen 7 / RTX 4050)', 'Laptops', 'FA507NUR', 82990, 108990, '15.6" 144Hz 100% sRGB', '90Wh Battery · MIL-STD-810H', ['16GB/512GB · Mecha Gray']],
      ['ASUS ROG Ally X Handheld Gaming PC (1TB)', 'Gaming Consoles', 'RC72LA', 84990, 89990, '7" 120Hz VRR · 80Wh Battery', 'Ryzen Z1 Extreme · 24GB RAM', ['24GB/1TB · Black']],
      ['ASUS ProArt PA279CRV 27" 4K Creator Monitor', 'Monitors', 'PA279CRV', 44990, 58990, '27" 4K Calman Verified', '99% DCI-P3 · 96W USB-C PD', ['27-inch 4K']],
    ],
  },
  {
    brand: 'Acer',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.4,
    items: [
      ['Acer Swift Go 14 OLED (Core Ultra 5 / 16GB)', 'Laptops', 'SFG14-73', 69990, 94990, '14" 2.8K 90Hz OLED', '1.32kg · 1440p QHD Webcam', ['16GB/512GB · Pure Silver']],
      ['Acer Predator Helios Neo 16 (i7-14700HX / RTX 4060)', 'Laptops', 'PHN16-72', 129990, 169990, '16" WQXGA 165Hz IPS', 'RTX 4060 8GB · Liquid Metal', ['16GB/1TB · Abyssal Black']],
      ['Acer Nitro V 15 Gaming (i5-13420H / RTX 4050)', 'Laptops', 'ANV15-51', 72990, 94990, '15.6" 144Hz FHD IPS', 'RTX 4050 6GB · 16GB DDR5', ['16GB/512GB · Obsidian Black']],
      ['Acer Aspire Lite 15 (Ryzen 5 5625U / 16GB)', 'Laptops', 'AL15-41', 35990, 54990, '15.6" FHD Metal Body', '16GB RAM · 512GB NVMe SSD', ['16GB/512GB · Steel Gray']],
      ['Acer Nitro XV272U V3 27" QHD 180Hz Monitor', 'Monitors', 'XV272UV3', 17499, 28999, '27" 2560x1440 180Hz IPS', '0.5ms · HDR400 · ErgoStand', ['27-inch QHD']],
    ],
  },
  {
    brand: 'MSI',
    mps: ['flipkart', 'amazon-in'],
    rating: 4.5,
    items: [
      ['MSI Katana 15 Gaming (i7-13620H / RTX 4060)', 'Laptops', 'B13VFK', 99990, 134990, '15.6" 144Hz FHD IPS', 'RTX 4060 8GB · Cooler Boost 5', ['16GB/1TB · Black']],
      ['MSI Cyborg 15 Translucent (i5-12450H / RTX 4050)', 'Laptops', 'A12VE', 69990, 99990, '15.6" 144Hz · 1.98kg', 'Translucent Chassis · RTX 4050', ['16GB/512GB · Translucent Black']],
      ['MSI Prestige 14 AI Evo (Core Ultra 7 / 16GB)', 'Laptops', 'C1MG', 94990, 124990, '14" FHD+ 100% sRGB', '90Wh Battery · Wi-Fi 7', ['16GB/1TB · Stellar Gray']],
      ['MSI Modern 14 Thin & Light (Ryzen 5 / 16GB)', 'Laptops', 'C7M', 38990, 56990, '14" FHD IPS · 1.4kg', '16GB RAM · 512GB NVMe', ['16GB/512GB · Classic Black']],
      ['MSI MAG 274QRF QD E2 27" 180Hz Quantum Dot', 'Monitors', 'MAG274QRF', 26990, 38990, '27" WQHD Rapid IPS 180Hz', 'Quantum Dot · 65W USB-C', ['27-inch WQHD']],
    ],
  },
  {
    brand: 'Sony',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.8,
    items: [
      ['Sony WH-1000XM5 Wireless ANC Headphones', 'Headphones', 'WH1000XM5', 26990, 34990, '8-Mic Auto NC Optimizer', '30h Battery · LDAC Multipoint', ['Midnight Blue', 'Black', 'Silver']],
      ['Sony WF-1000XM5 Noise Cancelling Earbuds', 'Earbuds', 'WF1000XM5', 21990, 29990, 'Dynamic Driver X · V2 Chip', '24h Battery · Bone Conduction', ['Black', 'Smoky Pink']],
      ['Sony ULT WEAR Extra Bass ANC Headphones', 'Headphones', 'WH-ULT900N', 15990, 24990, 'ULT Power Sound Button', '30h ANC · Multipoint', ['Off White', 'Forest Gray']],
      ['Sony PlayStation 5 Slim Disc Edition (1TB)', 'Gaming Consoles', 'CFI-2008A', 54990, 54990, '4K 120Hz Ray Tracing', '1TB Custom SSD · DualSense', ['Disc Edition · 1TB', 'Digital Edition · 1TB']],
      ['Sony Bravia 2 55" 4K Ultra HD Google TV', 'Televisions', 'K-55S25B', 57990, 99900, '55" 4K X1 Processor', 'Dolby Audio · PS5 Auto HDR', ['55-inch', '65-inch']],
      ['Sony Alpha ZV-E10 II Mirrorless Vlog Camera', 'Cameras', 'ILCZVE10M2K', 94990, 106990, '26MP APS-C · 4K 60p 10-bit', '16-50mm OSS II Lens Kit', ['Black Kit', 'White Kit']],
      ['Sony SRS-XG300 Portable Party Speaker', 'Speakers', 'SRS-XG300', 18990, 35990, 'X-Balanced Mega Bass', 'IP67 · 25h Battery · Handle', ['Light Gray', 'Black']],
    ],
  },
  {
    brand: 'JBL',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.6,
    items: [
      ['JBL Charge 5 Portable Waterproof Speaker', 'Speakers', 'JBLCHARGE5', 12999, 18999, '40W RMS · Built-in Powerbank', 'IP67 · 20h Playtime', ['Squad', 'Black', 'Teal']],
      ['JBL Flip 6 Portable Bluetooth Speaker', 'Speakers', 'JBLFLIP6', 8999, 13999, '30W 2-Way Speaker System', 'IP67 · 12h Playtime', ['Blue', 'Black', 'Red']],
      ['JBL Tour One M2 Adaptive ANC Headphones', 'Headphones', 'JBLTOURONEM2', 18999, 34999, 'True Adaptive ANC · 50h', 'Spatial Sound · Smart Talk', ['Black', 'Champagne']],
      ['JBL Live Beam 3 Smart Charging Case Earbuds', 'Earbuds', 'JBLLIVEBEAM3', 13999, 24999, 'Touchscreen Smart Case', '48h Total · LDAC Hi-Res', ['Black', 'Silver']],
      ['JBL Cinema SB580 440W Dolby Atmos Soundbar', 'Speakers', 'JBLSB580', 19999, 34999, '3.1 Channel · Wireless Sub', '440W · HDMI eARC · Atmos', ['Black · 440W']],
    ],
  },
  {
    brand: 'boAt',
    mps: ['amazon-in', 'flipkart', 'reliance-digital'],
    rating: 4.3,
    items: [
      ['boAt Nirvana Ion ANC Wireless Earbuds', 'Earbuds', 'NIRVANA-ION-ANC', 2299, 9990, '120h Total Playback · 32dB ANC', 'Crystal Bionic Sound · ENx', ['Crystal Black', 'Quartz White']],
      ['boAt Rockerz 551 ANC Over-Ear Headphones', 'Headphones', 'ROCKERZ-551ANC', 2499, 7990, '35dB Hybrid ANC · 100h', '40mm Drivers · ASAP Charge', ['Stellar Black', 'Sage Green']],
      ['boAt Airdopes 141 ANC TWS Earbuds', 'Earbuds', 'AIRDOPES-141ANC', 1399, 5990, '32dB ANC · 42h Playback', '10mm Drivers · 50ms Beast Mode', ['Gunmetal Black', 'Green']],
      ['boAt Stone 1500 Pro 50W Portable Speaker', 'Speakers', 'STONE-1500PRO', 3999, 11990, '50W RMS Signature Sound', 'IPX5 · 10h Battery · RGB', ['Black']],
      ['boAt Lunar Pro LTE / AMOLED Smartwatch', 'Smartwatches', 'LUNAR-PRO-AMOLED', 3299, 9999, '1.39" AMOLED · Built-in GPS', 'BT Calling · 100+ Sports', ['Active Black', 'Brown Leather']],
    ],
  },
  {
    brand: 'Noise',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.3,
    items: [
      ['Noise ColorFit Pro 5 Max AMOLED Smartwatch', 'Smartwatches', 'WRB-SW-CFPRO5M', 4499, 9999, '1.96" AMOLED · VO2 Max', 'BT Calling · 7-Day Battery', ['Jet Black', 'Space Blue']],
      ['Noise Halo Plus Elite Edition Smartwatch', 'Smartwatches', 'WRB-SW-HALOPEL', 3999, 8999, '1.46" AMOLED · Metal Strap', 'Always-On · BT Calling', ['Elite Black', 'Elite Silver']],
      ['Noise Buds X Prime TWS Earbuds (120h)', 'Earbuds', 'AUD-HDPHN-BXP', 1399, 4499, '120h Playtime · Quad Mic ENC', '11mm Driver · IPX5', ['Silver Grey', 'Sheen Green']],
      ['Noise Airwave Max 4 Wireless Headphones', 'Headphones', 'AUD-HDPHN-AWM4', 2499, 5999, '70h Playback · 40mm Driver', 'Dual Pairing · Low Latency', ['Calm Beige', 'Carbon Black']],
      ['Noise Master Buds (Sound by Bose)', 'Earbuds', 'AUD-MSTRBUDS', 7999, 9999, 'Sound by Bose · 49dB ANC', 'LHDC 5.0 · 44h Battery', ['Onyx', 'Titanium']],
    ],
  },
  {
    brand: 'Logitech',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.7,
    items: [
      ['Logitech MX Master 3S Wireless Performance Mouse', 'Computer Accessories', '910-006561', 8995, 10995, '8000 DPI Track-on-Glass', 'Quiet Clicks · MagSpeed Wheel', ['Graphite', 'Pale Gray']],
      ['Logitech MX Keys S Wireless Illuminated Keyboard', 'Computer Accessories', '920-011592', 10995, 12995, 'Smart Backlighting · 3 Devices', 'USB-C · Low-Profile Tactile', ['Graphite', 'Pale Gray']],
      ['Logitech G Pro X Superlight 2 Gaming Mouse', 'Computer Accessories', '910-006632', 13995, 16995, '60g Ultra-Light · HERO 2', '32K DPI · Lightforce Switches', ['Black', 'White', 'Magenta']],
      ['Logitech Brio 500 Full HD 1080p Webcam', 'Computer Accessories', '960-001422', 9995, 14995, '1080p Auto Light · RightSight', 'Privacy Shutter · Show Mode', ['Graphite', 'Off-White']],
      ['Logitech Pebble Keys 2 K380s Compact Keyboard', 'Computer Accessories', '920-011857', 3195, 4195, 'Slim Multi-Device Bluetooth', '36-Month Battery · Quiet Keys', ['Tonal Graphite', 'Tonal Rose']],
    ],
  },
  {
    brand: 'Canon',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.7,
    items: [
      ['Canon EOS R50 Mirrorless Camera (18-45mm Kit)', 'Cameras', '5811C012', 64990, 75995, '24.2MP APS-C · 4K 30p', 'Dual Pixel CMOS AF II', ['Black · 18-45mm', 'White · 18-45mm']],
      ['Canon EOS R10 Mirrorless Camera (18-150mm Kit)', 'Cameras', '5331C018', 99990, 115995, '24.2MP · 15fps Mechanical', 'DIGIC X · 4K 60p Video', ['18-150mm Kit']],
      ['Canon EOS R8 Full-Frame Mirrorless Body', 'Cameras', '5803C002', 132990, 145995, '24.2MP Full-Frame CMOS', '4K 60p Uncropped · 461g', ['Body Only', '24-50mm Kit']],
      ['Canon PowerShot V10 Pocket Vlog Camera', 'Cameras', '5947C002', 36990, 39995, '1-inch Sensor · Built-in Stand', '4K 30p · Stereo Mic', ['Black', 'Silver']],
      ['Canon PIXMA G3770 All-in-One Wi-Fi MegaTank', 'Computer Accessories', '5805C012', 14999, 19995, 'Wi-Fi Print/Scan/Copy', 'LCD Screen · High Yield Ink', ['Black', 'Red']],
    ],
  },
  {
    brand: 'Nikon',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.7,
    items: [
      ['Nikon Z50 II Mirrorless Camera (16-50mm Kit)', 'Cameras', 'VOA150K001', 84990, 91995, '20.9MP APS-C · EXPEED 7', '9-Subject AF · 4K 60p', ['16-50mm VR Kit']],
      ['Nikon Zf Full-Frame Heritage Mirrorless Body', 'Cameras', 'VOA120AE', 169990, 176995, '24.5MP FX · 8-Stop IBIS', 'Brass Dials · EXPEED 7', ['Black Body', '40mm f/2 SE Kit']],
      ['Nikon Z30 Mirrorless Creator Kit (16-50mm)', 'Cameras', 'VOA110K001', 62990, 73495, '20.9MP DX · Flip Screen', '125 Min Continuous 4K', ['16-50mm Kit']],
      ['Nikon Z6 III Full-Frame Mirrorless Body', 'Cameras', 'VOA140AE', 239990, 247990, '24.5MP Partially Stacked', '6K 60p N-RAW · 120fps', ['Body Only']],
      ['Nikon NIKKOR Z 40mm f/2 Prime Lens', 'Cameras', 'JMA105DA', 21990, 25995, 'Compact FX Prime · f/2', 'Stepping Motor AF · 170g', ['Z-Mount']],
    ],
  },
  {
    brand: 'LG',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.7,
    items: [
      ['LG C4 55" 4K OLED evo Smart TV (144Hz)', 'Televisions', 'OLED55C46LA', 134990, 209990, '55" Self-Lit OLED evo', 'α9 AI Gen7 · Dolby Vision', ['55-inch', '65-inch']],
      ['LG UltraGear 27" QHD 180Hz Nano IPS Monitor', 'Monitors', '27GS85Q-B', 28990, 42000, '27" 2560x1440 · 1ms GtG', 'NVIDIA G-Sync · FreeSync', ['27-inch QHD']],
      ['LG Gram 16 Ultra-Light Laptop (Ultra 7 / 16GB)', 'Laptops', '16Z90S-G', 134990, 169000, '16" WQXGA IPS · 1.19kg', '77Wh · MIL-STD-810H', ['16GB/1TB · Obsidian Black']],
      ['LG S75Q 3.1.2ch 380W Meridian Dolby Atmos Soundbar', 'Speakers', 'S75Q', 29990, 54990, '380W · Up-Firing Channels', 'Meridian Audio · HDMI eARC', ['Black · 380W']],
      ['LG UltraWide 34" QHD Curved Monitor (USB-C)', 'Monitors', '34WQ75C-B', 42990, 62000, '34" 3440x1440 Curved IPS', '90W USB-C · RJ45 LAN · KVM', ['34-inch Curved']],
    ],
  },
  {
    brand: 'Philips',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.5,
    items: [
      ['Philips TAB8947 3.1.2ch 660W Dolby Atmos Soundbar', 'Speakers', 'TAB8947/94', 24990, 45990, '660W Max · Wireless Sub', 'Dolby Atmos · AirPlay 2', ['Black · 660W']],
      ['Philips TAH8506 Over-Ear ANC Wireless Headphones', 'Headphones', 'TAH8506BK', 8999, 14999, 'Noise Cancelling Pro · 60h', '40mm Neodymium · Multipoint', ['Black']],
      ['Philips Fidelio X2HR Wired Open-Back Headphones', 'Headphones', 'X2HR/00', 13999, 24999, '50mm High-Res Open-Back', 'Velour Memory Foam Pads', ['Black']],
      ['Philips 27" 4K UHD IPS USB-C Monitor', 'Monitors', '27E1N5900E', 24999, 36990, '27" 4K IPS · 65W USB-C', 'LowBlue Mode · Built-in Hub', ['27-inch 4K']],
    ],
  },
  {
    brand: 'Anker',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.7,
    items: [
      ['Anker Prime 20000mAh 200W Power Bank (Smart Display)', 'Computer Accessories', 'A1336', 11999, 15999, '200W Total · Dual 100W USB-C', 'OLED Smart Power Display', ['20000mAh · Black']],
      ['Anker 735 Nano II 65W 3-Port GaN Charger', 'Computer Accessories', 'A2667', 3499, 5999, 'GaN II · 2x USB-C + 1x USB-A', 'Laptop + Phone Fast Charge', ['65W · Black']],
      ['Anker Soundcore Space Q45 Adaptive ANC Headphones', 'Headphones', 'A3040', 9999, 16999, '98% Noise Reduction · LDAC', '50h ANC Playtime · Multipoint', ['Black', 'Navy Blue']],
      ['Anker Soundcore Motion 300 Hi-Res Wireless Speaker', 'Speakers', 'A3135', 6999, 11999, '30W Stereo · SmartTune EQ', 'IPX7 · LDAC · 13h Battery', ['Mirage Black', 'Frost Blue']],
      ['Anker 555 8-in-1 USB-C 10Gbps Multiport Hub', 'Computer Accessories', 'A8383', 5499, 8999, '4K 60Hz HDMI · 100W PD', '1Gbps Ethernet · SD/TF', ['Space Grey']],
    ],
  },
  {
    brand: 'Portronics',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.3,
    items: [
      ['Portronics Hydra 10 Wireless Mechanical Keyboard', 'Computer Accessories', 'POR-1767', 2399, 5999, '68-Key RGB · BT 5.0 + 2.4G', 'Red Linear Switches', ['Black · Red Switch', 'White · Brown Switch']],
      ['Portronics Adapto 65G 65W GaN 3-Port Charger', 'Computer Accessories', 'POR-2041', 1699, 3999, '65W PD + PPS · Dual USB-C', 'BIS Certified · Foldable', ['Black', 'White']],
      ['Portronics Luxcell B 20K 20000mAh 22.5W Power Bank', 'Computer Accessories', 'POR-2109', 1399, 3499, '20000mAh · LED Percentage', 'Type-C PD + Mach USB-A', ['Black', 'Blue']],
      ['Portronics Toad Ergo Vertical Wireless Mouse', 'Computer Accessories', 'POR-1988', 799, 1999, 'Ergonomic 57° Vertical Grip', '2.4GHz + BT · Adjustable DPI', ['Black']],
      ['Portronics SoundDrum P 20W Portable Speaker', 'Speakers', 'POR-1575', 1799, 3999, '20W Bass · Type-C Charge', '6–7h Playtime · TWS Pair', ['Black', 'Blue']],
    ],
  },
  {
    brand: 'Sennheiser',
    mps: ['amazon-in', 'croma', 'tata-cliq'],
    rating: 4.7,
    items: [
      ['Sennheiser Momentum 4 Wireless ANC Headphones', 'Headphones', 'M4AEBT', 26990, 34990, '60-Hour Battery · 42mm Driver', 'Adaptive ANC · aptX Adaptive', ['Black', 'White', 'Copper']],
      ['Sennheiser Accentum Plus Wireless Headphones', 'Headphones', 'ACAEBT-PLUS', 14990, 19990, '50h Battery · Touch Control', 'Hybrid ANC · Sound Personalization', ['Black', 'White']],
      ['Sennheiser Momentum True Wireless 4 Earbuds', 'Earbuds', 'MTW4', 24990, 29990, 'Lossless aptX · Auracast', '30h Battery · Adaptive ANC', ['Black Graphite', 'White Silver']],
      ['Sennheiser HD 560S Open-Back Reference Headphones', 'Headphones', 'HD560S', 14990, 18990, '120Ω Audiophile Neutral', 'Angled E.A.R. Transducers', ['Matte Black']],
    ],
  },
  {
    brand: 'Bose',
    mps: ['amazon-in', 'croma', 'tata-cliq'],
    rating: 4.8,
    items: [
      ['Bose QuietComfort Ultra ANC Headphones', 'Headphones', '880066-0100', 32900, 35900, 'CustomTune Spatial Audio', 'World-Class ANC · 24h', ['Black', 'White Smoke', 'Sandstone']],
      ['Bose QuietComfort Ultra Earbuds (2nd Gen)', 'Earbuds', '882826-0010', 24900, 25900, 'Immersive Audio · CustomTune', 'IPX4 · 24h Total Battery', ['Black', 'Lunar Blue']],
      ['Bose SoundLink Flex (2nd Gen) Portable Speaker', 'Speakers', '887612-0100', 14900, 16900, 'PositionIQ · IP67 Floats', '12h Battery · Stereo Pair', ['Black', 'Blue Dusk', 'Alpine Sage']],
      ['Bose Smart Soundbar 600 with Dolby Atmos', 'Speakers', '873973-5100', 48900, 55900, 'Compact 5-Transducer Atmos', 'TrueSpace · AirPlay 2 · Alexa', ['Black']],
    ],
  },
  {
    brand: 'Marshall',
    mps: ['amazon-in', 'croma', 'tata-cliq'],
    rating: 4.7,
    items: [
      ['Marshall Emberton III Portable Bluetooth Speaker', 'Speakers', '1006233', 17999, 19999, '32+ Hours · True Stereophonic', 'IP67 Dust/Water · Built-in Mic', ['Black & Brass', 'Cream']],
      ['Marshall Acton III Home Bluetooth Speaker', 'Speakers', '1006001', 27999, 31999, '60W Class D · Wider Soundstage', 'Analog Brass Knobs · BT 5.2', ['Black', 'Cream', 'Brown']],
      ['Marshall Major V On-Ear Wireless Headphones', 'Headphones', '1006832', 14999, 14999, '100+ Hours Wireless Playtime', 'M-Button · Wireless Charging', ['Black', 'Cream']],
      ['Marshall Motif II A.N.C. True Wireless Earbuds', 'Earbuds', '1006224', 18999, 19999, '30h ANC · Iconic Textured Case', 'LE Audio Ready · IPX5', ['Black']],
    ],
  },
  {
    brand: 'Fujifilm',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.8,
    items: [
      ['Fujifilm X-T50 Mirrorless Camera (15-45mm Kit)', 'Cameras', '16821807', 144990, 154999, '40.2MP X-Trans 5 HR · IBIS', 'Dedicated Film Simulation Dial', ['Charcoal Silver', 'Black']],
      ['Fujifilm X-M5 Compact Vlog Camera (15-45mm)', 'Cameras', '16842102', 84990, 89999, '26.1MP · 6.2K Open Gate', '355g · 20 Film Simulations', ['Silver', 'Black']],
      ['Fujifilm Instax Mini 12 Instant Film Camera', 'Cameras', '16806119', 7499, 9499, 'Auto Exposure · Close-Up Mode', 'Credit-Card Sized Prints', ['Lilac Purple', 'Mint Green', 'Blossom Pink']],
      ['Fujifilm Instax Mini Evo Hybrid Instant Camera', 'Cameras', '16745183', 19999, 22999, '100 Lens/Film Effect Combos', 'Smartphone Print via App', ['Black', 'Brown']],
    ],
  },
  {
    brand: 'BenQ',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.6,
    items: [
      ['BenQ GW2790QT 27" QHD Eye-Care Coding Monitor', 'Monitors', 'GW2790QT', 22990, 29990, '27" QHD IPS · 65W USB-C', 'Coding Mode · Daisy Chain', ['27-inch White']],
      ['BenQ PD2706U 27" 4K UHD Designer Monitor', 'Monitors', 'PD2706U', 44990, 56990, '95% P3 · Pantone Validated', '90W USB-C · Hotkey Puck G2', ['27-inch 4K']],
      ['BenQ MOBIUZ EX2710Q 27" 165Hz Gaming Monitor', 'Monitors', 'EX2710Q', 24990, 34990, '27" QHD 165Hz 1ms IPS', '2.1ch treVolo Subwoofer', ['27-inch Gaming']],
      ['BenQ ScreenBar Halo Monitor Light Bar', 'Computer Accessories', 'CR20-C', 14990, 17990, 'Zero Screen Glare · Backlight', 'Wireless Rotary Dimmer', ['Gray']],
    ],
  },
  {
    brand: 'SanDisk',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.7,
    items: [
      ['SanDisk Extreme Portable SSD 1TB (1050MB/s)', 'Computer Accessories', 'SDSSDE61-1T00', 8999, 17500, '1050MB/s NVMe · IP65', '256-bit AES Encryption · USB-C', ['1TB · Black', '2TB · Monterey']],
      ['SanDisk Extreme Pro Portable SSD 2TB (2000MB/s)', 'Computer Accessories', 'SDSSDE81-2T00', 18999, 32999, '2000MB/s USB 3.2 Gen 2x2', 'Forged Aluminum Chassis', ['2TB · Black', '4TB · Black']],
      ['SanDisk Ultra Dual Drive Luxe 256GB USB-C', 'Computer Accessories', 'SDDDC4-256G', 1799, 3400, 'All-Metal Swivel · 400MB/s', 'USB-C + USB-A 3.2', ['256GB · Silver', '512GB · Silver']],
      ['SanDisk Extreme Pro 128GB V30 UHS-I SD Card', 'Computer Accessories', 'SDSDXXD-128G', 2299, 4200, '200MB/s Read · 90MB/s Write', '4K UHD Video Rated', ['128GB', '256GB']],
    ],
  },
  {
    brand: 'WD',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.6,
    items: [
      ['WD My Passport 2TB Portable External Hard Drive', 'Computer Accessories', 'WDBYVG0020BBK', 6799, 9800, '2TB USB 3.2 · Auto Backup', '256-bit AES Password Lock', ['2TB · Black', '4TB · Blue']],
      ['WD_BLACK SN850X 1TB NVMe PCIe Gen4 SSD', 'Computer Accessories', 'WDS100T2X0E', 8499, 15999, '7300MB/s Read · PS5 Ready', 'Game Mode 2.0 · M.2 2280', ['1TB', '2TB']],
      ['WD_BLACK P10 5TB External Game Drive', 'Computer Accessories', 'WDBA3A0050BBK', 13499, 18500, '5TB Metal Top · PS5/Xbox/PC', 'Compact High-Capacity', ['5TB · Black']],
      ['WD Blue SN580 1TB NVMe Gen4 Internal SSD', 'Computer Accessories', 'WDS100T3B0E', 5799, 10500, '4150MB/s Read · nCache 4.0', '5-Year Warranty · M.2 2280', ['1TB', '2TB']],
    ],
  },
  {
    brand: 'Keychron',
    mps: ['amazon-in', 'tata-cliq'],
    rating: 4.8,
    items: [
      ['Keychron K2 Pro QMK/VIA Wireless Mechanical Keyboard', 'Computer Accessories', 'K2P-H3', 9999, 12499, '75% Hot-Swappable · PBT', 'Mac/Win · Gateron G Pro', ['Brown Switch', 'Red Switch']],
      ['Keychron Q1 Pro Full-Aluminum Wireless Keyboard', 'Computer Accessories', 'Q1P-M3', 18999, 21999, 'CNC 6063 Aluminum · Gasket', 'QMK/VIA · Double-Shot PBT', ['Carbon Black', 'Shell White']],
      ['Keychron K3 Max Ultra-Slim Low-Profile Mechanical', 'Computer Accessories', 'K3M-B3', 10499, 12999, '2.4GHz + BT 5.1 · 75%', 'Low-Profile Gateron · 1000Hz', ['Brown Switch', 'Red Switch']],
      ['Keychron M3 Mini Wireless Optical Mouse', 'Computer Accessories', 'M3M-A1', 4999, 6499, 'PAW3395 26K DPI · 55g', '2.4GHz + BT 5.1 · Type-C', ['Black', 'White']],
    ],
  },
  {
    brand: 'TP-Link',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.5,
    items: [
      ['TP-Link Archer AX55 AX3000 Dual-Band Wi-Fi 6 Router', 'Computer Accessories', 'ARCHER-AX55', 5299, 8999, '3000 Mbps · OFDMA + MU-MIMO', '4 High-Gain Antennas · VPN', ['AX3000 · Black']],
      ['TP-Link Deco X50 AX3000 Whole Home Mesh (2-Pack)', 'Computer Accessories', 'DECO-X50-2P', 12999, 19999, 'Covers 4500 sq.ft · AI Mesh', '3x Gigabit Ports · HomeShield', ['2-Pack', '3-Pack']],
      ['TP-Link Tapo C210 3MP 360° Pan/Tilt Security Camera', 'Cameras', 'TAPO-C210', 2299, 3999, '2K 3MP · Night Vision 30ft', 'Motion Tracking · Local SD', ['Single Pack', '2-Pack']],
      ['TP-Link Archer TX20U Plus AX1800 USB Wi-Fi 6 Adapter', 'Computer Accessories', 'TX20U-PLUS', 2499, 4499, 'Dual-Band AX1800 · USB 3.0', 'High-Gain Dual Antennas', ['Black']],
    ],
  },
  {
    brand: 'Dyson Audio',
    mps: ['croma', 'tata-cliq'],
    rating: 4.6,
    items: [
      ['Dyson OnTrac Active Noise Cancelling Headphones', 'Headphones', 'WP02-CNC', 44900, 44900, '40dB ANC · 55-Hour Battery', 'Customizable Outer Caps', ['CNC Aluminium', 'CNC Copper']],
      ['Dyson Zone Absolute+ ANC Headphones', 'Headphones', 'WP01-PB', 54900, 64900, '8-Mic ANC · Ultra-Low Distortion', '50h Audio Playtime', ['Prussian Blue']],
    ],
  },
  {
    brand: 'Razer',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.6,
    items: [
      ['Razer DeathAdder V3 Pro Wireless Esports Mouse', 'Computer Accessories', 'RZ01-04630100', 11499, 15999, '63g · Focus Pro 30K Optical', '90h Battery · Gen-3 Optical', ['Black', 'White']],
      ['Razer BlackWidow V4 Mechanical Gaming Keyboard', 'Computer Accessories', 'RZ03-04690200', 14999, 19999, '6 Macro Keys · Chroma RGB', 'Magnetic Plush Wrist Rest', ['Green Clicky', 'Yellow Linear']],
      ['Razer BlackShark V2 HyperSpeed Wireless Headset', 'Headphones', 'RZ04-04960100', 10999, 14999, '280g · TriForce Titanium 50mm', '70h Battery · Super Wideband Mic', ['Black']],
      ['Razer Seiren V3 Mini USB Condenser Microphone', 'Computer Accessories', 'RZ19-05050100', 4999, 6999, 'Supercardioid · Tap-to-Mute', 'Built-in Shock Absorber', ['Black', 'Quartz Pink']],
    ],
  },
  {
    brand: 'Seagate',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.6,
    items: [
      ['Seagate One Touch 2TB External HDD with Password', 'Computer Accessories', 'STKZ2000400', 6799, 9500, '2TB Brushed Metal · USB 3.0', '3-Year Rescue Data Recovery', ['2TB · Space Grey', '4TB · Black']],
      ['Seagate Expansion 4TB Portable Hard Drive', 'Computer Accessories', 'STKM4000400', 9899, 13999, '4TB Plug & Play · Win/Mac', 'Rescue Data Recovery Included', ['4TB · Black', '2TB · Black']],
      ['Seagate FireCuda 530R 1TB PCIe Gen4 NVMe SSD', 'Computer Accessories', 'ZP1000GM3A063', 8999, 14999, '7400MB/s · High Endurance', 'PS5 & Gaming PC Ready', ['1TB', '2TB']],
      ['Seagate Ultra Touch 1TB Portable SSD', 'Computer Accessories', 'STJW1000400', 8499, 13499, '1030MB/s · Woven Fabric', 'Android/Mac/Win USB-C', ['1TB · Cloud White']],
    ],
  },
  {
    brand: 'GoPro',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.7,
    items: [
      ['GoPro HERO13 Black 5.3K Action Camera', 'Cameras', 'CHDHX-131', 42990, 44990, '5.3K60 · HyperSmooth 6.0', 'HB-Series Lens Mod Auto-Detect', ['Camera Only', 'Creator Edition']],
      ['GoPro HERO12 Black Waterproof Action Camera', 'Cameras', 'CHDHX-121', 31990, 45000, '5.3K HDR Video · 27MP', 'Waterproof 33ft · Enduro Battery', ['Black']],
      ['GoPro HERO Compact 4K Action Camera', 'Cameras', 'CHDHF-131', 21990, 23990, '86g Tiny Waterproof Body', '4K30 · Integrated Mounting', ['Black']],
    ],
  },
  {
    brand: 'Nothing CMF',
    mps: ['flipkart', 'croma'],
    rating: 4.4,
    items: [
      ['CMF by Nothing Buds Pro 2 (Smart Dial Case)', 'Earbuds', 'B172', 3999, 4999, '50dB Hybrid ANC · Dual Drivers', 'Smart Rotary Dial Case · LDAC', ['Dark Grey', 'Orange', 'Blue']],
      ['CMF by Nothing Power 65W GaN 3-Port Charger', 'Computer Accessories', 'C160', 2699, 3499, '65W Dual USB-C + USB-A', 'PPS / PD 3.0 Fast Charge', ['Orange', 'Dark Grey']],
      ['CMF by Nothing Neckband Pro 50dB ANC', 'Headphones', 'B164', 1899, 2499, '50dB Hybrid ANC · Smart Dial', '37h Playback · IP55', ['Dark Grey', 'Orange']],
    ],
  },
];

export function buildElectronicsProducts(): CompactProductEntry[] {
  const out: CompactProductEntry[] = [];
  for (const group of ELECTRONICS_BY_BRAND) {
    for (let i = 0; i < group.items.length; i++) {
      const [name, subcategory, model, baseInr, mrpInr, specA, specB, variants] = group.items[i];
      out.push({
        brand: group.brand,
        category: 'Electronics',
        subcategory,
        name,
        model,
        baseInr,
        mrpInr,
        specs: {
          Highlight: specA,
          Performance: specB,
          Warranty: '1 Year Official Manufacturer Warranty',
          Authenticity: 'Sealed Retail Box · Authorized Seller',
        },
        variants,
        marketplaces: group.mps,
        rating: Number(Math.min(4.9, Math.max(4.1, group.rating - (i % 3) * 0.05)).toFixed(1)),
        reviews: 420 + ((i + 1) * 317) % 5400,
        trending: i === 0 && baseInr >= 15000,
        includeInternational: i === 0 && ['Apple', 'Samsung', 'Sony', 'Bose', 'Logitech', 'Keychron'].includes(group.brand),
      });
    }
  }
  return out;
}
