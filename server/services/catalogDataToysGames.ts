import type { CompactProductEntry } from './catalogDataElectronics';

interface ToysBrandConfig {
  brand: string;
  mps: [string, string, string?];
  rating: number;
  items: Array<[string, string, string, number, number, string, string, string[]]>;
}

const TOYS_BRANDS: ToysBrandConfig[] = [
  {
    brand: 'LEGO',
    mps: ['amazon-in', 'firstcry', 'flipkart'],
    rating: 4.9,
    items: [
      ['LEGO Technic Lamborghini Huracán Tecnica Building Kit (806 Pcs)', 'Building Blocks', 'LG-42161', 4299, 5499, '806 Technic Pieces · Ages 9+', 'V10 Moving Pistons + Steering', ['806 Pieces · Green']],
      ['LEGO Speed Champions Ferrari 812 Competizione Model (261 Pcs)', 'Building Blocks', 'LG-76914', 2199, 2799, '261 Pieces + Driver Minifigure', 'Authentic Ferrari Rosso Details', ['261 Pieces · Red']],
      ['LEGO City Police Station Chase Playset with Helicopter (668 Pcs)', 'Building Blocks', 'LG-60316', 5199, 6499, '668 Pieces · Ages 6+', '3-Level Station + 5 Minifigures', ['668 Pieces']],
      ['LEGO Icons Botanical Wildflower Bouquet Display Set (939 Pcs)', 'Building Blocks', 'LG-10313', 5299, 6499, '939 Pieces · 8 Flower Species', 'Adjustable Stems · Adult/Teen', ['939 Pieces']],
      ['LEGO Star Wars Millennium Falcon Starship Collector Model (921 Pcs)', 'Building Blocks', 'LG-75375', 7499, 8999, '921 Pieces · Display Stand', '25th Anniversary Collector Plate', ['921 Pieces']],
      ['LEGO Creator 3-in-1 Mighty Dinosaur T-Rex Rebuildable Kit (174 Pcs)', 'Building Blocks', 'LG-31058', 1399, 1799, 'Builds T-Rex, Triceratops or Pterodactyl', 'Posable Joints · Ages 7–12', ['174 Pieces']],
      ['LEGO DUPLO Classic Deluxe Brick Box Toddler Set (85 Pieces)', 'Building Blocks', 'LG-10914', 3999, 4999, '85 Chunky Safe Bricks · Ages 1.5+', 'Number Bricks, Car & Storage Box', ['85 Pieces']],
      ['LEGO Harry Potter Hogwarts Castle & Grounds Display (2660 Pcs)', 'Building Blocks', 'LG-76419', 15499, 17999, '2660 Pieces · Collector Scale', 'Great Hall, Astronomy Tower & Ship', ['2660 Pieces']],
    ],
  },
  {
    brand: 'Hot Wheels',
    mps: ['amazon-in', 'firstcry', 'flipkart'],
    rating: 4.8,
    items: [
      ['Hot Wheels 20-Car Die-Cast Collector Gift Pack (1:64 Scale)', 'Action & Vehicles', 'HW-H7045', 2699, 3499, '20 Authentic Die-Cast Cars', 'Classic & Track-Ready Assortment', ['20-Car Pack']],
      ['Hot Wheels Track Builder Unlimited Stunt Crash Box Set', 'Action & Vehicles', 'HW-GJM76', 3199, 4299, '18+ Track & Stunt Components', 'Modular Storage Box Builds Loops', ['Stunt Crash Box']],
      ['Hot Wheels Monster Trucks 1:24 Oversized Die-Cast Demolition', 'Action & Vehicles', 'HW-FYJ83', 1399, 1799, 'Giant Wheels + Metal Body', 'Authentic Monster Truck Decos', ['1:24 Scale · Bone Shaker']],
      ['Hot Wheels City Ultimate Garage Multi-Level Car Play Tower', 'Action & Vehicles', 'HW-HKX48', 7999, 9999, 'Stores 50+ Cars · 4 Levels', 'Dragon Stunt Track + Car Elevator', ['Ultimate Garage']],
      ['Hot Wheels 5-Car Fast & Furious Die-Cast Collector Set', 'Action & Vehicles', 'HW-1806-FF', 749, 899, '5 Iconic Movie Cars (1:64)', 'Detailed Tampos & Wheels', ['5-Car Pack']],
      ['Hot Wheels Mario Kart Circuit Track Set with Boosters', 'Action & Vehicles', 'HW-GKY51', 5499, 6999, 'Motorized Booster + Yoshi/Mario', 'Lap Counter + Racing Shells', ['Circuit Track Set']],
      ['Hot Wheels Color Reveal 2-Pack Mystery Die-Cast Cars', 'Action & Vehicles', 'HW-GTT73', 649, 799, 'Warm & Cold Water Color Shift', '2 Mystery Cars in Reusable Drum', ['2-Pack Drum']],
      ['Hot Wheels Skate Tony Hawk Fingerboard & Shoes Playset', 'Action & Vehicles', 'HW-HGT46', 449, 599, 'Official Tony Hawk Graphics', 'Removable Grip Skate Shoes', ['Fingerboard Pack']],
    ],
  },
  {
    brand: 'Barbie',
    mps: ['amazon-in', 'firstcry', 'flipkart'],
    rating: 4.7,
    items: [
      ['Barbie Dreamhouse 3-Story Pool & Slide Dollhouse Playset', 'Dolls & Pretend Play', 'BRB-HNV81', 16999, 21999, '75+ Pieces · 10 Play Areas', '3-Story Spiral Slide + Pet Area', ['Dreamhouse Playset']],
      ['Barbie Fashionistas Doll with Wheelchair & Ramp', 'Dolls & Pretend Play', 'BRB-HJT13', 1699, 2199, '22 Articulated Points', 'Rolling Wheelchair + Accessories', ['Fashionistas Doll']],
      ['Barbie Color Reveal Sunshine & Sprinkles Surprise Doll', 'Dolls & Pretend Play', 'BRB-HCN21', 1399, 1799, '7 Water-Reveal Surprises', 'Color-Change Hair & Outfit', ['Mystery Tube']],
      ['Barbie Chelsea Camper Convertible Doll & 10+ Accessories', 'Dolls & Pretend Play', 'BRB-FXG90', 2299, 2999, 'Detachable Car + Puppy + Bunk', 'Opens Into Campfire Kitchen', ['Chelsea Camper']],
      ['Barbie Careers Pediatrician Doctor Playset with Exam Table', 'Dolls & Pretend Play', 'BRB-GTN52', 1999, 2599, 'Stethoscope, X-Ray & 2 Babies', 'Inspires Career Pretend Play', ['Doctor Playset']],
      ['Barbie Extra Fly Desert Festival Fashion Doll (15+ Pieces)', 'Dolls & Pretend Play', 'BRB-HPB15', 2199, 2799, 'Posable Deluxe Fashion Look', 'Fringe Denim Jacket + Camera', ['Extra Fly Edition']],
      ['Barbie Convertible 2-Seater Pink Glam Car with Rolling Wheels', 'Dolls & Pretend Play', 'BRB-HBT92', 1799, 2299, 'Fits 2 Barbie Dolls', 'Seatbelts & Silvery Grille', ['Signature Pink']],
      ['Barbie Dreamtopia Rainbow Magic Mermaid Color-Change Doll', 'Dolls & Pretend Play', 'BRB-GJK07', 1499, 1899, 'Water-Activated Neon Tail', 'Brushable Long Pastel Hair', ['Rainbow Mermaid']],
    ],
  },
  {
    brand: 'Nerf',
    mps: ['amazon-in', 'flipkart', 'firstcry'],
    rating: 4.7,
    items: [
      ['Nerf Elite 2.0 Commander RD-6 Rotating Drum Blaster + 12 Darts', 'Action & Vehicles', 'NRF-E9485', 1199, 1599, '6-Dart Rotating Drum · 27m', 'Slam-Fire Rapid Action', ['Blaster + 12 Darts']],
      ['Nerf Elite 2.0 Turbine CS-18 Motorized Rapid-Fire Blaster', 'Action & Vehicles', 'NRF-E9481', 3199, 4199, 'Motorized 18-Dart Clip + 36 Darts', '4 Tactical Rails · Ages 8+', ['Motorized Blaster']],
      ['Nerf Super Soaker Hydro Frenzy 3-Mode Water Blaster', 'Outdoor & Active Toys', 'NRF-F3890', 1399, 1799, '2 Parallel + Wide + Wild Tubes', '709ml Tank · Summer Fun', ['Blue/White']],
      ['Nerf Elite 2.0 Echo CS-10 4-in-1 Customizable Blaster', 'Action & Vehicles', 'NRF-E9533', 2299, 2999, 'Removable Stock & Barrel', '10-Dart Clip + 24 Elite Darts', ['4-in-1 Blaster']],
      ['Nerf Pro GelFire Mythic Full-Auto Hydrated Rounds Blaster', 'Action & Vehicles', 'NRF-F6041', 4999, 6499, '800-Round Hopper + 10,000 Rounds', 'Rechargeable + Eyewear Included', ['Full-Auto Kit']],
      ['Nerf Elite 2.0 Shockwave RD-15 Pump-Action Blaster (30 Darts)', 'Action & Vehicles', 'NRF-E9527', 1999, 2599, '15-Dart Rotating Drum', 'Slam-Fire Up to 27 Meters', ['Blaster + 30 Darts']],
      ['Nerf Ultra Select Motorized Dual-Clip Precision Blaster', 'Action & Vehicles', 'NRF-F0958', 3999, 5299, 'Distance & AccuStrike Clips', '20 Ultra Foam Darts Included', ['White/Gold']],
      ['Nerf Elite 2.0 Official 50-Dart Foam Refill Pack', 'Action & Vehicles', 'NRF-F0040', 649, 899, '50 Tested Foam Darts', 'Compatible With All Elite Blasters', ['50-Dart Refill']],
    ],
  },
  {
    brand: 'Hasbro Gaming',
    mps: ['amazon-in', 'flipkart', 'firstcry'],
    rating: 4.7,
    items: [
      ['Hasbro Monopoly Classic Fast-Dealing Property Trading Board Game', 'Board Games', 'HSB-C1009', 999, 1299, '2–6 Players · Ages 8+', '8 Iconic Metal Tokens + Houses', ['Classic Edition']],
      ['Hasbro Jenga Classic Hardwood Stacking Block Tower (54 Blocks)', 'Board Games', 'HSB-A2120', 899, 1199, '54 Precision Hardwood Blocks', '1+ Players · Family Suspense', ['54 Genuine Wood Blocks']],
      ['Hasbro Connect 4 Classic Strategy Disc-Drop Grid Game', 'Board Games', 'HSB-A5640', 799, 999, '2 Players · Ages 6+', '42 Red & Yellow Discs · Foldable', ['Classic Grid']],
      ['Hasbro Cluedo Classic Mystery Detective Mansion Board Game', 'Board Games', 'HSB-F6416', 1199, 1499, '2–6 Players · Ages 8+', '6 Suspects, Weapons & Rooms', ['Updated Mansion Edition']],
      ['Hasbro Twister Classic Floor Mat Balance Party Game', 'Board Games', 'HSB-98831', 1099, 1399, '2+ Players · Ages 6+', '2 Extra Spinner Moves', ['Classic Mat']],
      ['Hasbro The Game of Life Family Career & Adventure Board Game', 'Board Games', 'HSB-F0800', 1199, 1499, '2–4 Players · Ages 8+', 'Action Cards + Peg Cars', ['Family Edition']],
      ['Hasbro Battleship Classic Naval Combat Strategy Case Game', 'Board Games', 'HSB-A3264', 1299, 1699, '2 Players · Ages 7+', '2 Portable Battle Cases + Ships', ['2-Player Naval']],
      ['Hasbro Monopoly Deal Fast 15-Minute Property Card Game', 'Board Games', 'HSB-E3113', 349, 449, '110 Cards · 2–5 Players', 'Travel-Friendly Quick Strategy', ['Card Game']],
    ],
  },
  {
    brand: 'Mattel Games',
    mps: ['amazon-in', 'flipkart', 'firstcry'],
    rating: 4.8,
    items: [
      ['Mattel UNO Original Classic Color & Number Card Game (112 Cards)', 'Board Games', 'MTL-W2085', 149, 199, '2–10 Players · Ages 7+', 'Customizable Wild Cards Included', ['Classic 112 Cards']],
      ['Mattel Scrabble Original Crossword Tile Board Game', 'Board Games', 'MTL-Y9592', 799, 1099, '100 Letter Tiles + 4 Racks', 'Builds Vocabulary · Ages 10+', ['Classic Edition']],
      ['Mattel UNO Flip! Double-Sided Light & Dark Action Card Game', 'Board Games', 'MTL-GDR44', 249, 329, '2-Sided Deck + Draw Five', 'Adds High-Stakes Twist', ['UNO Flip Deck']],
      ['Mattel Pictionary Classic Quick-Draw Family Party Board Game', 'Board Games', 'MTL-DKD47', 899, 1199, '206 Clue Cards · 2 Wipe Boards', 'Adult & Junior Clue Levels', ['Family Edition']],
      ['Mattel Blokus Classic 4-Color Spatial Strategy Board Game', 'Board Games', 'MTL-BJV44', 1299, 1699, '84 Translucent Polyomino Pieces', '1 Minute To Learn · Ages 7+', ['Strategy Board']],
      ['Mattel UNO Show \'Em No Mercy Brutal Edition (168 Cards)', 'Board Games', 'MTL-HWV18', 449, 549, 'Stacking + Draw 10 Wilds', 'Mercy Rule Elimination Mode', ['168-Card Deck']],
      ['Mattel Phase 10 Rummy-Type Sequential Card Game', 'Board Games', 'MTL-W2182', 299, 399, '10 Challenging Phases · 2–6 Players', 'Great Family Game Night Pick', ['Classic Deck']],
      ['Mattel Skip-Bo Ultimate Sequencing Card Game (162 Cards)', 'Board Games', 'MTL-42050', 349, 449, '2–6 Players · Ages 7+', 'Strategic Stockpile Clearing', ['162-Card Deck']],
    ],
  },
  {
    brand: 'Fisher-Price',
    mps: ['firstcry', 'amazon-in', 'flipkart'],
    rating: 4.8,
    items: [
      ['Fisher-Price Deluxe Kick & Play Piano Gym Musical Activity Mat', 'Infant & Toddler Toys', 'FP-FWT10', 3499, 4499, 'Smart Stages 3 Learning Levels', 'Detachable Light-Up Piano · 0–36m', ['Green/Multi']],
      ['Fisher-Price Laugh & Learn Smart Stages Puppy Plush Toy', 'Infant & Toddler Toys', 'FP-FDF21', 1699, 2199, '75+ Songs, Sounds & Phrases', 'Teaches ABCs, Parts & Counting', ['Sis / Puppy']],
      ['Fisher-Price Rock-a-Stack & Baby\'s First Blocks Combo Bundle', 'Infant & Toddler Toys', 'FP-CDC52', 799, 1099, '5 Colorful Rings + 10 Shape Blocks', 'Fine Motor & Hand-Eye Skills', ['Combo Pack']],
      ['Fisher-Price Laugh & Learn Smart Stages Learn with Sis Walker', 'Infant & Toddler Toys', 'FP-FHY94', 2799, 3599, 'Sit-to-Stand Push Walker', '7 Hands-On Busy Activities', ['Walker']],
      ['Fisher-Price Linkimals Smooth Moves Sloth Musical Toy', 'Infant & Toddler Toys', 'FP-GHY92', 2499, 3199, 'Clapping Hands + Light-Up Belly', 'Syncs With Other Linkimals', ['Ages 9m+']],
      ['Fisher-Price Calming Vibes Hedgehog Musical Soother Plush', 'Infant & Toddler Toys', 'FP-FXC58', 1499, 1899, '10 Mins Gentle Music & Vibrations', 'Machine-Washable Sensory Plush', ['Newborn+']],
      ['Fisher-Price Laugh & Learn Game & Learn Controller Toy', 'Infant & Toddler Toys', 'FP-FWW17', 999, 1299, 'Joystick + Number & Shape Buttons', 'Bilingual Melodies · Ages 6–36m', ['Pastel']],
      ['Fisher-Price Little People Caring for Animals Farm Playset', 'Dolls & Pretend Play', 'FP-GLR71', 3999, 4999, 'Barn, Farmer + 4 Animals', '45+ Songs & Farm Sounds', ['Ages 1–5 Yrs']],
    ],
  },
  {
    brand: 'Play-Doh',
    mps: ['amazon-in', 'firstcry', 'flipkart'],
    rating: 4.7,
    items: [
      ['Play-Doh Modeling Compound 24-Pack Rainbow Cans (3 oz Each)', 'Arts & Crafts', 'PD-A7924', 1199, 1599, '24 Non-Toxic Vibrant Colors', 'Wheat-Based Safe Sensory Dough', ['24 × 85g Cans']],
      ['Play-Doh Kitchen Creations Super Colorful Ice Cream Cafe', 'Arts & Crafts', 'PD-F1039', 1599, 2099, 'Swirl Press + Cones + 6 Cans', 'Creative Pretend Play Ages 3+', ['Cafe Playset']],
      ['Play-Doh Drill \'n Fill Dentist Pretend Doctor Modeling Set', 'Arts & Crafts', 'PD-F1259', 1099, 1499, 'Hand-Powered Toy Drill + 8 Cans', 'Braces Roller + Tooth Mold', ['Dentist Set']],
      ['Play-Doh Kitchen Creations Magical Mixer Baker Playset', 'Arts & Crafts', 'PD-F4718', 1399, 1799, 'Spinning Mixer + 2 Stamp Trays', '5 Modeling Cans + Frosting Tool', ['Mixer Set']],
      ['Play-Doh Super Color 10-Pack Classic Creative Cans', 'Arts & Crafts', 'PD-B5554', 449, 599, '10 × 2 oz Bright Colors', 'Ideal Party Favors & Refill', ['10-Pack']],
      ['Play-Doh Wheels Cement Mixer Construction Truck Toy', 'Arts & Crafts', 'PD-E4293', 1199, 1599, 'Twisting Drum + 4 Cans', 'Includes Cement-Speckle Dough', ['Truck Playset']],
      ['Play-Doh Starter Set 9 Tools + 4 Cans with Carry Tote', 'Arts & Crafts', 'PD-F6921', 749, 999, 'Cutters, Roller & Safe Scissors', 'Reusable Storage Case · Ages 3+', ['Starter Kit']],
      ['Play-Doh Pizza Delivery Scooter Pretend Play Kit (10 Cans)', 'Arts & Crafts', 'PD-F7434', 1899, 2499, 'Cheese Grater + Pizza Oven Box', '10 Non-Toxic Compound Cans', ['Pizza Kit']],
    ],
  },
  {
    brand: 'Funskool',
    mps: ['amazon-in', 'firstcry', 'flipkart'],
    rating: 4.5,
    items: [
      ['Funskool Scotland Yard Classic Detective Chase Board Game', 'Board Games', 'FNS-97866', 749, 999, '2–6 Players · Ages 8+', 'London Map + Visor + Tickets', ['Classic Board']],
      ['Funskool Othello Classic Two-Player Reversi Strategy Game', 'Board Games', 'FNS-96101', 649, 899, '64 Reversible Black/White Discs', 'A Minute To Learn, Lifetime To Master', ['Classic Othello']],
      ['Funskool Giggles Link, Stack & Nest 12-Cup Toddler Toy', 'Infant & Toddler Toys', 'FNS-90210', 349, 449, 'BIS Certified BPA-Free Plastic', 'Builds Size & Color Recognition', ['12 Nesting Cups']],
      ['Funskool Sequence Strategy Card & Chip Board Game', 'Board Games', 'FNS-98104', 799, 1049, '2–12 Players · Ages 7+', 'Folding Board + 135 Chips', ['Family Strategy']],
      ['Funskool Payday Classic Monthly Budget Family Board Game', 'Board Games', 'FNS-97412', 599, 799, '2–4 Players · Ages 8+', 'Fun Financial Literacy Game', ['Classic Edition']],
      ['Funskool Fundough Super Fun Pack 12-Tub Molding Clay', 'Arts & Crafts', 'FNS-91204', 499, 649, '100% Child-Safe Non-Toxic', 'Extruder & 10 Shape Cutters', ['12 Tubs + Tools']],
      ['Funskool Giggles Activity Ball 12-Shape Sorter Toy', 'Infant & Toddler Toys', 'FNS-90145', 399, 499, '12 Geometric Snap Shapes', 'Rolls & Rattles · Ages 12m+', ['Multi-Color']],
      ['Funskool Mastermind Classic Code-Breaking Logic Game', 'Board Games', 'FNS-96209', 549, 699, '2 Players · 2000+ Code Combos', 'Sharpens Deductive Reasoning', ['Classic Edition']],
    ],
  },
  {
    brand: 'Ravensburger',
    mps: ['amazon-in', 'firstcry', 'flipkart'],
    rating: 4.9,
    items: [
      ['Ravensburger Disney Castles 1000-Piece Softclick Jigsaw Puzzle', 'Puzzles', 'RVB-17450', 1599, 1999, 'Softclick Interlocking Tech', 'Glare-Free Linen Finish · Germany', ['1000 Pieces']],
      ['Ravensburger Labyrinth Moving Maze Family Strategy Board Game', 'Board Games', 'RVB-26448', 2199, 2799, '2–4 Players · Ages 7+', 'Shifting Corridors Every Turn', ['Classic Labyrinth']],
      ['Ravensburger World Landmarks Map 500-Piece Family Puzzle', 'Puzzles', 'RVB-14921', 1099, 1399, 'Precision-Cut Thick Cardboard', 'Completed Size 49×36 cm', ['500 Pieces']],
      ['Ravensburger GraviTrax Starter Set Marble Run STEM Track (122 Pcs)', 'STEM Toys', 'RVB-26060', 4499, 5499, 'Gravity, Magnetism & Kinetics', '122 Modular Track Elements', ['Starter Set']],
      ['Ravensburger Cozy Bookshop 1000-Piece Adult Jigsaw Puzzle', 'Puzzles', 'RVB-16992', 1499, 1899, 'Handcrafted Steel Cutting Tools', 'Zero Duplicate Piece Shapes', ['1000 Pieces']],
      ['Ravensburger Solar System Space 300-Piece XXL Kids Puzzle', 'Puzzles', 'RVB-12940', 899, 1149, 'Extra-Large Sturdy Pieces', 'Ages 9+ Educational Astronomy', ['300 XXL Pieces']],
      ['Ravensburger Minecraft Builders & Biomes Strategy Board Game', 'Board Games', 'RVB-26132', 2699, 3399, '64 Wooden Resource Blocks', '2–4 Players · Ages 10+', ['Official Minecraft']],
      ['Ravensburger Scotland Yard Junior Cooperative Kids Board Game', 'Board Games', 'RVB-20412', 1499, 1899, '2–4 Players · Ages 6+', 'Quick 20-Minute Mystery Rounds', ['Junior Edition']],
    ],
  },
  {
    brand: 'Smartivity',
    mps: ['amazon-in', 'firstcry', 'flipkart'],
    rating: 4.7,
    items: [
      ['Smartivity Pinball Machine DIY Wooden STEM Arcade Kit', 'STEM Toys', 'SMV-1091', 999, 1299, 'No-Glue Engineered Wood', 'Teaches Levers & Momentum · 8+', ['DIY Pinball']],
      ['Smartivity Hydraulic Crane DIY Mechanical Engineering Toy', 'STEM Toys', 'SMV-1042', 849, 1099, 'Real Syringe Hydraulic Pistons', '360° Rotating Arm · Ages 8–14', ['Hydraulic Crane']],
      ['Smartivity Mechanical Hand DIY Bionics STEM Project', 'STEM Toys', 'SMV-1120', 899, 1149, 'Articulated Tendon Fingers', 'Fits Left & Right Hand · 8+', ['Bionic Hand']],
      ['Smartivity Globe Explorer 3D Rotating Wooden Earth Kit', 'STEM Toys', 'SMV-1155', 1099, 1399, 'Latitude/Longitude + Timezones', 'Geared Rotation · Ages 8+', ['3D Globe']],
      ['Smartivity Mega Science Experiment Kit (108 Experiments)', 'STEM Toys', 'SMV-1204', 949, 1299, 'Acids, Bases, Polymers & Fizz', 'Safe Child-Tested Lab Gear · 6+', ['108 Experiments']],
      ['Smartivity Foosball Tabletop Wooden DIY Sports Game', 'STEM Toys', 'SMV-1068', 949, 1199, '2-Player Tabletop Soccer', 'Score Counters · Ages 6+', ['DIY Foosball']],
      ['Smartivity Rocket Launcher DIY Aerodynamics STEM Kit', 'STEM Toys', 'SMV-1182', 649, 849, 'Launches Safe Foam Rocket', 'Teaches Thrust & Trajectory · 6+', ['Rocket Kit']],
      ['Smartivity Music Machine DIY Xylophone Automaton Kit', 'STEM Toys', 'SMV-1190', 999, 1299, 'Programmable Peg Drum Cylinder', 'Real Musical Chimes · Ages 8+', ['Music Machine']],
    ],
  },
  {
    brand: 'Melissa & Doug',
    mps: ['amazon-in', 'firstcry'],
    rating: 4.8,
    items: [
      ['Melissa & Doug Wooden 100-Piece Building Blocks Storage Set', 'Building Blocks', 'MD-481', 1799, 2299, '100 Solid Hardwood Blocks', '4 Colors · 9 Classic Shapes', ['100 Wood Blocks']],
      ['Melissa & Doug Slice & Bake Wooden Cookie Play Food Set', 'Dolls & Pretend Play', 'MD-4074', 1899, 2399, '12 Sliceable Velcro Cookies', 'Baking Sheet, Mitt & Spatula', ['28-Piece Set']],
      ['Melissa & Doug See & Spell Wooden Alphabet Learning Puzzle', 'Puzzles', 'MD-2940', 1699, 2199, '50 Wooden Letters + 8 Boards', 'Phonics & Spelling Ages 4–7', ['64-Piece Set']],
      ['Melissa & Doug Water Wow! 3-Pack Reusable Coloring Pads', 'Arts & Crafts', 'MD-9440', 1299, 1599, 'Mess-Free Refillable Water Pen', 'Dries Clear To Color Again', ['Animals/Safari/Vehicles']],
      ['Melissa & Doug Scoop & Serve Wooden Ice Cream Counter', 'Dolls & Pretend Play', 'MD-9286', 3999, 4999, '28-Piece Wooden Counter', 'Scooper Picks Up Scoops · 3+', ['28-Piece Counter']],
      ['Melissa & Doug Latches Wooden Sensory Fine-Motor Board', 'Infant & Toddler Toys', 'MD-3785', 1999, 2499, '6 Real Metal Locks & Doors', 'Builds Dexterity · Ages 3+', ['Wooden Board']],
      ['Melissa & Doug Deluxe Wooden Standing Double-Sided Art Easel', 'Arts & Crafts', 'MD-1282', 5999, 7499, 'Dry-Erase + Chalkboard + Paper Roll', 'Adjustable Height · Ages 3–8', ['Standing Easel']],
      ['Melissa & Doug Chunky Wooden Farm Animals Sound Puzzle', 'Puzzles', 'MD-3724', 1299, 1599, '8 Easy-Grasp Wooden Pieces', 'Stand-Up Figures · Ages 2+', ['Farm Puzzle']],
    ],
  },
  {
    brand: 'Rubik\'s',
    mps: ['amazon-in', 'flipkart', 'firstcry'],
    rating: 4.7,
    items: [
      ['Rubik\'s Original 3×3 Tile-Printed Speed-Smooth Cube', 'Puzzles', 'RBK-6063968', 599, 799, 'Zero Stickers · Smooth Core', '43 Quintillion Combinations', ['3×3 Classic']],
      ['Rubik\'s Speed Cube 3×3 Magnetic Pro Edition', 'Puzzles', 'RBK-6064120', 1199, 1499, 'Pre-Lubricated + Magnets', 'Ultra-Fast Corner Cutting', ['3×3 Magnetic']],
      ['Rubik\'s 2×2 Mini Pocket Brain Teaser Cube', 'Puzzles', 'RBK-6063970', 449, 599, 'Smooth Turning · Ages 8+', 'Ideal Beginner Travel Puzzle', ['2×2 Pocket']],
      ['Rubik\'s 4×4 Master Revenge Challenge Cube', 'Puzzles', 'RBK-6063972', 999, 1299, 'No Fixed Center Pieces', 'Advanced Cubing Challenge', ['4×4 Master']],
      ['Rubik\'s Pyramid Pyraminx Smooth Turning Puzzle', 'Puzzles', 'RBK-6064512', 699, 899, '4-Sided Tetrahedral Twist', 'Click-Lock Mechanism', ['Pyraminx']],
      ['Rubik\'s Race Head-to-Head 2-Player Sliding Strategy Game', 'Board Games', 'RBK-6063190', 1299, 1699, 'Fast Pattern-Matching Grid', 'Scrambler + 48 Colored Tiles', ['2-Player Game']],
      ['Rubik\'s Phantom Thermochromic Heat-Reveal 3×3 Cube', 'Puzzles', 'RBK-6064690', 1099, 1399, 'Touch Heat Reveals Colors', 'Fades Back To Black · Pro', ['Phantom 3×3']],
      ['Rubik\'s Perplexus Fusion 3×3 200-Barrier 3D Maze Sphere', 'Puzzles', 'RBK-6063410', 1699, 2199, 'Twist Cube + Roll Steel Ball', '200 Challenging 3D Obstacles', ['3D Maze']],
    ],
  },
  {
    brand: 'Spin Master',
    mps: ['amazon-in', 'firstcry', 'flipkart'],
    rating: 4.6,
    items: [
      ['Spin Master Kinetic Sand 907g Moldable Sensory Sand Box', 'Arts & Crafts', 'SPM-6052190', 999, 1299, '98% Natural Sand · Never Dries', 'Gluten & Casein Free · 3+', ['907g · Blue', '907g · Purple']],
      ['Spin Master PAW Patrol Chase Transforming Cruiser Vehicle', 'Action & Vehicles', 'SPM-6061804', 1199, 1499, 'Authentic Chase Figure Included', 'Working Wheels + Pop-Out Gear', ['Chase Cruiser']],
      ['Spin Master Rubik\'s & Perplexus Beast 100-Obstacle 3D Maze', 'Puzzles', 'SPM-6053145', 1499, 1899, '360° Gravity Maze Sphere', 'Develops Patience & Focus · 8+', ['Perplexus Beast']],
      ['Spin Master Monster Jam Official Grave Digger 1:15 RC Truck', 'Action & Vehicles', 'SPM-6044954', 3499, 4499, '2.4GHz USB Rechargeable RC', 'All-Terrain BKT Rubber Tires', ['1:15 Scale RC']],
      ['Spin Master Hedbanz Family Quick-Question Picture Guessing Game', 'Board Games', 'SPM-6063420', 899, 1199, '6 Headbands + 69 Picture Cards', 'Hilarious Family Party Game', ['2–6 Players']],
      ['Spin Master Hatchimals Alive Interactive Mystery Egg Playset', 'Dolls & Pretend Play', 'SPM-6067120', 1299, 1699, 'Water-Activated Self-Hatching', 'Includes Mini Figure & Bottle', ['Mystery Pack']],
      ['Spin Master Gabby\'s Dollhouse Purrfect 7-Room Interactive House', 'Dolls & Pretend Play', 'SPM-6060414', 6499, 7999, 'Cat-A-Vator + Sounds + Furniture', 'Includes Gabby & Pandy Paws', ['7-Room Dollhouse']],
      ['Spin Master Etch A Sketch Classic Red Mechanical Drawing Toy', 'Arts & Crafts', 'SPM-6059042', 1399, 1799, 'Zero Batteries · Shake To Erase', 'Iconic Dual-Knob Magic Screen', ['Classic Red']],
    ],
  },
  {
    brand: 'Bandai',
    mps: ['amazon-in', 'flipkart', 'tata-cliq'],
    rating: 4.8,
    items: [
      ['Bandai Tamagotchi Original Gen 2 Digital Virtual Pet', 'Action & Vehicles', 'BND-42910', 1899, 2299, 'Feed, Care & Play Mini-Game', 'Clip-On Keychain · Battery Included', ['Galaxy Shell', 'Pastel Sky']],
      ['Bandai Dragon Ball Super Dragon Stars Goku 6.5" Action Figure', 'Action & Vehicles', 'BND-36180', 1999, 2499, '16+ Points of Articulation', 'Interchangeable Battle Hands', ['Super Saiyan Goku']],
      ['Bandai Anime Heroes Naruto Uzumaki 6.5" Posable Action Figure', 'Action & Vehicles', 'BND-36901', 1899, 2399, '16 Articulated Joints + Kunai', 'Collector Window Packaging', ['Naruto Shippuden']],
      ['Bandai Gundam RX-78-2 Entry Grade 1/144 Snap-Fit Model Kit', 'Building Blocks', 'BND-5061024', 1299, 1699, 'Zero Glue · Zero Tools Needed', 'Precision Japanese Color Mold', ['1/144 Scale']],
      ['Bandai Anime Heroes One Piece Monkey D. Luffy 6.5" Figure', 'Action & Vehicles', 'BND-36931', 1899, 2399, 'Detailed Straw Hat & Hands', 'Display Ready · Ages 4+', ['Luffy']],
      ['Bandai Pokemon Select 6" Charizard Articulated Battle Figure', 'Action & Vehicles', 'BND-PKW2410', 2199, 2699, '15+ Points of Articulation', 'Transparent Flight Display Stand', ['Charizard']],
      ['Bandai Digimon Original Digital Monster 20th Virtual Pet', 'Action & Vehicles', 'BND-41850', 1999, 2499, 'Raise, Train & Dock-Battle', '100+ Unlockable Digimon', ['Classic Brick Grey']],
      ['Bandai Tamashii Nations Demon Slayer Tanjiro Collectible Figure', 'Action & Vehicles', 'BND-61420', 2499, 2999, 'Dynamic Water Breathing Pose', 'Official Collector Sculpt', ['Tanjiro']],
    ],
  },
  {
    brand: 'Simba',
    mps: ['amazon-in', 'firstcry', 'flipkart'],
    rating: 4.5,
    items: [
      ['Simba Majorette 5-Piece Premium Die-Cast Street Cars Gift Pack', 'Action & Vehicles', 'SMB-212053', 899, 1199, 'Licensed Metal Cars + Suspension', 'Opening Doors/Hoods · 1:64', ['5-Car Set']],
      ['Simba Steffi Love Rainbow Fashion Doll with Accessories', 'Dolls & Pretend Play', 'SMB-10573', 799, 1099, '29cm Posable Fashion Doll', 'Pastel Gown + Tiara & Bag', ['Rainbow Edition']],
      ['Simba Art & Fun Mega 42-Piece Creative Dough & Extruder Tub', 'Arts & Crafts', 'SMB-10632', 749, 999, 'Soft Safe Dough + 42 Tools', 'Sturdy Handle Storage Bucket', ['42-Piece Tub']],
      ['Simba Dickie Toys 30cm Light & Sound Fire Engine Rescue Truck', 'Action & Vehicles', 'SMB-20330', 1499, 1999, 'Working Water Squirt + Siren', 'Extending Ladder · Freewheel', ['30cm Fire Truck']],
      ['Simba ChiChi Love Plush Puppy with Stylish Carry Handbag', 'Dolls & Pretend Play', 'SMB-10589', 1599, 2099, '20cm Soft Plush Chihuahua', 'Coordinated Pastel Carry Bag', ['Pink Bag']],
      ['Simba ABC Musical Activity Tractor with Animal Sounds', 'Infant & Toddler Toys', 'SMB-10401', 1199, 1599, 'Lights, Melodies & 5 Animals', 'Rounded Edges · Ages 12m+', ['30cm Tractor']],
      ['Simba My Music World 37-Key Electronic Kids Keyboard', 'Learning Products', 'SMB-10683', 1699, 2299, '8 Rhythms, 8 Sounds & Demo', 'Record & Playback · Ages 4+', ['37-Key Keyboard']],
      ['Simba Dickie Toys RC Turbo Racer 1:16 Remote Control Car', 'Action & Vehicles', 'SMB-20111', 1999, 2599, '2.4GHz · Turbo Boost Mode', 'USB Rechargeable · 10 km/h', ['1:16 Red/Black']],
    ],
  },
];

export function buildToysGamesProducts(): CompactProductEntry[] {
  const out: CompactProductEntry[] = [];
  for (const group of TOYS_BRANDS) {
    for (let i = 0; i < group.items.length; i++) {
      const [name, subcategory, model, baseInr, mrpInr, specA, specB, variants] = group.items[i];
      out.push({
        brand: group.brand,
        category: 'Toys & Games',
        subcategory,
        name,
        model,
        baseInr,
        mrpInr,
        specs: {
          PlayDetails: specA,
          Highlight: specB,
          Safety: 'BIS / EN71 Non-Toxic Child-Safe Certified',
          Authenticity: '100% Official Licensed Brand Stock',
        },
        variants,
        marketplaces: group.mps,
        rating: Number(Math.min(4.9, Math.max(4.4, group.rating - (i % 3) * 0.05)).toFixed(1)),
        reviews: 340 + ((i + 1) * 489) % 8900,
        trending: i === 0 && ['LEGO', 'Hot Wheels', 'Barbie', 'Nerf', 'Hasbro Gaming', 'Mattel Games', 'Smartivity'].includes(group.brand),
      });
    }
  }
  return out;
}
