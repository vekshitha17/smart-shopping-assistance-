import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import { createSsaApp } from './ssaApp';

describe('Smart Shopping Assistant full-stack HTTP E2E audit (Upgraded Platform)', () => {
  let baseUrl = '';
  let server: ReturnType<ReturnType<typeof createSsaApp>['app']['listen']>;
  let tmpDir = '';

  let userToken = '';
  let userCookie = '';
  let adminToken = '';
  let savedAddressId = '';
  let codOrderId = '';
  let upiOrderId = '';
  let createdTicketId = '';

  before(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ssa-e2e-'));
    const storePath = path.join(tmpDir, 'ssa-test-store.json');
    const { app } = createSsaApp({
      storePath,
      adminPasscodeOverride: '',
      disableRateLimit: true,
    });
    server = app.listen(0);
    await new Promise<void>((resolve) => server.once('listening', () => resolve()));
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
    if (tmpDir && fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  async function api(
    route: string,
    init: RequestInit = {},
    opts?: { token?: string; cookie?: string },
  ) {
    const headers = new Headers(init.headers);
    headers.set('Content-Type', 'application/json');
    headers.set('X-Requested-With', 'XMLHttpRequest');
    if (opts?.token) headers.set('Authorization', `Bearer ${opts.token}`);
    if (opts?.cookie) headers.set('Cookie', opts.cookie);
    const res = await fetch(`${baseUrl}${route}`, { ...init, headers });
    const data = await res.json();
    const setCookie = res.headers.get('set-cookie') || '';
    return { status: res.status, data, setCookie };
  }

  it('1. Health, 1,000+ Multi-Brand Catalog, Pagination, Multi-Brand Filters & Brands API', async () => {
    const health = await api('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.status, 'ok');
    assert.ok(health.data.products >= 1000, `Expected >= 1000 products, got ${health.data.products}`);
    assert.ok(health.data.brands >= 150, `Expected >= 150 brands, got ${health.data.brands}`);
    assert.ok(health.data.marketplaces >= 14);

    // Server-side pagination defaults to 24 per page
    const page1 = await api('/api/products?page=1&limit=24');
    assert.equal(page1.status, 200);
    assert.equal(page1.data.products.length, 24);
    assert.ok(page1.data.total >= 1000);
    assert.ok(page1.data.totalPages >= 40);
    assert.equal(page1.data.hasMore, true);
    assert.ok(page1.data.brands.length >= 150);
    assert.equal(page1.data.products[0].dataSource, 'demo_catalog');

    const page2 = await api('/api/products?page=2&limit=24');
    assert.equal(page2.status, 200);
    assert.equal(page2.data.products.length, 24);
    assert.notEqual(page1.data.products[0].id, page2.data.products[0].id);

    // Multi-brand filtering
    const multiBrand = await api('/api/products?brands=Apple,Samsung&limit=50');
    assert.equal(multiBrand.status, 200);
    assert.ok(multiBrand.data.total >= 10);
    assert.ok(
      multiBrand.data.products.every(
        (p: { brand: string }) => p.brand === 'Apple' || p.brand === 'Samsung',
      ),
    );

    // Brands Directory & Storefront APIs
    const brandsDir = await api('/api/brands');
    assert.equal(brandsDir.status, 200);
    assert.ok(brandsDir.data.totalCatalogBrands >= 150);

    const legoStore = await api('/api/brands/lego');
    assert.equal(legoStore.status, 200);
    assert.equal(legoStore.data.brand.name, 'LEGO');
    assert.ok(legoStore.data.total >= 5);

    const search = await api('/api/products/search?q=iPhone');
    assert.equal(search.status, 200);
    assert.ok(search.data.products.length >= 1);

    const convert = await api('/api/currency/convert?amount=80000&from=INR&to=USD');
    assert.equal(convert.status, 200);
    assert.ok(convert.data.converted > 0);
  });

  it('2. Registration, HttpOnly Cookie Persistence, Logout Revocation & Re-login', async () => {
    const reg = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Priya Nair',
        email: 'priya@example.com',
        username: 'priya_nair',
        phone: '+91 98765 43210',
        password: 'Password!2026',
        country: 'IN',
        preferredCurrency: 'INR',
      }),
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.data.token);
    assert.ok(reg.setCookie.includes('ssa_session='));
    const firstToken = reg.data.token as string;
    const firstCookie = reg.setCookie.split(';')[0];

    // Verify /api/auth/session returns 200 authenticated:false for guest and authenticated:true for HttpOnly cookie
    const guestSess = await api('/api/auth/session');
    assert.equal(guestSess.status, 200);
    assert.equal(guestSess.data.authenticated, false);

    const cookieSess = await api('/api/auth/session', {}, { cookie: firstCookie });
    assert.equal(cookieSess.status, 200);
    assert.equal(cookieSess.data.authenticated, true);
    assert.equal(cookieSess.data.user.email, 'priya@example.com');

    // Verify HttpOnly cookie works on /api/auth/me without Bearer header (simulating browser reload)
    const cookieMe = await api('/api/auth/me', {}, { cookie: firstCookie });
    assert.equal(cookieMe.status, 200);
    assert.equal(cookieMe.data.user.email, 'priya@example.com');
    assert.equal(cookieMe.data.user.phone, '+91 98765 43210');

    // Duplicate email rejected
    const dup = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Priya Dup',
        email: 'priya@example.com',
        username: 'priya_other',
        password: 'Password!2026',
      }),
    });
    assert.equal(dup.status, 409);

    // Logout revokes token
    const logoutRes = await api('/api/auth/logout', { method: 'POST' }, { token: firstToken });
    assert.equal(logoutRes.status, 200);
    const afterLogout = await api('/api/auth/me', {}, { token: firstToken });
    assert.equal(afterLogout.status, 401);

    // Login using username
    const login = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        identifier: 'priya_nair',
        password: 'Password!2026',
        rememberMe: true,
      }),
    });
    assert.equal(login.status, 200);
    userToken = login.data.token as string;
    userCookie = login.setCookie.split(';')[0];

    const profile = await api(
      '/api/auth/profile',
      {
        method: 'PUT',
        body: JSON.stringify({ name: 'Priya K. Nair', phone: '+91 99887 76655', preferredCurrency: 'INR' }),
      },
      { token: userToken },
    );
    assert.equal(profile.status, 200);
    assert.equal(profile.data.user.phone, '+91 99887 76655');
  });

  it('3. Saved Addresses CRUD, Guest Cart Merge & Full Logout/Re-login Persistence Test', async () => {
    // Create saved address
    const addrRes = await api(
      '/api/addresses',
      {
        method: 'POST',
        body: JSON.stringify({
          fullName: 'Priya K. Nair',
          phone: '9988776655',
          street: '42 Indiranagar 100ft Rd',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560038',
          country: 'IN',
          addressType: 'Home',
          isDefault: true,
        }),
      },
      { token: userToken },
    );
    assert.equal(addrRes.status, 201);
    savedAddressId = addrRes.data.address.id;

    // Merge guest cart items (Nike Pegasus + Cetaphil Cleanser — both COD eligible & under ₹50,000)
    const merged = await api(
      '/api/cart/merge',
      {
        method: 'POST',
        body: JSON.stringify({
          items: [
            { productId: 'prod-nike-pegasus-41', quantity: 1 },
            { productId: 'prod-cetaphil-cleanser', quantity: 2 },
          ],
        }),
      },
      { token: userToken },
    );
    assert.equal(merged.status, 200);
    assert.equal(merged.data.items.length, 2);

    // Add to wishlist
    const wish = await api(
      '/api/wishlist',
      { method: 'POST', body: JSON.stringify({ productId: 'prod-sony-wh1000xm5' }) },
      { token: userToken },
    );
    assert.equal(wish.status, 201);

    // Logout -> Login again -> Verify cart, wishlist, and saved address ALL persisted!
    await api('/api/auth/logout', { method: 'POST' }, { token: userToken });
    const relogin = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        identifier: 'priya@example.com',
        password: 'Password!2026',
      }),
    });
    assert.equal(relogin.status, 200);
    userToken = relogin.data.token;
    userCookie = relogin.setCookie.split(';')[0];

    const persistedCart = await api('/api/cart', {}, { cookie: userCookie });
    assert.equal(persistedCart.status, 200);
    assert.equal(persistedCart.data.items.length, 2);

    const persistedWish = await api('/api/wishlist', {}, { cookie: userCookie });
    assert.equal(persistedWish.status, 200);
    assert.ok(persistedWish.data.productIds.includes('prod-sony-wh1000xm5'));

    const persistedAddrs = await api('/api/addresses', {}, { cookie: userCookie });
    assert.equal(persistedAddrs.status, 200);
    assert.equal(persistedAddrs.data.addresses.length, 1);
    assert.equal(persistedAddrs.data.addresses[0].id, savedAddressId);
  });

  it('4. Multi-Website Product Comparison & Variant Mismatch Detection', async () => {
    const detail = await api(
      '/api/products/prod-samsung-s25-ultra?currency=INR&country=IN',
      {},
      { token: userToken },
    );
    assert.equal(detail.status, 200);
    assert.ok(detail.data.analysis.listings.length >= 3);
    assert.ok(detail.data.analysis.lowestVerifiedTotal);

    const multi = await api('/api/compare', {
      method: 'POST',
      body: JSON.stringify({
        productIds: ['prod-samsung-s25-ultra', 'prod-apple-iphone-16-pro'],
        currency: 'INR',
        country: 'IN',
      }),
    });
    assert.equal(multi.status, 200);
    assert.equal(multi.data.comparisons.length, 2);
  });

  it('5. 5-Stage Checkout: COD Eligibility, Idempotency, UPI Honest Handoff, Cancel & Tracking', async () => {
    const payCfg = await api('/api/payments/config');
    assert.equal(payCfg.status, 200);
    assert.ok(Array.isArray(payCfg.data.supportedMethods));

    // Check COD eligibility on current cart (Nike Pegasus + 2x Cetaphil -> under ₹50,000 & domestic)
    const codCheck = await api(
      '/api/payments/cod-check',
      {
        method: 'POST',
        body: JSON.stringify({ country: 'IN', postalCode: '560038' }),
      },
      { token: userToken },
    );
    assert.equal(codCheck.status, 200);
    assert.equal(codCheck.data.eligible, true);
    assert.equal(codCheck.data.codFee, 0);

    // Place COD order with idempotencyKey
    const idempotencyKey = 'idem_test_cod_001';
    const codCheckout = await api(
      '/api/orders/checkout',
      {
        method: 'POST',
        body: JSON.stringify({
          idempotencyKey,
          addressId: savedAddressId,
          paymentMethod: 'cod',
        }),
      },
      { token: userToken },
    );
    assert.equal(codCheckout.status, 201);
    assert.equal(codCheckout.data.order.paymentMethod, 'cod');
    assert.equal(codCheckout.data.order.orderStatus, 'order_confirmed');
    assert.equal(codCheckout.data.order.paymentStatus, 'pending_collection');
    assert.ok(codCheckout.data.payment);
    codOrderId = codCheckout.data.order.id;

    // Repeating with the same idempotencyKey must deduplicate cleanly without creating a second order!
    const dupCheckout = await api(
      '/api/orders/checkout',
      {
        method: 'POST',
        body: JSON.stringify({
          idempotencyKey,
          addressId: savedAddressId,
          paymentMethod: 'cod',
        }),
      },
      { token: userToken },
    );
    assert.equal(dupCheckout.status, 200);
    assert.equal(dupCheckout.data.deduplicated, true);
    assert.equal(dupCheckout.data.order.id, codOrderId);

    // Add flagship smartphone (> ₹50,000) and verify COD is rejected with 400!
    await api(
      '/api/cart',
      { method: 'POST', body: JSON.stringify({ productId: 'prod-apple-iphone-16-pro', quantity: 1 }) },
      { token: userToken },
    );
    const badCod = await api(
      '/api/orders/checkout',
      {
        method: 'POST',
        body: JSON.stringify({
          addressId: savedAddressId,
          paymentMethod: 'cod',
        }),
      },
      { token: userToken },
    );
    assert.equal(badCod.status, 400);

    // Checkout same flagship smartphone via UPI -> without Razorpay keys, must NOT fake paid!
    const upiCheckout = await api(
      '/api/orders/checkout',
      {
        method: 'POST',
        body: JSON.stringify({
          idempotencyKey: 'idem_test_upi_002',
          addressId: savedAddressId,
          paymentMethod: 'upi',
          upiApp: 'gpay',
        }),
      },
      { token: userToken },
    );
    assert.equal(upiCheckout.status, 201);
    assert.equal(upiCheckout.data.order.paymentMethod, 'upi');
    assert.notEqual(upiCheckout.data.order.paymentStatus, 'paid');
    upiOrderId = upiCheckout.data.order.id;

    // Manual tracking update on COD order
    const trackUpd = await api(
      `/api/orders/${codOrderId}/tracking`,
      {
        method: 'POST',
        body: JSON.stringify({
          courier: 'Delhivery',
          trackingNumber: 'DLV123456789',
          status: 'packed',
          location: 'Bengaluru Hub',
        }),
      },
      { token: userToken },
    );
    assert.equal(trackUpd.status, 201);
    assert.equal(trackUpd.data.order.orderStatus, 'packed');
    assert.ok(trackUpd.data.order.courierTrackingUrl.includes('delhivery.com'));

    // Customer cancels UPI pending order
    const cancelRes = await api(
      `/api/orders/${upiOrderId}/cancel`,
      { method: 'POST', body: JSON.stringify({ reason: 'Changed mind' }) },
      { token: userToken },
    );
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.data.order.orderStatus, 'cancelled');
  });

  it('6. Help Center FAQs, Support Tickets & Price Drop Alerts', async () => {
    const faqs = await api('/api/help/faqs');
    assert.equal(faqs.status, 200);
    assert.ok(faqs.data.sections.length >= 10);

    const ticket = await api(
      '/api/support/tickets',
      {
        method: 'POST',
        body: JSON.stringify({
          customerName: 'Priya Nair',
          email: 'priya@example.com',
          category: 'Order Tracking & Courier Update',
          orderId: codOrderId,
          subject: 'Confirming COD receipt details',
          message: 'Please confirm if GST invoice is included inside the Delhivery package.',
        }),
      },
      { token: userToken },
    );
    assert.equal(ticket.status, 201);
    createdTicketId = ticket.data.ticket.id;

    const alert = await api(
      '/api/price-tracking',
      {
        method: 'POST',
        body: JSON.stringify({
          productId: 'prod-sony-wh1000xm5',
          targetPrice: 25000,
          currency: 'INR',
        }),
      },
      { token: userToken },
    );
    assert.equal(alert.status, 201);
    assert.equal(alert.data.trackers.length, 1);
  });

  it('7. Admin RBAC, Price Drop Trigger, Order Update, Sanitized Payments & Broadcast Notification', async () => {
    const blocked = await api('/api/admin/dashboard', {}, { token: userToken });
    assert.equal(blocked.status, 403);

    const claim = await api('/api/admin/claim', {
      method: 'POST',
      body: JSON.stringify({ email: 'ops@smartshopping.local', passcode: 'AdminSecret#2026' }),
    });
    assert.equal(claim.status, 201);
    adminToken = claim.data.token as string;

    const secondClaim = await api('/api/admin/claim', {
      method: 'POST',
      body: JSON.stringify({ email: 'attacker@evil.test', passcode: 'AnotherPass123' }),
    });
    assert.equal(secondClaim.status, 409);

    // Admin dashboard includes zero-defect qualityReport and paginated /api/admin/products
    const dash = await api('/api/admin/dashboard', {}, { token: adminToken });
    assert.equal(dash.status, 200);
    assert.ok(dash.data.qualityReport.totalProducts >= 1000);
    assert.equal(dash.data.qualityReport.duplicateSkuCount, 0);
    assert.equal(dash.data.qualityReport.duplicateImageUrlCount, 0);
    assert.equal(dash.data.qualityReport.missingImageCount, 0);
    assert.equal(dash.data.qualityReport.crossCategoryImageMismatches, 0);

    const adminProds = await api(
      '/api/admin/products?category=Toys%20%26%20Games&page=1&limit=10',
      {},
      { token: adminToken },
    );
    assert.equal(adminProds.status, 200);
    assert.equal(adminProds.data.products.length, 10);
    assert.ok(adminProds.data.total >= 100);

    // Price drop triggers notification
    const priceDrop = await api(
      '/api/admin/products/prod-sony-wh1000xm5',
      { method: 'PUT', body: JSON.stringify({ price: 23990 }) },
      { token: adminToken },
    );
    assert.equal(priceDrop.status, 200);
    assert.equal(priceDrop.data.triggeredNotifications, 1);

    // Admin updates COD order to delivered
    const ordUpd = await api(
      `/api/admin/orders/${codOrderId}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          orderStatus: 'delivered',
          paymentStatus: 'paid',
          courier: 'Delhivery',
          trackingNumber: 'DLV999888777',
        }),
      },
      { token: adminToken },
    );
    assert.equal(ordUpd.status, 200);
    assert.equal(ordUpd.data.order.orderStatus, 'delivered');

    // Admin fetches sanitized payments (must NEVER expose cardNumber/cvv/pin)
    const payList = await api('/api/admin/payments', {}, { token: adminToken });
    assert.equal(payList.status, 200);
    assert.ok(payList.data.payments.length >= 2);
    const serialized = JSON.stringify(payList.data.payments);
    assert.ok(!serialized.includes('cvv'));
    assert.ok(!serialized.includes('cardNumber'));

    // Admin broadcasts notification
    const broadcast = await api(
      '/api/admin/notifications',
      {
        method: 'POST',
        body: JSON.stringify({
          title: 'Festive Sale Live',
          message: 'Extra bank discounts available on Electronics.',
          type: 'coupon',
        }),
      },
      { token: adminToken },
    );
    assert.equal(broadcast.status, 201);
    assert.ok(broadcast.data.sentCount >= 1);

    // Admin resolves ticket
    const resolve = await api(
      `/api/admin/support-tickets/${createdTicketId}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          status: 'resolved',
          adminResponse: 'Yes, the GST invoice is included in your shipment.',
        }),
      },
      { token: adminToken },
    );
    assert.equal(resolve.status, 200);
    assert.equal(resolve.data.ticket.status, 'resolved');

    // Verify customer received notifications
    const notifs = await api('/api/notifications', {}, { token: userToken });
    assert.equal(notifs.status, 200);
    assert.ok(notifs.data.notifications.some((n: { type: string }) => n.type === 'price_drop'));
    assert.ok(notifs.data.notifications.some((n: { title: string }) => n.title === 'Festive Sale Live'));
  });

  it('8. Gemini AI Chat Endpoint (live verification if GEMINI_API_KEY configured)', async () => {
    const res = await api('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({
        message: 'Which smartphone in our catalog has the lowest price in INR?',
        currency: 'INR',
      }),
    });
    if (res.status === 200) {
      assert.ok(typeof res.data.reply === 'string' && res.data.reply.length > 20);
    } else {
      assert.equal(res.status, 503);
      assert.ok(res.data.error);
    }
  });

  it('9. Unique Multi-Angle Product Images & Complete Customer Reviews with Photo Uploads, Permissions, Filters & Cleanup', async () => {
    // 9a. Every product on catalog page has a distinct primary image & consistent image across reloads
    const pageA = await api('/api/products?category=Electronics&page=1&limit=24');
    assert.equal(pageA.status, 200);
    const primaryUrlsA = pageA.data.products.map((p: { images: string[] }) => p.images[0]);
    assert.equal(new Set(primaryUrlsA).size, primaryUrlsA.length, 'Electronics page had duplicate primary images');

    const pageAReload = await api('/api/products?category=Electronics&page=1&limit=24');
    assert.deepEqual(
      pageAReload.data.products.map((p: { images: string[] }) => p.images[0]),
      primaryUrlsA,
      'Product images must remain identical on page reload',
    );

    // 9b. All 4 viewing angles render valid image/svg+xml responses containing brand/model data
    const testProductId = 'prod-nike-pegasus-41'; // Priya purchased this in Test 5!
    for (const angle of ['front', 'angle', 'detail', 'box']) {
      const svgRes = await fetch(`${baseUrl}/api/product-images/${testProductId}/${angle}.svg`);
      assert.equal(svgRes.status, 200, `Angle ${angle} should return 200`);
      assert.ok(
        (svgRes.headers.get('content-type') || '').includes('image/svg+xml'),
        `Angle ${angle} must return image/svg+xml`,
      );
      const svgBody = await svgRes.text();
      assert.ok(svgBody.includes('<svg') && svgBody.includes('Nike'), `Angle ${angle} SVG must include brand`);
    }

    // 9c. Unauthenticated users cannot upload photos or submit reviews
    const unauthRev = await api(`/api/products/${testProductId}/reviews`, {
      method: 'POST',
      body: JSON.stringify({ rating: 5, title: 'Guest', comment: 'Should be blocked by auth middleware.' }),
    });
    assert.equal(unauthRev.status, 401);

    const png1x1 = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      'base64',
    );

    const unauthUploadForm = new FormData();
    unauthUploadForm.append('photos', new Blob([png1x1], { type: 'image/png' }), 'guest.png');
    const unauthUpload = await fetch(`${baseUrl}/api/reviews/upload`, {
      method: 'POST',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
      body: unauthUploadForm,
    });
    assert.equal(unauthUpload.status, 401);

    // 9d. Spoofed non-image file is rejected with 400
    const badForm = new FormData();
    badForm.append('photos', new Blob(['<script>alert(1)</script>'], { type: 'image/png' }), 'spoof.png');
    const badUpload = await fetch(`${baseUrl}/api/reviews/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${userToken}`,
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: badForm,
    });
    assert.equal(badUpload.status, 400);

    // 9e. Authenticated User A uploads 2 real PNG photographs & verifies they are served cleanly
    const goodForm = new FormData();
    goodForm.append('photos', new Blob([png1x1], { type: 'image/png' }), 'shoe-side.png');
    goodForm.append('photos', new Blob([png1x1], { type: 'image/png' }), 'shoe-sole.png');
    const uploadRes = await fetch(`${baseUrl}/api/reviews/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${userToken}`,
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: goodForm,
    });
    assert.equal(uploadRes.status, 201);
    const uploadData = await uploadRes.json();
    assert.equal(uploadData.images.length, 2);

    const photo1Url = uploadData.images[0].url as string;
    const servedPhoto = await fetch(`${baseUrl}${photo1Url}`);
    assert.equal(servedPhoto.status, 200);
    assert.ok((servedPhoto.headers.get('content-type') || '').includes('image/png'));

    // 9f. User A submits a 5-star review with 2 photos on purchased product -> verifiedPurchase === true
    const createRevA = await api(
      `/api/products/${testProductId}/reviews`,
      {
        method: 'POST',
        body: JSON.stringify({
          rating: 5,
          title: 'Superb cushioning for daily 10K runs',
          comment: 'The ReactX midsole feels responsive right out of the box and grip on wet pavement is solid.',
          images: uploadData.images,
        }),
      },
      { token: userToken },
    );
    assert.equal(createRevA.status, 201);
    assert.equal(createRevA.data.review.verifiedPurchase, true);
    assert.equal(createRevA.data.review.images.length, 2);
    assert.equal(createRevA.data.summary.averageRating, 5);
    assert.equal(createRevA.data.summary.totalReviews, 1);
    assert.equal(createRevA.data.summary.allReviewPhotos.length, 2);
    const reviewAId = createRevA.data.review.id as string;

    // 9g. Duplicate review by same user on same product must return 409 Conflict
    const dupRevA = await api(
      `/api/products/${testProductId}/reviews`,
      {
        method: 'POST',
        body: JSON.stringify({
          rating: 4,
          title: 'Second attempt',
          comment: 'Trying to submit a duplicate review on the same product.',
        }),
      },
      { token: userToken },
    );
    assert.equal(dupRevA.status, 409);

    // 9h. Register User B -> cannot edit or delete User A's review (403 Forbidden), can vote Helpful
    const regB = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Rohan Mehta',
        email: 'rohan@example.com',
        username: 'rohan_m',
        password: 'Password!2026',
      }),
    });
    assert.equal(regB.status, 201);
    const userBToken = regB.data.token as string;

    const editForbidden = await api(
      `/api/reviews/${reviewAId}`,
      { method: 'PUT', body: JSON.stringify({ rating: 1, title: 'Hijack', comment: 'Should be rejected.' }) },
      { token: userBToken },
    );
    assert.equal(editForbidden.status, 403);

    const deleteForbidden = await api(`/api/reviews/${reviewAId}`, { method: 'DELETE' }, { token: userBToken });
    assert.equal(deleteForbidden.status, 403);

    const helpfulToggle = await api(
      `/api/reviews/${reviewAId}/helpful`,
      { method: 'POST' },
      { token: userBToken },
    );
    assert.equal(helpfulToggle.status, 200);
    assert.equal(helpfulToggle.data.helpfulCount, 1);
    assert.equal(helpfulToggle.data.hasMarkedHelpful, true);

    // 9i. User B submits a 3-star review without photos (unverified purchase -> false)
    const createRevB = await api(
      `/api/products/${testProductId}/reviews`,
      {
        method: 'POST',
        body: JSON.stringify({
          rating: 3,
          title: 'Slightly narrow toe box',
          comment: 'Good build quality overall, though half a size up works better for wider feet.',
          images: [],
        }),
      },
      { token: userBToken },
    );
    assert.equal(createRevB.status, 201);
    assert.equal(createRevB.data.review.verifiedPurchase, false);
    assert.equal(createRevB.data.summary.totalReviews, 2);
    assert.equal(createRevB.data.summary.averageRating, 4); // (5 + 3) / 2 = 4.0

    // 9j. Filtering (rating=5, withPhotos=true) and Sorting (helpful, oldest, newest)
    const filter5 = await api(`/api/products/${testProductId}/reviews?rating=5`);
    assert.equal(filter5.status, 200);
    assert.equal(filter5.data.reviews.length, 1);
    assert.equal(filter5.data.reviews[0].id, reviewAId);

    const filterPhotos = await api(`/api/products/${testProductId}/reviews?withPhotos=true`);
    assert.equal(filterPhotos.status, 200);
    assert.equal(filterPhotos.data.reviews.length, 1);
    assert.equal(filterPhotos.data.reviews[0].id, reviewAId);

    const sortHelpful = await api(`/api/products/${testProductId}/reviews?sort=helpful`);
    assert.equal(sortHelpful.status, 200);
    assert.equal(sortHelpful.data.reviews[0].id, reviewAId);

    // 9k. User A edits own review (5 -> 4 stars) -> average recalculates to (4 + 3) / 2 = 3.5
    const editOwn = await api(
      `/api/reviews/${reviewAId}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          rating: 4,
          title: 'Updated: Great daily trainer after 50km',
          comment: 'Still very comfortable after 50km, slight outsole wear on heel edge.',
          images: uploadData.images,
        }),
      },
      { token: userToken },
    );
    assert.equal(editOwn.status, 200);
    assert.equal(editOwn.data.summary.averageRating, 3.5);
    assert.equal(editOwn.data.summary.totalReviews, 2);

    // 9l. User A deletes own review -> average recalculates to 3.0 & unused uploaded file cleaned up
    const delOwn = await api(`/api/reviews/${reviewAId}`, { method: 'DELETE' }, { token: userToken });
    assert.equal(delOwn.status, 200);
    assert.equal(delOwn.data.summary.totalReviews, 1);
    assert.equal(delOwn.data.summary.averageRating, 3);
    assert.equal(delOwn.data.summary.allReviewPhotos.length, 0);

    const afterDeletePhoto = await fetch(`${baseUrl}${photo1Url}`);
    assert.equal(afterDeletePhoto.status, 404, 'Removed review photo should be cleaned up from local uploads');
  });
});
