# Smart Shopping Assistant

**Shop Smarter • Compare Everywhere • Save More • Track Easily**

## 1. Project Overview
Smart Shopping Assistant is a full-stack multi-brand e-commerce comparison and Gemini AI shopping advisor platform built with React, Vite, Express, Mongoose (MongoDB Atlas), and `@google/genai`. It brings together **1,500+ genuine multi-brand products** across **190+ global and Indian brands**, **10 dynamic category-themed storefronts**, side-by-side multi-website price and landed-cost comparison, dedicated Brand Directory & Brand Storefront pages, coupon validation, a unified Smart Shopping Cart with guided 5-stage checkout, order & package tracking, price drop alerts, a searchable Help Center with support ticketing, and a role-restricted Admin Operations Console with live catalog data-quality auditing.

## 2. Key Highlights
- **Dynamic Product-Based Category Themes**: Every category smoothly adapts the page canvas, tinted surfaces, borders, accents, and hero gradients (350ms CSS variable transitions honoring `prefers-reduced-motion`):
  - **Electronics** (`#EEF4FF` Icy Blue), **Fashion** (`#FFF5F0` Warm Peach), **Beauty & Personal Care** (`#FFF0F5` Soft Rose), **Home & Kitchen** (`#F6F4EC` Warm Cream), **Grocery & Food** (`#F0F9EE` Fresh Sage), **Baby & Kids** (`#FFF4E9` Soft Apricot), **Toys & Games** (`#FFF9E9` Butter Yellow), **Sports & Fitness** (`#EEF8F1` Crisp Mint), **Books & Stationery** (`#F8F3EA` Warm Parchment), **Automotive** (`#EFF3F8` Slate Ice), and **Neutral Comparison Workspace** (`#F8F9FC`) on Home and `/compare`.
- **Massive Multi-Brand Catalog (1,500+ Products, 190+ Brands)**:
  - Strictly curated genuine brand/model catalog across all 10 categories with 2–3 marketplace listings and price history per product.
  - Zero cross-category image mismatches, zero duplicate SKUs, and zero missing images—enforced by `server/services/productImageResolver.ts` and audited continuously in `/admin`.
- **Dedicated Brand Directory (`/brands`) & Brand Storefronts (`/brands/:slug`)**:
  - Searchable, A–Z filterable, category-filterable directory of 190+ brands with product counts, price ranges, ratings, and dedicated storefront pages.
- **High-Performance Backend & Grounded Gemini AI**:
  - O(N+M) cached catalog summaries, server-side pagination (`page`, `limit`), multi-brand filtering (`brands=Apple,Samsung`), minimum discount filters, and multi-token search across the full catalog.
  - Smart server-side catalog retrieval (`retrieveRelevantCatalogForAi`) injects the top ~24 matching real catalog items into Gemini prompts for fast, grounded recommendations without hallucinating prices or unavailable SKUs.
- **Complete E-Commerce Flows**:
  - HttpOnly cookie + JWT session auth (`bcryptjs`), persistent saved addresses, guest-to-user cart merge, 5-stage checkout (Cart → Address → Payment [UPI / Card / COD] → Review → Confirmation), Razorpay server-side signature verification support, order management, manual & official courier tracking links, wishlist, price alerts, and Admin RBAC console.

## 3. Technology Stack
- **Frontend**: React 19, Vite, React Router DOM, Axios, Context API, Tailwind CSS, Lucide React, Recharts.
- **Backend**: Node.js, Express, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `express-rate-limit`, NoSQL injection sanitizer.
- **Database**: MongoDB Atlas via Mongoose (`server/config/db.ts`, `server/models/schemas.ts`) + automatic server-side JSON persistence fallback (`data/ssa-store.json`) when `MONGODB_URI` is unset.
- **AI**: Google Gemini API via `@google/genai` server-side proxy (`server/services/gemini/geminiService.ts`).

