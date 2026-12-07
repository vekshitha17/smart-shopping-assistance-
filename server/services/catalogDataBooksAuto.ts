import type { CompactProductEntry } from './catalogDataElectronics';

interface BooksAutoBrandConfig {
  brand: string;
  category: 'Books & Stationery' | 'Automotive';
  mps: [string, string, string?];
  rating: number;
  items: Array<[string, string, string, number, number, string, string, string[]]>;
}

const BOOKS_AUTO_BRANDS: BooksAutoBrandConfig[] = [
  {
    brand: 'Penguin',
    category: 'Books & Stationery',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.8,
    items: [
      ['Sapiens: A Brief History of Humankind by Yuval Noah Harari', 'Novels', 'PNG-9780099590088', 499, 699, 'Yuval Noah Harari · 512 Pages', 'International Bestseller Paperback', ['Paperback', 'Hardcover']],
      ['Ikigai: The Japanese Secret to a Long and Happy Life', 'Novels', 'PNG-9781786330895', 349, 550, 'Héctor García & Francesc Miralles', 'Hardcover Gift Edition · 208 Pages', ['Hardcover']],
      ['Deep Work: Rules for Focused Success in a Distracted World', 'Novels', 'PNG-9780349413686', 329, 499, 'Cal Newport · 304 Pages', 'Essential Productivity Guide', ['Paperback']],
      ['The Alchemist by Paulo Coelho (Collector Anniversary Edition)', 'Novels', 'PNG-9788172234980', 259, 399, 'Paulo Coelho · 172 Pages', 'Timeless Inspirational Fiction', ['Paperback']],
      ['Thinking, Fast and Slow by Daniel Kahneman', 'Academic Books', 'PNG-9780141033570', 449, 699, 'Nobel Laureate · 512 Pages', 'Behavioral Economics Classic', ['Paperback']],
      ['Zero to One: Notes on Startups by Peter Thiel', 'Novels', 'PNG-9780753555194', 399, 599, 'Peter Thiel & Blake Masters', 'Startup Innovation Playbook', ['Paperback']],
      ['The Power of Your Subconscious Mind by Joseph Murphy', 'Novels', 'PNG-9788194790839', 149, 250, 'Joseph Murphy · 272 Pages', 'Self-Mastery Bestseller', ['Paperback']],
    ],
  },
  {
    brand: 'HarperCollins',
    category: 'Books & Stationery',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.7,
    items: [
      ['The Subtle Art of Not Giving a F*ck by Mark Manson', 'Novels', 'HC-9780062641540', 349, 499, 'Mark Manson · 224 Pages', 'Counterintuitive Guide To Living', ['Paperback']],
      ['To Kill a Mockingbird by Harper Lee (Classic Paperback)', 'Novels', 'HC-9780099549482', 299, 399, 'Pulitzer Prize Winner · 320 Pages', 'Modern Literary Masterpiece', ['Paperback']],
      ['The Kite Runner by Khaled Hosseini', 'Novels', 'HC-9781408850251', 399, 599, 'Khaled Hosseini · 352 Pages', 'Unforgettable Story Of Friendship', ['Paperback']],
      ['Good to Great: Why Some Companies Make the Leap by Jim Collins', 'Academic Books', 'HC-9780712676090', 549, 799, 'Jim Collins · 320 Pages', 'Business Leadership Classic', ['Paperback']],
      ['The Chronicles of Narnia 7-Book Complete Box Set', 'Novels', 'HC-9780064471190', 1799, 2499, 'C.S. Lewis · 7 Illustrated Volumes', 'Collector Slipcase Box Set', ['7-Book Box Set']],
      ['India After Gandhi: History of the World\'s Largest Democracy', 'Academic Books', 'HC-9789382616979', 649, 899, 'Ramachandra Guha · 944 Pages', 'Updated 3rd Revised Edition', ['Paperback']],
      ['The Mountain Is You: Transforming Self-Sabotage by Brianna Wiest', 'Novels', 'HC-9781949759228', 299, 450, 'Brianna Wiest · 248 Pages', 'Emotional Intelligence & Growth', ['Paperback']],
    ],
  },
  {
    brand: 'Bloomsbury',
    category: 'Books & Stationery',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.8,
    items: [
      ['Harry Potter Complete 7-Book Children\'s Paperback Box Set', 'Novels', 'BLM-9781408856772', 2699, 4500, 'J.K. Rowling · 7 Complete Novels', 'Official Bloomsbury UK Slipcase', ['7-Book Box Set']],
      ['Harry Potter and the Philosopher\'s Stone Illustrated Edition', 'Novels', 'BLM-9781408845646', 1199, 1799, 'Full-Color Jim Kay Art · Hardcover', 'Collector Keepsake Gift Book', ['Illustrated Hardcover']],
      ['A Thousand Splendid Suns by Khaled Hosseini', 'Novels', 'BLM-9781408844441', 399, 599, 'Khaled Hosseini · 432 Pages', 'Internationally Acclaimed Fiction', ['Paperback']],
      ['The Song of Achilles by Madeline Miller (Orange Prize Winner)', 'Novels', 'BLM-9781408891384', 379, 550, 'Madeline Miller · 384 Pages', 'Mythological Modern Classic', ['Paperback']],
      ['Circe by Madeline Miller (Bestselling Greek Mythology Novel)', 'Novels', 'BLM-9781408890042', 399, 599, 'Madeline Miller · 400 Pages', 'Empowering Literary Fantasy', ['Paperback']],
      ['Silk Roads: A New History of the World by Peter Frankopan', 'Academic Books', 'BLM-9781408839997', 499, 699, 'Peter Frankopan · 672 Pages', 'Reimagined Global History', ['Paperback']],
      ['The Anarchy: Relentless Rise of the East India Company', 'Academic Books', 'BLM-9781526618504', 549, 799, 'William Dalrymple · 576 Pages', 'Acclaimed Historical Narrative', ['Paperback']],
    ],
  },
  {
    brand: 'O\'Reilly',
    category: 'Books & Stationery',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.9,
    items: [
      ['Designing Data-Intensive Applications by Martin Kleppmann', 'Academic Books', 'ORL-9789352135240', 1699, 2150, 'Martin Kleppmann · 616 Pages', 'Distributed Systems Industry Bible', ['Paperback']],
      ['Hands-On Machine Learning with Scikit-Learn, Keras & TensorFlow', 'Academic Books', 'ORL-9789355421982', 1999, 2550, 'Aurélien Géron · 3rd Edition', 'Full-Color Practical Deep Learning', ['3rd Edition']],
      ['Fluent Python: Clear, Concise, and Effective Programming (2nd Ed)', 'Academic Books', 'ORL-9789355420312', 2199, 2750, 'Luciano Ramalho · 1012 Pages', 'Advanced Idiomatic Python 3', ['2nd Edition']],
      ['Head First Design Patterns: Building Extensible OO Software', 'Academic Books', 'ORL-9789385889752', 1499, 1950, 'Eric Freeman & Elisabeth Robson', 'Visual Brain-Friendly Architecture', ['2nd Edition']],
      ['System Design Interview: An Insider\'s Guide (Volumes 1 & 2)', 'Competitive Exam Books', 'ORL-9781736049112', 2299, 2899, 'Alex Xu · Complete Dual Set', 'Tech Interview Prep Blueprint', ['2-Book Set']],
      ['AI Engineering: Building Applications with Foundation Models', 'Academic Books', 'ORL-9789355429803', 1899, 2350, 'Chip Huyen · Latest Edition', 'Production LLM & RAG Systems', ['Paperback']],
      ['Learning SQL: Generate, Manipulate, and Retrieve Data (3rd Ed)', 'Academic Books', 'ORL-9789352139873', 1199, 1550, 'Alan Beaulieu · 384 Pages', 'MySQL, PostgreSQL & Analytics', ['3rd Edition']],
    ],
  },
  {
    brand: 'Pearson',
    category: 'Books & Stationery',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.7,
    items: [
      ['Introduction to Algorithms (CLRS 4th Edition, Indian Reprint)', 'Academic Books', 'PRS-9780262046305', 1499, 1899, 'Cormen, Leiserson, Rivest, Stein', 'Gold Standard CS Algorithms Text', ['4th Edition']],
      ['Operating System Concepts (10th Edition) by Silberschatz', 'Academic Books', 'PRS-9788126554270', 1099, 1399, 'Silberschatz, Galvin & Gagne', 'University Core Systems Reference', ['10th Edition']],
      ['Computer Networking: A Top-Down Approach (8th Edition)', 'Academic Books', 'PRS-9789356061316', 999, 1299, 'Kurose & Ross · 864 Pages', 'TCP/IP, HTTP & Cloud Networks', ['8th Edition']],
      ['Indian Polity for Civil Services & State PSC (7th Edition)', 'Competitive Exam Books', 'PRS-9789355325341', 749, 995, 'M. Laxmikanth · Updated Edition', '#1 UPSC Prelims & Mains Essential', ['7th Edition']],
      ['Clean Code: A Handbook of Agile Software Craftsmanship', 'Academic Books', 'PRS-9780132350884', 1899, 2450, 'Robert C. Martin · 464 Pages', 'Readable Maintainable Code Guide', ['Paperback']],
      ['Quantitative Aptitude for Competitive Examinations', 'Competitive Exam Books', 'PRS-9789353944124', 649, 825, 'R.S. Aggarwal · 2500+ Problems', 'SSC, Banking, CAT & Railways', ['Revised Edition']],
      ['Database System Concepts (7th Edition) by Korth', 'Academic Books', 'PRS-9789390727506', 1049, 1350, 'Silberschatz, Korth & Sudarshan', 'Relational, SQL & NoSQL Theory', ['7th Edition']],
    ],
  },
  {
    brand: 'Arihant',
    category: 'Books & Stationery',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.6,
    items: [
      ['Arihant Skills in Mathematics JEE Main & Advanced (7-Book Set)', 'Competitive Exam Books', 'ARH-MATH-7B', 2499, 3290, 'Amit M. Agarwal & S.K. Goyal', 'Complete Calculus, Algebra & Vectors', ['7-Book Complete Set']],
      ['Arihant Objective NCERT at Your Fingertips NEET Biology', 'Competitive Exam Books', 'ARH-NEET-BIO', 649, 850, 'Line-by-Line NCERT MCQs + PYQs', 'High-Yield Diagrams & Notes', ['Latest Edition']],
      ['Arihant General Knowledge 2026 Encyclopedia by Manohar Pandey', 'Competitive Exam Books', 'ARH-GK-2026', 249, 325, 'History, Polity, Economy & Science', 'UPSC, SSC & State PSC Ready', ['Paperback']],
      ['Arihant Fast Track Objective Arithmetic by Rajesh Verma', 'Competitive Exam Books', 'ARH-FTOA-01', 449, 595, 'Shortcut Tricks + 4000+ MCQs', 'CAT, CDS, SSC CGL & Banking', ['Latest Edition']],
      ['Arihant All-in-One Class 12 CBSE Physics, Chemistry, Maths Set', 'Academic Books', 'ARH-CBSE-12', 1399, 1785, 'NCERT Theory + Sample Papers', 'Board Exam Complete Study Pack', ['3-Book Combo']],
      ['Arihant 47 Years IIT-JEE Physics, Chemistry, Maths Solved Papers', 'Competitive Exam Books', 'ARH-47YR-3B', 1199, 1590, 'Chapterwise Topicwise PYQs', '1978–2025 Detailed Solutions', ['3-Book Set']],
      ['Arihant Wren & Martin Style Objective General English', 'Competitive Exam Books', 'ARH-OGE-01', 279, 365, 'S.P. Bakshi · Grammar & Vocab', '10,000+ Practice Exercises', ['Paperback']],
    ],
  },
  {
    brand: 'Oswaal',
    category: 'Books & Stationery',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.7,
    items: [
      ['Oswaal CBSE Class 10 Question Bank 4-Book Core Bundle', 'Academic Books', 'OSW-CB10-4B', 1799, 2396, 'Maths, Science, English, Social', 'Mind Maps + Topper Answers', ['4-Book Bundle']],
      ['Oswaal CBSE Class 12 Sample Question Papers PCM Combo', 'Academic Books', 'OSW-CB12-3B', 899, 1197, '10 Solved Papers Per Subject', 'Latest CBSE Blueprint + Tips', ['3-Book Combo']],
      ['Oswaal NEET UG 37 Years Solved Papers PCB Complete Set', 'Competitive Exam Books', 'OSW-NEET-3B', 1299, 1697, 'Physics, Chemistry & Biology', 'Mnemonics + Concept Videos', ['3-Book Set']],
      ['Oswaal JEE Main 15 Mock Test Papers with Detailed Analysis', 'Competitive Exam Books', 'OSW-JEE-15M', 549, 699, 'Latest NTA Pattern Mock Tests', 'Time Management & Trend Charts', ['Paperback']],
      ['Oswaal UPSC CSE 30 Years Topic-Wise Prelims Solved Papers', 'Competitive Exam Books', 'OSW-UPSC-30', 599, 799, 'GS Paper 1 + CSAT Explanations', '100% Verified Official Answer Keys', ['Paperback']],
      ['Oswaal CAT 26 Years Chapter-Wise & Topic-Wise Solved Papers', 'Competitive Exam Books', 'OSW-CAT-26', 699, 899, 'VARC, DILR & QA Complete', '1999–2024 Authentic Solutions', ['Paperback']],
      ['Oswaal One For All Olympiads Class 5 Workbook Set (4 Books)', 'Academic Books', 'OSW-OLY-5', 799, 1049, 'IMO, NSO, IEO & Reasoning', 'Level 1 & Level 2 Practice', ['4-Book Set']],
    ],
  },
  {
    brand: 'Classmate',
    category: 'Books & Stationery',
    mps: ['amazon-in', 'flipkart', 'bigbasket'],
    rating: 4.7,
    items: [
      ['Classmate Pulse 6-Subject Spiral Notebook (300 Pages, Pack of 3)', 'Stationery', 'CLM-PLS-3P', 495, 570, 'Single-Line Unbleached Bright Paper', 'Removable Subject Dividers', ['Pack of 3 · A4']],
      ['Classmate Longbook Unruled/Single Line Notebook (172 Pages × 12)', 'Stationery', 'CLM-LNG-12P', 699, 840, 'Eco-Friendly Elemental Chlorine Free', 'Smooth Zero-Bleed 60gsm Pages', ['Pack of 12']],
      ['Classmate Octane Colourburst Gel Pens (Pack of 10 Vibrant Shades)', 'Stationery', 'CLM-OCT-10P', 129, 150, 'Japanese Waterproof Pigment Ink', 'Ergonomic Grip · Smooth Flow', ['10-Color Pack']],
      ['Classmate Asteroid Mathematical Precision Geometry Box', 'Stationery', 'CLM-AST-GB', 249, 295, 'Die-Cast Self-Centering Compass', 'Double-Sided Tray · Shatterproof', ['1 Geometry Box']],
      ['Classmate Hook Ballpoint Pens Low-Viscosity Blue (Pack of 25)', 'Stationery', 'CLM-HK-25P', 165, 200, '0.7mm Precision Swiss Tip', 'Smudge-Free Rapid Dry Ink', ['25 Blue Pens']],
      ['Classmate Drawing Book 40 Pages Heavy 140gsm (Pack of 6)', 'Stationery', 'CLM-DRW-6P', 279, 330, 'Thick Artist-Grade Acid-Free Sheet', 'Suitable For Crayons & Watercolors', ['Pack of 6']],
      ['Classmate Spin Ballpoint Executive Pen Gift Set (Pack of 5)', 'Stationery', 'CLM-SPN-5P', 149, 175, 'Smooth Click Retractable', 'Soft Rubberized Writing Grip', ['5 Blue Pens']],
    ],
  },
  {
    brand: 'Faber-Castell',
    category: 'Books & Stationery',
    mps: ['amazon-in', 'flipkart', 'firstcry'],
    rating: 4.8,
    items: [
      ['Faber-Castell Polychromos Artists\' Colour Pencils Tin (36 Shades)', 'Stationery', 'FC-110036', 4999, 5950, 'Made in Germany · Oil-Based Lead', 'Water-Resistant Smudge-Proof', ['36-Color Metal Tin']],
      ['Faber-Castell Pitt Artist Brush Pens Wallet (12 India Ink Shades)', 'Stationery', 'FC-167115', 2299, 2750, 'Pigmented Waterproof India Ink', 'Flexible Brush Nib · Odorless', ['12-Pen Studio Set']],
      ['Faber-Castell Classic Colour Pencils (48 Shades + Sharpener)', 'Stationery', 'FC-115858', 549, 675, 'SV Break-Resistant Bonding', 'FSC Certified Sustainable Wood', ['48-Color Pack']],
      ['Faber-Castell Textliner 46 Pastel Highlighters (Wallet of 8)', 'Stationery', 'FC-154681', 399, 480, 'Water-Based Universal Ink', '3 Line Widths: 1, 2 & 5mm', ['8 Pastel Shades']],
      ['Faber-Castell Connector Sketch Pens Suitcase Box (50 Shades)', 'Stationery', 'FC-155550', 349, 425, 'Washable Water-Based Ink', 'Connectable Caps Build Shapes', ['50-Color Case']],
      ['Faber-Castell Goldfaber Graphite Sketching Pencil Tin (12 Grades)', 'Stationery', 'FC-114000', 899, 1099, '6B to 4H Artist Grades', 'Smooth Consistent Tone · Germany', ['12-Pencil Tin']],
      ['Faber-Castell Dust-Free Vinyl Erasers Value Box (Pack of 20)', 'Stationery', 'FC-187120', 189, 240, 'Rolls Dust Into Single Strip', 'Phthalate-Free Safe Rubber', ['Pack of 20']],
    ],
  },
  {
    brand: 'Staedtler',
    category: 'Books & Stationery',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.8,
    items: [
      ['Staedtler Triplus Fineliner 0.3mm Ergonomic Pens (20 Colors)', 'Stationery', 'STD-334-SB20', 1299, 1599, 'Dry-Safe Ink (Days Uncapped)', 'Triangular Anti-Fatigue Barrel', ['20-Color Stand Box']],
      ['Staedtler Mars Lumograph Professional Drawing Pencils (12 Tin)', 'Stationery', 'STD-100-G12', 1199, 1450, 'Made in Germany · 8B to 2H', 'Super-Bonded Break Resistant', ['12-Pencil Metal Tin']],
      ['Staedtler Pigment Liner Technical Architecture Pens (6 Widths)', 'Stationery', 'STD-308-SB6', 849, 1050, '0.05mm to 0.8mm Waterproof', 'Lightfast Document-Proof Ink', ['6-Pen Set · Black']],
      ['Staedtler Luna Aquarell Watercolour Pencils (48 Shades + Brush)', 'Stationery', 'STD-137-C48', 1149, 1399, 'Rich Water-Soluble Pigments', 'Includes #4 Brush + Sharpener', ['48-Color Pack']],
      ['Staedtler Mars Plastic Combi High-Precision Drafting Erasers (4)', 'Stationery', 'STD-526-50', 349, 420, 'Minimal Crumbling · Germany', 'Phthalate & Latex Free', ['Pack of 4']],
      ['Staedtler Noris Club 144 Classic Colouring Pencils (36 Pack)', 'Stationery', 'STD-144-NC36', 699, 850, 'A-B-S White Protective Core', '30% More Break Resistant', ['36-Color Pack']],
      ['Staedtler Mars 551 Precision Comfort Geometry Compass Set', 'Stationery', 'STD-551-01', 1299, 1599, 'Micro-Adjustment Center Wheel', 'Extension Bar up to 340mm', ['Hard Case Set']],
    ],
  },
  {
    brand: 'Parker',
    category: 'Books & Stationery',
    mps: ['amazon-in', 'flipkart', 'tata-cliq'],
    rating: 4.7,
    items: [
      ['Parker IM Matte Black Gold Trim Executive Fountain Pen', 'Office Supplies', 'PRK-1931651', 2199, 2650, 'Durable Stainless Steel Nib', 'Quink Blue Cartridge + Gift Box', ['Matte Black GT']],
      ['Parker Vector Standard Calligraphy 3-Nib Fountain Pen Set', 'Stationery', 'PRK-90000142', 499, 600, 'Fine, Medium & Broad Nibs', 'Includes 2 Quink Ink Cartridges', ['3-Nib Gift Kit']],
      ['Parker Sonnet Matte Black Lacquer Chrome Trim Rollerball Pen', 'Office Supplies', 'PRK-1950881', 5999, 7200, 'Hand-Assembled French Craft', 'Fine Rollerball Luxury Box', ['Matte Black CT']],
      ['Parker Frontier Stainless Steel Gold Trim Ballpoint Pen', 'Office Supplies', 'PRK-90000118', 599, 750, 'Brushed Steel + Quinkflow', 'Weighted Balanced Executive Grip', ['Silver/Gold Trim']],
      ['Parker Classic Gold Plated Matte Black Ballpoint Gift Pen', 'Office Supplies', 'PRK-90000105', 449, 550, '23K Gold Plated Clip Trim', 'Smooth Retractable Click', ['Matte Black Gold']],
      ['Parker Quinkflow Genuine Ballpoint Refills (Pack of 5, Blue)', 'Office Supplies', 'PRK-RFL-5P', 499, 600, 'ISO 12757-2 Archival Ink', 'Smooth Skip-Free Medium Tip', ['5 Blue Refills']],
      ['Parker Aster Matte Black Chrome Trim Rollerball Pen', 'Office Supplies', 'PRK-90000190', 849, 1050, 'Sculpted Lacquer Barrel', 'Signature Presentation Box', ['Matte Black CT']],
    ],
  },
  {
    brand: 'Pilot',
    category: 'Books & Stationery',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.8,
    items: [
      ['Pilot V7 Hi-Tecpoint Pure Liquid Ink Rollerball (Pack of 6)', 'Stationery', 'PLT-V7-6P', 399, 450, '0.7mm Precision Needle Point', 'Visible Ink Window · Smooth', ['6 Blue Pens', '6 Black Pens']],
      ['Pilot V5 Hi-Tecpoint 0.5mm Extra-Fine Rollerball (Pack of 6)', 'Stationery', 'PLT-V5-6P', 399, 450, '0.5mm Crisp Micro-Writing', 'Consistent Ink Flow Regulator', ['6 Black Pens']],
      ['Pilot Metropolitan MR Animal Collection Fine Fountain Pen', 'Office Supplies', 'PLT-MR-BLK', 1599, 1850, 'Brass Barrel + Japanese Steel Nib', 'Includes Converter & Cartridge', ['Matte Black · Fine']],
      ['Pilot Frixion Clicker 0.7mm Erasable Gel Pens (Pack of 4)', 'Stationery', 'PLT-FRX-4P', 499, 580, 'Thermo-Sensitive Erasable Ink', 'Write, Erase & Rewrite Cleanly', ['4 Assorted Colors']],
      ['Pilot G2 0.7mm Retractable Gel Ink Rollerball (Pack of 5)', 'Stationery', 'PLT-G2-5P', 475, 550, 'Archival Acid-Free Gel Ink', 'Contoured Latex-Free Cushion Grip', ['5 Black Pens']],
      ['Pilot Kakuno Clear Demonstrator Beginner Fountain Pen (Fine)', 'Stationery', 'PLT-KKN-F', 999, 1150, 'Hexagonal Grip + Smiley Nib', 'Ideal For Students & Journals', ['Transparent Clear · Fine']],
      ['Pilot V-Board Master Refillable Whiteboard Markers (Pack of 5)', 'Office Supplies', 'PLT-VBM-5P', 475, 550, 'Vivid Liquid Ink · Cartridge', 'Erases Cleanly Without Ghosting', ['5 Assorted Colors']],
    ],
  },
  {
    brand: 'Camlin',
    category: 'Books & Stationery',
    mps: ['amazon-in', 'flipkart', 'bigbasket'],
    rating: 4.6,
    items: [
      ['Camlin Kokuyo Artists\' Watercolour Tubes Studio Set (24 Shades)', 'Stationery', 'CML-AWC-24', 549, 650, 'High Pigment Transparency', '24 × 5ml Artist-Grade Tubes', ['24-Color Studio']],
      ['Camlin Kokuyo Fabrica Acrylic Paint Set (10 Shades × 15ml)', 'Stationery', 'CML-ACR-10', 225, 275, 'Waterproof Permanent Finish', 'Canvas, Wood, Fabric & Paper', ['10-Color Pack']],
      ['Camlin Kokuyo Brush Pens Flexible Calligraphy Set (24 Shades)', 'Stationery', 'CML-BRP-24', 379, 450, 'Watercolor Effect Blending', 'Flexible Durable Nylon Nib', ['24-Color Wallet']],
      ['Camlin Kokuyo Oil Pastels Artists\' Box (50 Rich Shades)', 'Stationery', 'CML-OPL-50', 219, 260, 'Smooth Creamy Blending', 'Includes Scraping Tool', ['50-Shade Box']],
      ['Camlin Kokuyo Student Geometry Box + Mechanical Pencil Kit', 'Stationery', 'CML-SCH-01', 199, 240, 'Precision Scale & Divider', 'Durable Metal Hinged Tin', ['Complete Kit']],
      ['Camlin Kokuyo Stretched Cotton Artist Canvas Board (12×16", 4P)', 'Stationery', 'CML-CNV-4P', 449, 540, '100% Double-Primed Acid-Free', 'Ready For Oil & Acrylics', ['4 × (12×16 Inch)']],
      ['Camlin Kokuyo Whiteboard Marker Ink + 4 Markers Office Pack', 'Office Supplies', 'CML-WBM-4P', 189, 230, 'Low-Odor Bright Pigments', 'Bullet Tip Smooth Glide', ['4 Markers + Refill']],
    ],
  },
  {
    brand: 'Moleskine',
    category: 'Books & Stationery',
    mps: ['amazon-in', 'tata-cliq', 'flipkart'],
    rating: 4.8,
    items: [
      ['Moleskine Classic Large Hardcover Dotted Bullet Journal (240p)', 'Stationery', 'MLS-QP060DT', 1949, 2450, '70gsm Acid-Free Ivory Paper', 'Lay-Flat Binding + Elastic Band', ['Large · Myrtle Green', 'Large · Black']],
      ['Moleskine Classic Pocket Soft Cover Ruled Notebook (192p)', 'Stationery', 'MLS-QP612', 1399, 1750, '9 × 14 cm Pocket Companion', 'Rounded Corners + Inner Pocket', ['Pocket · Sapphire Blue']],
      ['Moleskine Art Collection A4 Heavyweight Sketchbook (104p)', 'Stationery', 'MLS-ART-A4', 2499, 2999, '165gsm Thick Sketch Paper', 'Zero Bleed For Ink & Charcoal', ['A4 · Hardcover Black']],
      ['Moleskine 12-Month Weekly Planner Hardcover Large', 'Office Supplies', 'MLS-PLN-L', 1999, 2499, 'Week on Left + Notes on Right', 'Ribbon Bookmark + Stickers', ['Large · Scarlet Red']],
      ['Moleskine Cahier Kraft Journal Set of 3 (Large, Ruled)', 'Stationery', 'MLS-CAH-3P', 1299, 1599, 'Visible Singer-Stitched Spine', 'Last 16 Sheets Detachable', ['3-Pack · Kraft Brown']],
      ['Moleskine Classic Pro Notebook Structured Project Layout', 'Office Supplies', 'MLS-PRO-L', 2199, 2699, 'Numbered Pages + Action Boxes', 'Built For Meeting Minutes', ['Large · Slate Black']],
      ['Moleskine Kaweco Collaboration Fine Fountain Pen Gift Set', 'Office Supplies', 'MLS-KW-FP', 2799, 3299, 'ABS Minimalist Body + Gold Nib', 'Includes 6 Ink Cartridges', ['Black · Fine Nib']],
    ],
  },
  {
    brand: 'Post-it',
    category: 'Books & Stationery',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.8,
    items: [
      ['Post-it Super Sticky Notes 3×3" Rio de Janeiro Collection (12 Pads)', 'Office Supplies', 'PST-654-12SS', 649, 825, '2x Sticking Power · Repositionable', '90 Sheets/Pad · Vertical Walls', ['12 Pads (1080 Sheets)']],
      ['Post-it Page Markers & Index Flags Assorted Brights (500 Flags)', 'Office Supplies', 'PST-670-500', 279, 350, 'Writeable Semi-Transparent Tabs', 'Removes Cleanly Zero Residue', ['500 Index Tabs']],
      ['Post-it Original Canary Yellow Sticky Notes Cube (3×3", 450 Sheets)', 'Office Supplies', 'PST-2051-C', 329, 399, 'Recyclable PEFC Paper', 'Classic Desk Organization Cube', ['450 Sheets']],
      ['Post-it Pop-Up Accordion Desk Dispenser + 6 Refill Pads', 'Office Supplies', 'PST-DS330-6', 799, 999, 'Weighted One-Hand Dispenser', 'Includes 6 Pop-Up Sticky Pads', ['Black/Clear + 6 Pads']],
      ['Post-it Super Sticky Lined Meeting Notes 4×6" (Pack of 4 Pads)', 'Office Supplies', 'PST-660-4SS', 499, 625, 'Ruled Lines For Action Lists', 'Sticks Securely To Monitors', ['4 Pads · 4×6"']],
      ['Post-it Self-Stick Tabletop Presentation Easel Pad (20 Sheets)', 'Office Supplies', 'PST-563R', 1699, 2099, '20×23" Bleed-Resistant Paper', 'Built-In Dry-Erase Easel Stand', ['20×23" · 20 Sheets']],
      ['Post-it Filing Tabs Durable Heavy-Duty 2-Inch (Pack of 48)', 'Office Supplies', 'PST-686-48', 399, 495, 'Thick Rigid Writeable Tabs', 'Organize Binders & Textbooks', ['48 Assorted Tabs']],
    ],
  },
  {
    brand: 'Doms',
    category: 'Books & Stationery',
    mps: ['amazon-in', 'flipkart', 'bigbasket'],
    rating: 4.6,
    items: [
      ['DOMS Art Strokes Mega Creative Gift Kit (16 Art Products)', 'Stationery', 'DMS-ART-16', 549, 699, 'Watercolors, Pastels, Sketch Pens', 'Complete Student Gift Briefcase', ['16-Item Kit']],
      ['DOMS Brush Pens Super Soft Tip Water-Based (14 Shades)', 'Stationery', 'DMS-BRP-14', 179, 220, '12 Colors + Silver + Metallic', 'Smooth Hand-Lettering Control', ['14-Shade Pack']],
      ['DOMS Groove Super Dark Pencils Jar (Pack of 50 + Sharpeners)', 'Stationery', 'DMS-GRV-50', 299, 360, 'Ergonomic Triangular Grip', 'Super Dark Break-Resistant Core', ['50-Pencil Jar']],
      ['DOMS Painting Kit Watercolour Cakes + 24 Oil Pastels Combo', 'Stationery', 'DMS-PNT-01', 279, 340, 'Non-Toxic Child-Safe EN71', 'Includes Artist Brush & Palette', ['Combo Pack']],
      ['DOMS Inxon Fountain Pen with 3 Jumbo Ink Cartridges (Pack of 3)', 'Stationery', 'DMS-INX-3P', 169, 210, 'Iridium-Tipped Smooth Nib', 'Soft Grip For School Exams', ['Pack of 3']],
      ['DOMS Non-Dust Soft Jumbo Erasers Value Pack (Pack of 20)', 'Stationery', 'DMS-ERS-20', 99, 120, 'Clean Smudge-Free Erasing', 'Phthalate-Free Safe Formula', ['20 Erasers']],
      ['DOMS Geometrix Precision Pro Compass & Divider Box', 'Stationery', 'DMS-GEO-01', 159, 195, 'Rust-Resistant Metal Divider', 'Transparent Anti-Fade Scales', ['Geometry Box']],
    ],
  },
  // ==================== AUTOMOTIVE (8 BRANDS × 4 = 32 PRODUCTS) ====================
  {
    brand: '70mai',
    category: 'Automotive',
    mps: ['amazon-in', 'flipkart', 'croma'],
    rating: 4.7,
    items: [
      ['70mai Pro Plus+ A500S Dual-Channel 2.7K Car Dash Cam', 'Car Accessories', '70M-A500S-D', 11499, 15999, 'Sony IMX335 + Built-In GPS', 'ADAS + 140° Wide Angle + Wi-Fi', ['Front + Rear']],
      ['70mai M300 1296P QHD Compact Night-Vision Dash Cam', 'Car Accessories', '70M-M300-BLK', 4799, 6999, '3D Noise Reduction + WDR', '24H Parking Surveillance Ready', ['Dark Grey']],
      ['70mai Air Compressor Lite Portable 12V Digital Tire Inflator', 'Car Accessories', '70M-TP03', 2499, 3499, 'Auto-Stop Preset · 160 PSI', 'Compact Fits In Glovebox', ['12V Digital']],
      ['70mai Hardwire Kit UP03 USB-C for 24H Parking Mode', 'Car Accessories', '70M-UP03', 1499, 1999, 'Low-Voltage Battery Cutoff', 'Enables Time-Lapse Parking', ['USB-C Kit']],
    ],
  },
  {
    brand: 'Qubo',
    category: 'Automotive',
    mps: ['amazon-in', 'flipkart', 'reliance-digital'],
    rating: 4.5,
    items: [
      ['Qubo Car Dashcam Pro X 3MP Full HD with Supercapacitor', 'Car Accessories', 'QB-HCA04', 4490, 6990, 'Built For Indian 65°C Heat', 'Wi-Fi App + G-Sensor Loop', ['Front 3MP']],
      ['Qubo Smart Tyre Inflator Cordless Rechargeable Air Pump', 'Car Accessories', 'QB-TI-01', 2790, 4490, '4000mAh Cordless + Powerbank', 'Car, Bike, Cycle & Ball Modes', ['Matte Black']],
      ['Qubo Car Air Purifier HEPA H13 Cup-Holder Negative Ion', 'Car Accessories', 'QB-CAP-01', 3490, 4990, 'True HEPA H13 + PM2.5 Sensor', 'Fits Standard Car Cupholder', ['Space Grey']],
      ['Qubo Wireless CarPlay & Android Auto Plug-N-Play Adapter', 'Car Accessories', 'QB-WCA-01', 3990, 5990, '5GHz Fast Auto-Connect', 'Converts Wired Car Screen', ['USB-A/C']],
    ],
  },
  {
    brand: 'Michelin',
    category: 'Automotive',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.7,
    items: [
      ['Michelin 12314 Cordless Rechargeable Digital Tyre Inflator', 'Car Accessories', 'MCH-12314', 4999, 6499, 'Li-Ion Cordless + USB-C', '150 PSI Preset Auto Shut-Off', ['Cordless Pro']],
      ['Michelin Cyclonic Wet & Dry 12V High-Suction Car Vacuum', 'Vehicle Care', 'MCH-VAC-12V', 2999, 3999, 'Double-Action Washable HEPA', '3.5m Cord + Crevice Tools', ['Blue/Black']],
      ['Michelin Stealth Ultra Hybrid All-Weather Wiper Blade (22")', 'Car Accessories', 'MCH-WPR-22', 949, 1299, 'Smart-Flex Dual-Curve Frame', 'EZ-Lok Universal Clip', ['22-Inch Single']],
      ['Michelin Digital High-Precision Tyre Pressure & Tread Gauge', 'Car Accessories', 'MCH-TPG-01', 1199, 1599, '±1% PSI/BAR/kPa Accuracy', 'LED Nozzle Light For Night', ['Blue/Black']],
    ],
  },
  {
    brand: '3M',
    category: 'Automotive',
    mps: ['amazon-in', 'flipkart', 'jiomart'],
    rating: 4.6,
    items: [
      ['3M Specialty Cream Wax Deep Gloss Car Paint Polish (220g)', 'Vehicle Care', '3M-CRW-220', 499, 625, 'Carnauba + Polymer Sealant', 'UV Protection & Hydrophobic', ['220g Bottle']],
      ['3M Car Wash Shampoo High-Foam pH Neutral Concentrate (1L)', 'Vehicle Care', '3M-SHM-1L', 599, 750, 'Safe On Ceramic & Wax Coats', 'Cuts Road Grime Gently', ['1 Litre Bottle']],
      ['3M Auto Specialty Dashboard Dresser Non-Greasy Matte (250ml)', 'Vehicle Care', '3M-DSH-250', 419, 520, 'Anti-Static UV Interior Shield', 'Restores Factory Satin Sheen', ['250ml Spray']],
      ['3M Scotch-Brite Edgeless 380 GSM Microfiber Car Cloths (3-Pack)', 'Vehicle Care', '3M-MFC-3P', 399, 525, 'Scratch-Free Plush Microfiber', 'Absorbs 8x Water Weight', ['3-Pack · 40×40cm']],
    ],
  },
  {
    brand: 'Steelbird',
    category: 'Automotive',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.5,
    items: [
      ['Steelbird SBH-17 Terminator Full-Face ISI & DOT Helmet', 'Bike Accessories', 'STB-SBH17', 2199, 2799, 'ISI + DOT Dual Certified', 'Aerodynamic Spoiler + Dual Visor', ['M · Matte Black', 'L · Matte Black']],
      ['Steelbird SBH-34 Jai Shree Ram / Graphic Full-Face Helmet', 'Bike Accessories', 'STB-SBH34', 1599, 2099, 'High-Impact ABS + Air Vents', 'Scratch-Resistant Visor', ['M · Black', 'L · Black']],
      ['Steelbird Air SBA-20 Flip-Up Dual Visor Modular Helmet', 'Bike Accessories', 'STB-SBA20', 2299, 2899, 'Internal Smoked Sun Visor', 'Washable Italian Hygiene Liner', ['L · Matte Grey']],
      ['Steelbird Full-Finger Knuckle-Guard Motorcycle Riding Gloves', 'Bike Accessories', 'STB-GLV-01', 699, 999, 'Touchscreen Index + Carbon Shell', 'Breathable Mesh Palm Grip', ['Medium', 'Large']],
    ],
  },
  {
    brand: 'Studds',
    category: 'Automotive',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.5,
    items: [
      ['Studds Thunder D4 Decor Full-Face ISI Certified Helmet', 'Bike Accessories', 'STD-THN-D4', 1749, 2195, 'UV-Resistant Paint + Multi-Vent', 'Hypoallergenic Replaceable Liner', ['M · Matte Black/Red', 'L']],
      ['Studds Drifter D1 Double-Visor Aerodynamic Full-Face Helmet', 'Bike Accessories', 'STD-DRF-D1', 2399, 2995, 'Internal Sun Shield + Spoiler', 'Quick-Release Micrometric Strap', ['L · Matte Black']],
      ['Studds Urban Super Open-Face City Scooter Helmet (ISI)', 'Bike Accessories', 'STD-URB-01', 1099, 1395, 'Lightweight Thermoplastic Shell', 'Wide Polycarbonate Clear Visor', ['M · Matte Blue', 'L']],
      ['Studds Shifter D2 Modular Flip-Up Touring Helmet', 'Bike Accessories', 'STD-SHF-D2', 2199, 2695, 'Single-Button Flip Chin Guard', 'Regulated Density EPS Impact', ['L · Black/Silver']],
    ],
  },
  {
    brand: 'Motul',
    category: 'Automotive',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.8,
    items: [
      ['Motul 7100 4T 10W-50 100% Synthetic Ester Bike Engine Oil (1.5L)', 'Vehicle Care', 'MTL-7100-15', 1199, 1450, 'Ester Tech · API SN / JASO MA2', 'Smooth Gearbox & High-RPM Shield', ['1.5 Litre Can']],
      ['Motul C2 Chain Lube Road + C1 Chain Clean Combo Kit (400ml×2)', 'Bike Accessories', 'MTL-C1C2-KIT', 1099, 1350, 'O-Ring, X-Ring & Z-Ring Safe', 'Sticky Zero-Fling Synthetic Lube', ['C1 + C2 + Brush']],
      ['Motul 8100 X-Cess 5W-40 100% Synthetic Car Engine Oil (5L)', 'Vehicle Care', 'MTL-8100-5L', 3999, 4850, 'ACEA A3/B4 · Petrol & Diesel', 'OEM Approved Turbo Protection', ['5 Litre Can']],
      ['Motul 3000 4T Plus 20W-40 Mineral HC-Tech Bike Engine Oil (1L)', 'Vehicle Care', 'MTL-3000-1L', 399, 495, 'HC-Tech · High Temperature', 'Ideal For Commuter Motorcycles', ['1 Litre Bottle']],
    ],
  },
  {
    brand: 'Turtle Wax',
    category: 'Automotive',
    mps: ['amazon-in', 'flipkart'],
    rating: 4.8,
    items: [
      ['Turtle Wax Hybrid Solutions Ceramic Spray Coating (473ml)', 'Vehicle Care', 'TWX-53409', 1399, 1699, 'SiO2 Super-Hydrophobic Polymers', 'Up to 12 Months Mirror Water Beading', ['473ml Trigger Spray']],
      ['Turtle Wax Hybrid Solutions Ceramic Wash & Wax Shampoo (1.42L)', 'Vehicle Care', 'TWX-53411', 1499, 1799, 'Slick Hydro-Glide Polymers', 'Boosts Existing Ceramic Coatings', ['1.42 Litre Bottle']],
      ['Turtle Wax ICE Seal N Shine Hybrid Sealant Spray Wax (473ml)', 'Vehicle Care', 'TWX-50984', 1199, 1499, 'Carnauba + SiO2 Chemical Shield', 'Deep Wet Gloss In Minutes', ['473ml Spray']],
      ['Turtle Wax Luxe Leather Cleaner & Conditioner Spray (473ml)', 'Vehicle Care', 'TWX-50681', 899, 1149, 'Cocoa Butter + Aloe + Vitamin E', 'Restores & Protects Car Seats', ['473ml Spray']],
    ],
  },
];

