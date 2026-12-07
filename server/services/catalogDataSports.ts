import type { CompactProductEntry } from './catalogDataElectronics';

interface SportsBrandConfig {
  brand: string;
  mps: [string, string, string?];
  rating: number;
  items: Array<[string, string, string, number, number, string, string, string[]]>;
}

const SPORTS_BRANDS: SportsBrandConfig[] = [
  {
    brand: 'Decathlon',
    mps: ['amazon-in', 'flipkart', 'myntra'],
    rating: 4.7,
    items: [
      ['Decathlon Quechua NH Arpenaz 100 20L Hiking Backpack', 'Outdoor Equipment', 'DEC-8529024', 799, 999, '10-Year Warranty · 470g', 'Padded Back + 2 Bottle Holders', ['20L · Sage', '20L · Black']],
      ['Decathlon Domyos 10mm High-Comfort Pilates & Yoga Mat', 'Yoga Products', 'DEC-8588705', 1499, 1799, '10mm Plush Cushioning', 'Anti-Slip Ridged Surface', ['10mm · Dark Teal']],
      ['Decathlon Kipsta F500 FIFA Basic Size 5 Football', 'Outdoor Equipment', 'DEC-8529018', 1199, 1499, 'Hybrid Laminated TPU', 'Butyl Bladder Air Retention', ['Size 5 · White/Green']],
      ['Decathlon Rockrider ST30 7-Speed Unisex Mountain Cycle', 'Outdoor Equipment', 'DEC-8641590', 11999, 13999, 'Lifetime Frame Warranty', '7-Speed Grip Shift · V-Brakes', ['26" · Matte White']],
      ['Decathlon Domyos Adjustable Pull-Up Doorway Gym Bar', 'Gym Equipment', 'DEC-8588490', 1999, 2499, 'Supports Up to 130 Kg', 'Zero-Screw Lock Mechanism', ['70–95cm Fit']],
      ['Decathlon Kalenji Run Dry Men\'s Breathable Running Tee', 'Sportswear', 'DEC-8542012', 499, 699, 'Quick-Dry Perforated Knit', 'Anti-Chafe Flat Seams', ['M · Black', 'L · Navy']],
      ['Decathlon Domyos 15 Kg Resistance Training Elastic Band', 'Gym Equipment', 'DEC-8484819', 499, 649, '15 Kg Resistance Tension', 'Compact Full-Body Strength', ['15 Kg · Green']],
    ],
  },
  {
    brand: 'Yonex',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.7,
    items: [
      ['Yonex Astrox 99 Play Pre-Strung Graphite Badminton Racquet', 'Outdoor Equipment', 'YNX-AX99P-4U', 4290, 5690, '4U (83g) · Head Heavy', 'Isometric Sweet Spot · 28 lbs', ['4U G5 · White Tiger']],
      ['Yonex Nanoray Light 18i Ultra-Light Carbon Racquet (77g)', 'Outdoor Equipment', 'YNX-NRL18I', 1990, 2990, '5U (77g) · High Modulus', 'Up to 30 lbs Tension', ['5U · Black']],
      ['Yonex Mavis 350 Green Cap Nylon Shuttlecock (Tube of 6)', 'Outdoor Equipment', 'YNX-MV350-6', 1190, 1420, 'Made in Japan · Cork Base', 'Feather-Like Flight Recovery', ['6 Shuttles · Yellow']],
      ['Yonex Power Cushion 65 Z3 Indoor Non-Marking Court Shoes', 'Sportswear', 'YNX-SHB65Z3', 7990, 10990, 'Power Cushion+ Shock Absorb', 'Lateral Shell Non-Marking Gum', ['UK 8 · White/Red', 'UK 9 · Black']],
      ['Yonex Muscle Power 29 Lite Graphite Badminton Racquet', 'Outdoor Equipment', 'YNX-MP29L', 2590, 3690, 'Muscle Power Frame · 30 lbs', 'Even Balance All-Round Play', ['4U · Blue/Black']],
      ['Yonex Super Grap Overgrip 3-Pack Tacky Cushion Tape', 'Outdoor Equipment', 'YNX-AC102EX', 349, 450, 'Polyurethane Sweat Absorb', 'Pro-Grade Racquet Grip', ['3-Pack · White']],
      ['Yonex Pro 6-Racquet Thermal Lining Badminton Kit Bag', 'Outdoor Equipment', 'YNX-BA92426', 3290, 4490, '2 Main + Dedicated Shoe Pocket', 'Padded Backpack Straps', ['6-Racquet · Black/Green']],
    ],
  },
  {
    brand: 'Cosco',
    mps: ['amazon-in', 'flipkart', 'jiomart'],
    rating: 4.4,
    items: [
      ['Cosco Platina Hand-Stitched PU Size 5 Match Football', 'Outdoor Equipment', 'CSC-PLT-FB5', 799, 1090, 'Water-Resistant PU Panels', 'Latex Bladder High Bounce', ['Size 5 · White/Blue']],
      ['Cosco Championship All-Court Pressurized Tennis Balls (3-Can)', 'Outdoor Equipment', 'CSC-TNS-3P', 399, 520, 'ITF-Grade Woven Felt', 'Consistent Bounce All Surfaces', ['3-Ball Can']],
      ['Cosco Super Volley Moulded Leather-Feel Volleyball (Size 4)', 'Outdoor Equipment', 'CSC-VLB-04', 749, 980, '18-Panel Soft Touch PU', 'Butyl Bladder Indoor/Outdoor', ['Size 4 · Yellow/Blue']],
      ['Cosco Dribble Heavy-Duty Rubber Size 7 Basketball', 'Outdoor Equipment', 'CSC-BSK-07', 649, 860, 'Deep Channel Pebble Grip', 'Outdoor Concrete Ready', ['Size 7 · Orange']],
      ['Cosco CBX-150 Graphite Composite Badminton Racquet', 'Outdoor Equipment', 'CSC-CBX-150', 1199, 1650, 'Isometric Head · Full Cover', 'Lightweight 85g Control', ['4U · Black/Neon']],
      ['Cosco Neoprene Hexa Non-Slip Dumbbells Pair (2 × 5 Kg)', 'Gym Equipment', 'CSC-DMB-10', 1899, 2550, 'Cast Iron + Soft Neoprene', 'Anti-Roll Hexagonal Ends', ['2 × 5 Kg · Blue']],
      ['Cosco Acclaim Swimming Anti-Fog UV Silicone Goggles', 'Outdoor Equipment', 'CSC-SWM-01', 499, 690, '100% UV + Anti-Fog Lens', 'Soft Leakproof Silicone Seal', ['Smoke Black']],
    ],
  },
  {
    brand: 'Nivia',
    mps: ['amazon-in', 'flipkart', 'myntra'],
    rating: 4.5,
    items: [
      ['Nivia Shining Star FIFA Pro Approved Size 5 Football', 'Outdoor Equipment', 'NVA-FB-501', 1199, 1599, 'Thermo-Bonded Zero Stitch', 'All-Weather Match Precision', ['Size 5 · White/Green']],
      ['Nivia Storm Moulded All-Weather Training Football', 'Outdoor Equipment', 'NVA-STRM-5', 449, 599, '32-Panel Rubberized Mold', 'Durable Turf & Grass Grip', ['Size 5 · White/Black']],
      ['Nivia Encounter Pro Men\'s Football Studs Cleats', 'Sportswear', 'NVA-ENC-ST8', 1199, 1599, 'Lightweight TPU Outsole', 'Die-Cut EVA Cushioned Sockliner', ['UK 8 · Neon/Black', 'UK 9']],
      ['Nivia Deflate 2.0 35L Gym & Sports Duffel Bag', 'Fitness Accessories', 'NVA-DFL-35', 799, 1199, 'Water-Resistant Polyester', 'Separate Ventilated Shoe Tunnel', ['35L · Black/Green']],
      ['Nivia Top Grip 3.0 Official Size 7 Basketball', 'Outdoor Equipment', 'NVA-BSK-07', 749, 999, '14-Panel Deep Channel', 'Indoor & Outdoor Grip', ['Size 7 · Orange']],
      ['Nivia Adjustable Weighted Speed Skipping Jump Rope', 'Fitness Accessories', 'NVA-JMP-01', 399, 549, 'Ball-Bearing Tangle-Free', 'Foam Anti-Slip Handles', ['3m Adjustable']],
      ['Nivia Wrist & Knee Compression Support Band Pair', 'Fitness Accessories', 'NVA-KNE-02', 449, 599, '4-Way Elastic Breathable Knit', 'Joint Stability For Squats', ['Medium · Pair', 'Large · Pair']],
    ],
  },
  {
    brand: 'Garmin',
    mps: ['amazon-in', 'croma', 'tata-cliq'],
    rating: 4.8,
    items: [
      ['Garmin Forerunner 165 AMOLED GPS Running Smartwatch', 'Fitness Accessories', 'GRM-FR165', 31990, 33490, '1.2" AMOLED · 11-Day Battery', 'Garmin Coach + Race Adaptive', ['Black/Slate', 'Mist Grey']],
      ['Garmin Venu 3 AMOLED Health & Fitness GPS Smartwatch', 'Fitness Accessories', 'GRM-VN3-45', 47990, 50490, 'Body Battery + Sleep Coach', 'Speaker & Mic · 14-Day Battery', ['45mm · Slate Black']],
      ['Garmin Instinct 2 Solar Rugged Outdoor GPS Watch', 'Fitness Accessories', 'GRM-INS2-SL', 39990, 44490, 'Unlimited Solar Battery', 'MIL-STD-810 · 100m Water', ['Graphite']],
      ['Garmin Fenix 7 Pro Solar Sapphire Multisport GPS Watch', 'Fitness Accessories', 'GRM-FNX7P', 84990, 93490, 'Built-In LED Flashlight', 'Multi-Band Topo Maps · 22d', ['47mm · Carbon Grey']],
      ['Garmin HRM-Pro Plus Dual-Transmission Heart Rate Strap', 'Fitness Accessories', 'GRM-HRM-PP', 13990, 14990, 'ANT+ & Bluetooth Running Dynamics', '1-Year Tool-Free Battery', ['Black']],
      ['Garmin Edge 540 Compact GPS Cycling Computer', 'Outdoor Equipment', 'GRM-EDG-540', 38990, 41990, 'ClimbPro + Targeted Coaching', 'Up to 26h Multi-Band GPS', ['Black']],
      ['Garmin Lily 2 Stylish Patterned Lens Women\'s Fitness Watch', 'Fitness Accessories', 'GRM-LLY-2', 26990, 28990, '35mm Metallic Case · 5-Day', 'Heart Rate, Stress & Dance', ['Cream Gold']],
    ],
  },
  {
    brand: 'Fitbit',
    mps: ['amazon-in', 'croma', 'reliance-digital'],
    rating: 4.5,
    items: [
      ['Fitbit Versa 4 Fitness Smartwatch with Built-In GPS', 'Fitness Accessories', 'FTB-VRS4-BLK', 17999, 20499, '6+ Day Battery · 40+ Modes', 'Daily Readiness + Active Zone', ['Black/Graphite', 'Waterfall Blue']],
      ['Fitbit Inspire 3 Slim 10-Day Health & Fitness Tracker', 'Fitness Accessories', 'FTB-INS3-BLK', 7999, 8999, 'AMOLED Color · 10-Day Battery', '24/7 Heart Rate, SpO2 & Sleep', ['Midnight Zen', 'Lilac Bliss']],
      ['Fitbit Sense 2 Advanced Stress & ECG Health Smartwatch', 'Fitness Accessories', 'FTB-SNS2-SLV', 21999, 24999, 'cEDA All-Day Stress Sensor', 'ECG App + Skin Temp Tracking', ['Shadow Grey', 'Lunar White']],
      ['Fitbit Luxe Special Edition Wellness Bracelet Tracker', 'Fitness Accessories', 'FTB-LUX-GLD', 11999, 13999, 'Polished Stainless Jewelry Fit', 'Stress Management + 5-Day', ['Soft Gold/White']],
      ['Fitbit Aria Air Bluetooth Digital Smart Body Weight Scale', 'Fitness Accessories', 'FTB-ARA-BLK', 4999, 5999, 'Syncs Weight & BMI To App', 'Tempered Glass · Multi-User', ['Black', 'White']],
      ['Fitbit Ace LTE / Ace 3 Kids Activity Tracker (Ages 6+)', 'Fitness Accessories', 'FTB-ACE3-BLU', 6499, 7499, '8-Day Battery · Swimproof 50m', 'Animated Clock Faces + Reminders', ['Cosmic Blue']],
      ['Fitbit Official Sport Perforated Silicone Replacement Band', 'Fitness Accessories', 'FTB-BND-01', 1999, 2499, 'Breathable Swimproof Silicone', 'Quick-Release Clasp', ['Small/Large · Mint']],
    ],
  },
  {
    brand: 'Under Armour',
    mps: ['myntra', 'amazon-in', 'ajio'],
    rating: 4.7,
    items: [
      ['Under Armour Tech 2.0 Quick-Dry Men\'s Training T-Shirt', 'Sportswear', 'UA-1326413', 1899, 2499, 'Ultra-Soft UA Tech Fabric', 'Anti-Odor Fast Sweat Wicking', ['M · Black', 'L · Academy Blue']],
      ['Under Armour Charged Assert 10 Men\'s Running Shoes', 'Sportswear', 'UA-3026175', 5999, 7999, 'Charged Cushioning Foam', 'Breathable Mesh + Leather', ['UK 8 · Black/White', 'UK 9 · Grey']],
      ['Under Armour HeatGear Compression Base Layer Shirt', 'Sportswear', 'UA-1361524', 2499, 3299, '4-Way Stretch + Mesh Panels', 'Locked-In Muscle Support', ['M · Carbon', 'L · Black']],
      ['Under Armour Undeniable 5.0 Medium 58L Storm Duffel Bag', 'Fitness Accessories', 'UA-1369223', 3199, 4299, 'UA Storm Water-Repellent', 'TPU Abrasion-Resistant Base', ['58L · Black/Silver']],
      ['Under Armour Meridian High-Waist Women\'s Studio Leggings', 'Sportswear', 'UA-1369004', 4499, 5999, 'Super-Soft Brushed Performance', '2 Side Drop-In Phone Pockets', ['S · Black', 'M · Sage']],
      ['Under Armour Hustle 5.0 29L Water-Resistant Sports Backpack', 'Fitness Accessories', 'UA-1361176', 3799, 4999, 'UA Storm + 15" Laptop Sleeve', 'Bottom Gusseted Shoe Pocket', ['29L · Black']],
      ['Under Armour Woven Graphic 8-Inch Men\'s Gym Shorts', 'Sportswear', 'UA-1361433', 1799, 2399, 'Featherlight Ripstop Woven', 'Encased Elastic + Pockets', ['M · Black', 'L · Olive']],
    ],
  },
  {
    brand: 'Boldfit',
    mps: ['amazon-in', 'flipkart', 'myntra'],
    rating: 4.5,
    items: [
      ['Boldfit Heavy Resistance Pull-Up Assist Band Set (5 Levels)', 'Gym Equipment', 'BF-RST-5P', 999, 1999, '100% Natural Latex Loops', '15 lbs to 125 lbs Progression', ['5-Band Pro Set']],
      ['Boldfit Adjustable Hand Grip Strengthener (10–60 Kg)', 'Gym Equipment', 'BF-HGP-60', 299, 599, 'Stainless Steel Tension Spring', 'Built-In Rep Counter', ['Black/Green']],
      ['Boldfit Typhoon 700ml Leakproof Gym Protein Shaker Bottle', 'Fitness Accessories', 'BF-SHK-700', 249, 499, 'BPA-Free + Cyclone Whisk', 'Extra Storage Compartment', ['700ml · Matte Black']],
      ['Boldfit Nylon Weightlifting Gym Belt with Lumbar Support', 'Gym Equipment', 'BF-BLT-01', 649, 1299, 'Heavy-Duty Velcro Lock', 'Core Bracing For Squats/Deadlift', ['M (30–34")', 'L (34–38")']],
      ['Boldfit Ab Roller Wheel Kit with Thick Knee Pad', 'Gym Equipment', 'BF-ABR-01', 499, 999, 'Dual Anti-Skid Rubber Wheels', 'Stainless Steel Core Axle', ['Black/Mint']],
      ['Boldfit Anti-Burst Gym Exercise Swiss Stability Ball (65cm)', 'Yoga Products', 'BF-GBL-65', 699, 1299, '2000-Micron Eco PVC + Pump', 'Supports Up to 250 Kg', ['65cm · Sage Green']],
      ['Boldfit Push-Up Board 14-in-1 Color-Coded Home Trainer', 'Gym Equipment', 'BF-PUB-14', 649, 1299, 'Foldable Heavy ABS Board', 'Targets Chest, Triceps & Back', ['Foldable Board']],
    ],
  },
  {
    brand: 'Cult.sport',
    mps: ['amazon-in', 'flipkart', 'myntra'],
    rating: 4.6,
    items: [
      ['Cult.sport Smartrun 4.5 HP Motorized Folding Home Treadmill', 'Gym Equipment', 'CLT-TRD-45', 29999, 54999, '15-Level Auto Incline · 16 km/h', '120 Kg Max User + Cult App', ['4.5 HP Peak']],
      ['Cult.sport One-Click 24 Kg Smart Adjustable Dumbbell (Single)', 'Gym Equipment', 'CLT-DMB-24', 7999, 13999, '15 Weight Increments (2.5–24 Kg)', 'Replaces 15 Pairs of Dumbbells', ['24 Kg Single']],
      ['Cult.sport 6mm Cork & Natural Rubber Alignment Yoga Mat', 'Yoga Products', 'CLT-YGM-6C', 1999, 3499, 'Antimicrobial Sweat-Grip Cork', 'Laser Alignment Lines + Strap', ['6mm · Natural Cork']],
      ['Cult.sport Flydry Men\'s Seamless Performance Running T-Shirt', 'Sportswear', 'CLT-TEE-01', 799, 1499, 'FlyDry Moisture-Wicking Knit', '360° Reflective Night Accents', ['M · Forest Green', 'L · Black']],
      ['Cult.sport Smart Spin Bike 8 Kg Flywheel Exercise Cycle', 'Gym Equipment', 'CLT-SPN-08', 13999, 24999, 'Silent Belt Drive · LCD Monitor', 'Adjustable Seat & Resistance', ['8 Kg Flywheel']],
      ['Cult.sport Ranger X1 Pro GPS AMOLED Sports Smartwatch', 'Fitness Accessories', 'CLT-WTC-X1', 3999, 8999, '1.43" AMOLED · Built-In GPS', '100+ Workout Modes · 7-Day', ['Black']],
      ['Cult.sport Non-Slip High-Density EVA Yoga Block (Set of 2)', 'Yoga Products', 'CLT-YGB-2P', 599, 1099, 'Beveled Grip Edges · High Density', 'Deepens Stretches & Balance', ['Set of 2 · Teal']],
    ],
  },
  {
    brand: 'SG Cricket',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.7,
    items: [
      ['SG RSD Spark Grade-A Kashmir Willow Cricket Bat (Short Handle)', 'Outdoor Equipment', 'SG-RSD-SH', 2299, 2899, 'Hand-Selected Kashmir Willow', 'Full-Length Padded Cover', ['Short Handle · Men']],
      ['SG Sunny Tonny English Willow Pro Cricket Bat (Short Handle)', 'Outdoor Equipment', 'SG-ST-EW', 9499, 11499, 'Grade-2 English Willow · 7 Grains', 'Sarawak Cane Triple-Spring Handle', ['Short Handle']],
      ['SG Club 4-Piece Alum-Tanned Leather Cricket Ball (Red)', 'Outdoor Equipment', 'SG-CLB-BL', 649, 799, 'Waterproofed 4-Piece Leather', 'High-Grade Cork Center', ['Senior · Red']],
      ['SG Litevate Ultralight Pro Cricket Batting Leg Guards', 'Outdoor Equipment', 'SG-LTV-PD', 2199, 2699, 'High-Density Dual-Wing Foam', 'Mesh Instep + Knee Bolster', ['Men · Right/Left']],
      ['SG Test Pittards Leather Palm Cricket Batting Gloves', 'Outdoor Equipment', 'SG-TST-GL', 1799, 2199, 'Sheep Leather Palm + Airflow', 'Split-Finger Fiber Inserts', ['Men · Right Hand']],
      ['SG KLR Pro Full-Length Wheelie Cricket Kit Bag', 'Outdoor Equipment', 'SG-KLR-BG', 2999, 3699, 'Heavy-Duty Ballistic Nylon', '2 Tractor Wheels + 2 Bat Sleeves', ['Black/Green']],
      ['SG Aeroshield Steel Grill ISI Cricket Batting Helmet', 'Outdoor Equipment', 'SG-HLM-01', 1599, 1999, 'High-Impact Polypropylene Shell', '4 Air Vents + Sweat-Absorb Band', ['Medium · Navy', 'Large · Navy']],
    ],
  },
  {
    brand: 'SS Cricket',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.7,
    items: [
      ['SS Master 5000 Grade-3 English Willow Cricket Bat', 'Outdoor Equipment', 'SS-M5000-EW', 8499, 10200, 'Thick 40mm Edges · Concave', 'Handcrafted Meerut Willow', ['Short Handle']],
      ['SS Kashmir Willow Ton Blaster Cricket Bat (Full Size)', 'Outdoor Equipment', 'SS-TON-KW', 1999, 2550, 'Air-Dried Kashmir Willow', 'Massive Sweet Spot + Cover', ['Short Handle']],
      ['SS County 4-Piece Hand-Stitched Leather Match Ball', 'Outdoor Equipment', 'SS-CTY-BL', 549, 699, 'Alum-Tanned Genuine Leather', 'Suitable For 40-Over Matches', ['Red · Senior']],
      ['SS Millenium Pro Ultralight Batting Pads (Men)', 'Outdoor Equipment', 'SS-MLP-PD', 1999, 2499, 'High-Density Foam + PU Facing', '3 Wide Velcro Straps', ['Men · White']],
      ['SS Super Test Premium Leather Palm Batting Gloves', 'Outdoor Equipment', 'SS-SPT-GL', 1499, 1899, 'Pittards Grip + Finger Rolls', 'Towel Wristband Comfort', ['Men · Right Hand']],
      ['SS Sunridges Pro Camo Duffle Cricket Kit Bag', 'Outdoor Equipment', 'SS-DFL-BG', 2399, 2999, 'Backpack Straps + 2 Bat Pockets', 'Dedicated Shoe Tunnel', ['Camo Green/Black']],
      ['SS Gutsy Arm Guard & Thigh Pad Combo Protection Set', 'Outdoor Equipment', 'SS-THG-01', 1099, 1399, 'Dual-Density Molded Foam', 'Breathable Towel Backing', ['Men · Right Hand']],
    ],
  },
  {
    brand: 'Wilson',
    mps: ['amazon-in', 'flipkart', 'tata-cliq'],
    rating: 4.8,
    items: [
      ['Wilson Clash 100 v2 Unstrung Graphite Tennis Racquet', 'Outdoor Equipment', 'WLS-CL100V2', 17999, 21999, 'FORTYFIVE° Carbon Stability', '295g · Massive Sweet Spot', ['Grip 2 (4 1/4")']],
      ['Wilson US Open Extra Duty Tennis Balls (Pack of 3 Cans)', 'Outdoor Equipment', 'WLS-USO-9B', 1499, 1850, 'Official US Open Match Ball', 'Tex/Tech Premium Wool Felt', ['9 Balls (3 Cans)']],
      ['Wilson Evolution Indoor Official Size 7 Basketball', 'Outdoor Equipment', 'WLS-EVO-07', 5999, 6999, 'Microfiber Composite Leather', '#1 High School Game Ball', ['Size 7 · Orange']],
      ['Wilson Pro Overgrip 12-Pack Comfort Racquet Grip Tape', 'Outdoor Equipment', 'WLS-POG-12', 1699, 2099, 'Super-Thin High-Stretch Felt', 'Preferred By Tour Pros', ['12-Pack · White']],
      ['Wilson Roland Garros Elite 25 Junior Tennis Racquet', 'Outdoor Equipment', 'WLS-RG-25', 2999, 3699, 'AirLite Alloy Frame · Pre-Strung', 'Ages 9–10 · Bumper Guard', ['25-Inch']],
      ['Wilson NBA DRV Pro Outdoor Rubber Size 7 Basketball', 'Outdoor Equipment', 'WLS-NBA-07', 2499, 2999, 'Tackskin Cushion Cover', 'Official NBA Branding', ['Size 7 · Orange']],
      ['Wilson Super Tour 9-Pack Pro Tennis Racquet Bag', 'Outdoor Equipment', 'WLS-ST9-BG', 7999, 9999, 'Thermoguard Foil Lining', '2 Main + Accessory Pockets', ['Red/White']],
    ],
  },
  {
    brand: 'Speedo',
    mps: ['amazon-in', 'myntra', 'flipkart'],
    rating: 4.7,
    items: [
      ['Speedo Biofuse 2.0 Anti-Fog UV Swimming Goggles', 'Outdoor Equipment', 'SPD-BF2-BLK', 1699, 2199, 'Soft Flexible Biofuse Seals', 'Push-Button Strap · Wide Vision', ['Black/Smoke', 'Blue/Clear']],
      ['Speedo Endurance+ 100% Chlorine-Resistant Men\'s Jammer', 'Sportswear', 'SPD-END-JM', 2199, 2799, '100% Chlorine-Proof Quick Dry', 'Drawstring Waist · 44cm', ['32 · Black', '34 · Navy']],
      ['Speedo Long Hair Ergonomic 100% Silicone Swim Cap', 'Outdoor Equipment', 'SPD-CAP-01', 799, 999, 'Snag-Free Soft Silicone', 'Extra Space For Long Hair', ['Black', 'Mint']],
      ['Speedo Hydropulse Mirror Lens Racing Swim Goggles', 'Outdoor Equipment', 'SPD-HYP-MR', 1499, 1899, 'Anti-Glare Mirror UV400', 'Super-Soft Cushioned Seal', ['Blue/Gold']],
      ['Speedo Medley Logo Endurance+ Women\'s One-Piece Swimsuit', 'Sportswear', 'SPD-MDY-WS', 2799, 3499, 'ECO EnduraFlex Shape Retain', 'Splashback Straps · Chlorine Safe', ['UK 34 · Navy/Teal']],
      ['Speedo Teamster 2.0 35L Water-Resistant Swim Backpack', 'Fitness Accessories', 'SPD-TM2-35', 4499, 5499, 'Abrasion-Resistant Waterproof Base', 'Removable Dirt/Wet Bag', ['35L · Black']],
      ['Speedo Biofuse Training Earplugs & Nose Clip Combo', 'Outdoor Equipment', 'SPD-BFP-01', 699, 899, 'Ergonomic Memory-Fit Silicone', 'Includes Ventilated Storage Case', ['Blue/Grey']],
    ],
  },
  {
    brand: 'Strauss',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.4,
    items: [
      ['Strauss Anti-Skid 6mm NBR Yoga & Exercise Mat with Strap', 'Yoga Products', 'STR-YGM-6M', 549, 1199, 'High-Density Cushioning NBR', 'Washable Moisture Resistant', ['6mm · Forest Green']],
      ['Strauss Adjustable Inline Roller Skates with ABEC-7 Bearings', 'Outdoor Equipment', 'STR-SKT-01', 2199, 3999, 'Push-Button 4-Size Adjust', 'Aluminum Frame + PU Wheels', ['Medium · Black/Green']],
      ['Strauss Foam Roller High-Density Deep Tissue Muscle Trigger', 'Yoga Products', 'STR-FMR-33', 649, 1299, '33cm Hollow Core EVA Grid', 'Post-Workout Recovery Massage', ['33cm · Black']],
      ['Strauss Wooden Cruiser Maple Skateboard (31×8 Inch)', 'Outdoor Equipment', 'STR-SKB-31', 1699, 2999, '7-Ply Canadian Maple Deck', 'ABEC-7 High-Speed Bearings', ['31" · Graphic']],
      ['Strauss Kettlebell Vinyl-Coated Cast Iron Home Weight (8 Kg)', 'Gym Equipment', 'STR-KTB-08', 1499, 2499, 'Flat Non-Scratch Base', 'Wide Ergonomic Grip Handle', ['8 Kg · Matte Black']],
      ['Strauss Ankle & Wrist Adjustable Weight Cuffs Pair (2 × 2 Kg)', 'Gym Equipment', 'STR-AWC-4K', 599, 1099, 'Breathable Neoprene + Velcro', 'Adds Resistance To Walks/Runs', ['2 × 2 Kg Pair']],
      ['Strauss Adjustable Steel Doorway Chin-Up & Pull-Up Bar', 'Gym Equipment', 'STR-PLB-01', 899, 1699, 'Heavy-Gauge Chrome Steel', 'Padded Multi-Grip Foam', ['62–100cm']],
    ],
  },
  {
    brand: 'Lifelong',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.4,
    items: [
      ['Lifelong FitPro 2.5 HP Peak Motorized Folding Treadmill', 'Gym Equipment', 'LL-TRD-25', 16999, 41000, '12 Preset Programs · 12 km/h', 'Shock-Absorbing Deck + AUX', ['2.5 HP · Black']],
      ['Lifelong PVC Hex Dumbbells Pair for Home Workout (2 × 5 Kg)', 'Gym Equipment', 'LL-DMB-10', 649, 1499, 'Anti-Roll Hexagonal Shape', 'Floor-Safe Textured PVC Grip', ['10 Kg (2 × 5 Kg)']],
      ['Lifelong 20 Kg Home Gym Complete Dumbbell & Barbell Kit', 'Gym Equipment', 'LL-GYM-20', 1399, 2999, 'Plates + 2 Rods + Connector', 'Build Custom Barbell Weights', ['20 Kg Kit']],
      ['Lifelong LLF45 Upright Stationary Exercise Fitness Cycle', 'Gym Equipment', 'LL-CYC-45', 4999, 10999, 'Adjustable Resistance Knob', 'LCD Speed, Time & Calorie Meter', ['Black/Green']],
      ['Lifelong LLTM153 Under-Desk Walking Pad Compact Treadmill', 'Gym Equipment', 'LL-WLK-153', 13999, 29999, 'Remote Control · 1–6 km/h', 'Ultra-Slim Stores Under Sofa', ['Matte Black']],
      ['Lifelong Push-Up Bars Ergonomic S-Shaped Foam Grip (Pair)', 'Gym Equipment', 'LL-PUB-02', 349, 799, 'Reduces Wrist Strain', 'Anti-Slip Rubber Base', ['Pair · Black']],
      ['Lifelong Rechargeable Deep Tissue Percussion Massage Gun', 'Fitness Accessories', 'LL-MSG-01', 1599, 3999, '6 Speed Levels + 4 Heads', '2000mAh USB-C Quiet Motor', ['Matte Black']],
    ],
  },
  {
    brand: 'MuscleBlaze',
    mps: ['amazon-in', 'flipkart', 'bigbasket'],
    rating: 4.6,
    items: [
      ['MuscleBlaze Biozyme Performance Whey Protein Rich Milk Choco (2 Kg)', 'Fitness Accessories', 'MB-BZW-2KG', 4299, 5499, '25g Protein + 50% Higher Absorption', 'Labdoor USA Certified · EAF', ['2 Kg · Rich Choco', '1 Kg']],
      ['MuscleBlaze CreAMP Creatine Monohydrate Micronized (250g)', 'Fitness Accessories', 'MB-CRT-250', 799, 1199, '3g Pure Creatine + MB CreAMP', 'Labdoor Certified Strength & ATP', ['250g · Unflavoured']],
      ['MuscleBlaze High Protein Rolled Oats Dark Chocolate (1 Kg)', 'Fitness Accessories', 'MB-HGO-1KG', 599, 749, '22g Protein Per Serving + Chia', 'Probiotics + Zero Added Sugar', ['1 Kg · Dark Choco']],
      ['MuscleBlaze Biozyme Iso-Zero Whey Isolate Low Carb (1 Kg)', 'Fitness Accessories', 'MB-ISO-1KG', 3399, 4399, '27g Isolate · Zero Added Sugar', 'Fast Post-Workout Recovery', ['1 Kg · Ice Cream Choco']],
      ['MuscleBlaze High Protein Unsweetened Peanut Butter (1 Kg)', 'Fitness Accessories', 'MB-PNB-1KG', 549, 699, '30g Protein Per 100g · Whey', 'Crunchy Roasted Peanuts', ['1 Kg · Crunchy']],
      ['MuscleBlaze Pre-Workout WrathX Extreme Energy (300g)', 'Fitness Accessories', 'MB-WRX-300', 1399, 1999, 'L-Citrulline + Beta-Alanine', 'Focus, Pump & Endurance', ['300g · Fruit Fury']],
      ['MuscleBlaze MB-Vite Daily Multivitamin with Probiotics (60 Tabs)', 'Fitness Accessories', 'MB-MVT-60', 499, 699, '51 Ingredients · 100% RDA', 'Immunity, Gut & Joint Support', ['60 Tablets']],
    ],
  },
];

export function buildSportsProducts(): CompactProductEntry[] {
  const out: CompactProductEntry[] = [];
  for (const group of SPORTS_BRANDS) {
    for (let i = 0; i < group.items.length; i++) {
      const [name, subcategory, model, baseInr, mrpInr, specA, specB, variants] = group.items[i];
      out.push({
        brand: group.brand,
        category: 'Sports & Fitness',
        subcategory,
        name,
        model,
        baseInr,
        mrpInr,
        specs: {
          Performance: specA,
          Feature: specB,
          Durability: 'Tested Athletic Grade · Authentic Brand Stock',
          Warranty: 'Official Manufacturer Quality Guarantee',
        },
        variants,
        marketplaces: group.mps,
        rating: Number(Math.min(4.9, Math.max(4.3, group.rating - (i % 3) * 0.05)).toFixed(1)),
        reviews: 310 + ((i + 1) * 467) % 7400,
        trending: i === 0 && ['Decathlon', 'Yonex', 'Garmin', 'Under Armour', 'Cult.sport', 'MuscleBlaze'].includes(group.brand),
      });
    }
  }
  return out;
}