## 4. Supported Categories (10)
1. **Electronics** (Smartphones, Laptops, Headphones & Earbuds, Smartwatches, Tablets, Televisions, Gaming Consoles, Cameras, Computer Accessories)
2. **Fashion** (Men's Clothing, Women's Clothing, Footwear, Watches, Bags & Backpacks, Eyewear & Accessories)
3. **Beauty & Personal Care** (Skincare, Haircare, Makeup, Fragrances, Grooming)
4. **Home & Kitchen** (Home Appliances, Kitchen Appliances, Cookware, Home Decor & Lighting, Bedding & Furniture)
5. **Grocery & Food** (Pantry Staples, Beverages & Tea/Coffee, Snacks & Dry Fruits, Organic & Health Foods, Dairy & Breakfast)
6. **Baby & Kids** (Diapers & Wipes, Baby Skincare, Feeding & Nursing, Strollers & Gear, Kids Apparel & School)
7. **Toys & Games** (Building Blocks & LEGO, Board Games & Puzzles, Action Figures & Dolls, RC & Vehicles, Educational & STEM)
8. **Sports & Fitness** (Running & Training Gear, Cricket & Badminton, Gym & Yoga Equipment, Cycling & Outdoor)
9. **Books & Stationery** (Fiction & Literature, Self-Help & Business, Exam Prep & Academic, Notebooks & Fine Writing)
10. **Automotive** (Helmets & Riding Gear, Car Accessories & Dashcams, Car Care & Detailing, Bike Accessories)

## 5. Key API Endpoints
- **Health**: `GET /api/health`
- **Auth & Addresses**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/session`, `GET /api/auth/me`, `PUT /api/auth/profile`, `GET/POST/PUT/DELETE /api/addresses`
- **Catalog, Brands & Compare**:
  - `GET /api/products` (supports `q`, `category`, `subcategory`, `brand`, `brands`, `marketplace`, `minPrice`, `maxPrice`, `minRating`, `minDiscount`, `inStock`, `trending`, `sort`, `page`, `limit`)
  - `GET /api/products/categories`, `GET /api/products/search`, `GET /api/products/:id`, `GET /api/products/:id/listings`
  - `GET /api/brands`, `GET /api/brands/:slug`
  - `GET /api/compare/:productId`, `POST /api/compare`
- **Cart, Wishlist, Coupons & Price Alerts**: `/api/cart`, `/api/cart/merge`, `/api/wishlist`, `/api/coupons`, `/api/price-tracking`
- **Checkout, Payments & Tracking**: `/api/payments/config`, `/api/payments/cod-check`, `/api/payments/verify`, `/api/orders/checkout`, `/api/orders`, `/api/orders/:id/tracking`
- **Gemini AI**: `POST /api/ai/chat`, `POST /api/ai/recommendations`, `POST /api/ai/compare`, `POST /api/ai/help`
- **Admin**: `GET /api/admin/status`, `POST /api/admin/claim`, `POST /api/admin/login`, `GET /api/admin/dashboard` (includes `qualityReport`), `GET /api/admin/products` (paginated), `POST/PUT/DELETE /api/admin/products`, `POST /api/admin/categories`, `POST /api/admin/coupons`, `GET/PUT /api/admin/orders`, `GET/PUT /api/admin/support-tickets`

## 6. Environment Variables & Setup
See `.env.example`:
- `GEMINI_API_KEY` — Google Gemini API key (server-side only).
- `MONGODB_URI` — MongoDB Atlas connection string (recommended for production).
- `ADMIN_PASSCODE` — Strong administrator passcode (recommended via environment secrets).
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` — Optional Razorpay live/test gateway credentials.
- `APP_URL` — Deployed public application URL.

```bash
npm install
cp .env.example .env
npm run dev
```

## 7. Testing & Verification
Run all unit and HTTP end-to-end tests:
```bash
npx --yes tsx --test src/utils/ssaLogic.test.ts server/ssaE2e.test.ts
```
Build for production:
```bash
npm run build
```

## 8. Transparency & Honest Data Labeling
All sample catalog listings are transparently labeled as **Demonstration Catalog** entries until live marketplace API feeds are connected. Online card/UPI payments require verified gateway confirmation or official store handoff—raw card numbers, CVV, and UPI PINs are never collected or stored.

## 9. License
Apache-2.0