export function buildBooksAndAutoProducts(): CompactProductEntry[] {
  const out: CompactProductEntry[] = [];
  for (const group of BOOKS_AUTO_BRANDS) {
    for (let i = 0; i < group.items.length; i++) {
      const [name, subcategory, model, baseInr, mrpInr, specA, specB, variants] = group.items[i];
      out.push({
        brand: group.brand,
        category: group.category,
        subcategory,
        name,
        model,
        baseInr,
        mrpInr,
        specs:
          group.category === 'Books & Stationery'
            ? {
                AuthorOrDetail: specA,
                Edition: specB,
                PublisherOrBrand: group.brand,
                Authenticity: '100% Original Publisher / Brand Print',
              }
            : {
                Specification: specA,
                Feature: specB,
                Compatibility: 'Standard Indian Cars & Two-Wheelers',
                Warranty: 'Authentic Brand Seal & Manufacturer Warranty',
              },
        variants,
        marketplaces: group.mps,
        rating: Number(Math.min(4.9, Math.max(4.4, group.rating - (i % 3) * 0.05)).toFixed(1)),
        reviews: 390 + ((i + 1) * 613) % 12500,
        trending: i === 0 && ['Penguin', 'Bloomsbury', "O'Reilly", 'Faber-Castell', '70mai', 'Turtle Wax'].includes(group.brand),
      });
    }
  }
  return out;
}
