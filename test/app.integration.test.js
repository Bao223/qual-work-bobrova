const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

const app = require('../src/app');
const { sequelize, models } = require('../src/db');

const ensureTestData = async () => {
  const [category] = await models.Category.findOrCreate({
    where: { slug: 'test-category' },
    defaults: {
      name: 'Test Category',
      slug: 'test-category',
      sortOrder: 99,
      isVisible: true
    }
  });

  const [brand] = await models.Brand.findOrCreate({
    where: { slug: 'test-brand' },
    defaults: { name: 'Test Brand', slug: 'test-brand' }
  });

  const [product] = await models.Product.findOrCreate({
    where: { slug: 'test-product' },
    defaults: {
      name: 'Test Product',
      slug: 'test-product',
      description: 'Seeded for integration test.',
      avgRating: 4.0,
      isActive: true,
      categoryId: category.id,
      brandId: brand.id
    }
  });

  const [testVariant] = await models.ProductVariant.findOrCreate({
    where: { sku: 'TEST-PROD-001' },
    defaults: {
      productId: product.id,
      sku: 'TEST-PROD-001',
      color: 'Black',
      capacity: '128GB',
      price: 9999,
      stockQty: 5,
      isActive: true
    }
  });
  await testVariant.update({ productId: product.id });

  await models.ProductImage.findOrCreate({
    where: { url: 'https://via.placeholder.com/480x360.png?text=Test+Product' },
    defaults: {
      productId: product.id,
      url: 'https://via.placeholder.com/480x360.png?text=Test+Product',
      alt: 'Test Product',
      sortOrder: 0
    }
  });

  await models.Specification.findOrCreate({
    where: { product_id: product.id, key: 'Рік випуску' },
    defaults: {
      productId: product.id,
      key: 'Рік випуску',
      value: '2024'
    }
  });

  const [recommendedProduct] = await models.Product.findOrCreate({
    where: { slug: 'recommended-product' },
    defaults: {
      name: 'Recommended Product',
      slug: 'recommended-product',
      description: 'Recommended by purchase history.',
      avgRating: 4.8,
      isActive: true,
      categoryId: category.id,
      brandId: brand.id
    }
  });

  const [recommendedVariant] = await models.ProductVariant.findOrCreate({
    where: { sku: 'REC-PROD-001' },
    defaults: {
      productId: recommendedProduct.id,
      sku: 'REC-PROD-001',
      color: 'Silver',
      capacity: '256GB',
      price: 12999,
      stockQty: 7,
      isActive: true
    }
  });
  await recommendedVariant.update({ productId: recommendedProduct.id });

  const [user] = await models.User.findOrCreate({
    where: { email: 'buyer@example.com' },
    defaults: {
      email: 'buyer@example.com',
      passwordHash: 'test-hash'
    }
  });

  const [adminRole] = await models.Role.findOrCreate({
    where: { name: 'admin' },
    defaults: { name: 'admin' }
  });
  await user.addRole(adminRole);

  const [order] = await models.Order.findOrCreate({
    where: { user_id: user.id, status: 'paid' },
    defaults: {
      user_id: user.id,
      status: 'paid',
      subtotal: 9999,
      discountTotal: 0,
      deliveryFee: 0,
      grandTotal: 9999
    }
  });

  const variant = await models.ProductVariant.findOne({ where: { sku: 'TEST-PROD-001' } });
  await models.OrderItem.findOrCreate({
    where: { order_id: order.id, product_variant_id: variant.id },
    defaults: {
      order_id: order.id,
      product_variant_id: variant.id,
      name: product.name,
      quantity: 1,
      unitPrice: 9999,
      lineTotal: 9999
    }
  });
};

let server;
let baseUrl;

before(async () => {
  await sequelize.authenticate();
  await sequelize.sync();
  await ensureTestData();

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await sequelize.close();
});

test('health endpoint responds with ok', async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.status, 'ok');
});

test('catalog endpoints return data', async () => {
  const categoriesResponse = await fetch(`${baseUrl}/catalog/categories`);
  assert.equal(categoriesResponse.status, 200);
  const categories = await categoriesResponse.json();
  assert.ok(Array.isArray(categories));

  const productsResponse = await fetch(`${baseUrl}/catalog/products`);
  assert.equal(productsResponse.status, 200);
  const products = await productsResponse.json();
  assert.ok(Array.isArray(products));
  assert.ok(products.length > 0);
});

test('product detail page renders for first product', async () => {
  const productsResponse = await fetch(`${baseUrl}/catalog/products`);
  const products = await productsResponse.json();
  const first = products[0];
  const slug = first.slug ?? first.id;

  const response = await fetch(`${baseUrl}/catalog/product/${slug}`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(html.includes(first.name));
});

test('home page renders header links', async () => {
  const response = await fetch(`${baseUrl}/`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(html.includes('Cyberstore'));
  assert.ok(html.includes('href="/"'));
  assert.ok(html.includes('href="/auth/login"'));
  assert.ok(html.includes('href="/pages/delivery"'));
  assert.ok(html.includes('href="/pages/payment"'));
  assert.ok(html.includes('Сортування'));
  assert.ok(html.includes('recommendation-sidebar'));
  assert.ok(html.includes('/img/to-basket.png'));
  assert.ok(html.includes('/img/add-favorite.png'));
});

test('static action icons are served', async () => {
  const response = await fetch(`${baseUrl}/img/add.png`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /image\/png/);
});

test('information navigation pages render static content instead of placeholders', async () => {
  const response = await fetch(`${baseUrl}/pages/delivery`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(html.includes('Доставка замовлень'));
  assert.ok(html.includes('Нова Пошта'));
  assert.ok(html.includes('Безкоштовна доставка'));
  assert.ok(!html.includes('Сторінка в розробці'));
  assert.ok(!html.includes('Повернутися до каталогу'));

  const paymentResponse = await fetch(`${baseUrl}/pages/payment`);
  assert.equal(paymentResponse.status, 200);
  const paymentHtml = await paymentResponse.text();
  assert.ok(paymentHtml.includes('Оплата замовлень'));
  assert.ok(paymentHtml.includes('Карткою на сайті'));
  assert.ok(!paymentHtml.includes('Сторінка в розробці'));

  const returnsResponse = await fetch(`${baseUrl}/pages/returns`);
  assert.equal(returnsResponse.status, 200);
  const returnsHtml = await returnsResponse.text();
  assert.ok(returnsHtml.includes('Повернення та гарантія'));
  assert.ok(returnsHtml.includes('Cyberstore@gmail.com'));
  assert.ok(!returnsHtml.includes('Повернутися до каталогу'));
});

test('auth forms render errors as HTML and registration logs user in', async () => {
  const badLogin = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      accept: 'text/html'
    },
    body: new URLSearchParams({
      email: 'buyer@example.com',
      password: 'wrong-password'
    })
  });
  assert.equal(badLogin.status, 401);
  assert.match(badLogin.headers.get('content-type'), /text\/html/);
  const badLoginHtml = await badLogin.text();
  assert.ok(badLoginHtml.includes('Неправильна електронна пошта або пароль'));

  const email = `new-user-${Date.now()}@example.com`;
  const register = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      accept: 'text/html'
    },
    body: new URLSearchParams({
      email,
      password: 'secret123'
    }),
    redirect: 'manual'
  });
  assert.equal(register.status, 302);
  assert.equal(register.headers.get('location'), '/profile');
  assert.ok(register.headers.get('set-cookie').includes('userId='));
});

test('recommendations use purchase history when user has orders', async () => {
  const user = await models.User.findOne({ where: { email: 'buyer@example.com' } });
  const response = await fetch(`${baseUrl}/catalog/recommendations`, {
    headers: {
      cookie: `userId=${encodeURIComponent(user.id)}`
    }
  });

  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.strategy, 'purchase-history');
  assert.ok(Array.isArray(payload.products));
  assert.ok(payload.products.length > 0);
  assert.ok(payload.reason.includes('попередніх покупок'));
});

test('profile basket flow creates an order for authenticated user', async () => {
  const user = await models.User.findOne({ where: { email: 'buyer@example.com' } });
  const variant = await models.ProductVariant.findOne({ where: { sku: 'REC-PROD-001' } });
  const cookie = `userId=${encodeURIComponent(user.id)}`;

  const addResponse = await fetch(`${baseUrl}/profile/basket/items`, {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      cookie
    },
    body: new URLSearchParams({
      variantId: variant.id,
      quantity: '1',
      redirectTo: '/profile'
    }),
    redirect: 'manual'
  });
  assert.equal(addResponse.status, 302);

  const checkoutResponse = await fetch(`${baseUrl}/profile/checkout`, {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      cookie
    },
    body: new URLSearchParams({
      city: 'Київ',
      street: 'вул. Тестова, 1',
      region: 'Київська',
      postalCode: '01001'
    }),
    redirect: 'manual'
  });
  assert.equal(checkoutResponse.status, 302);

  const order = await models.Order.findOne({
    where: { user_id: user.id, status: 'paid' },
    include: [
      { model: models.OrderItem, as: 'items' },
      { model: models.Shipment, as: 'shipment' },
      { model: models.PaymentTransaction, as: 'transactions' },
      { model: models.Address, as: 'deliveryAddress' }
    ],
    order: [['createdAt', 'DESC']]
  });

  assert.ok(order);
  assert.ok(order.items.length > 0);
  assert.ok(order.shipment.trackingNumber.startsWith('CS-'));
  assert.equal(order.deliveryAddress.city, 'Київ');
  assert.equal(order.transactions[0].status, 'authorized');
});

test('profile basket remove action uses icon button', async () => {
  const user = await models.User.findOne({ where: { email: 'buyer@example.com' } });
  const variant = await models.ProductVariant.findOne({ where: { sku: 'TEST-PROD-001' } });
  const cookie = `userId=${encodeURIComponent(user.id)}`;

  await fetch(`${baseUrl}/profile/basket/items`, {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      cookie
    },
    body: new URLSearchParams({
      variantId: variant.id,
      quantity: '1',
      redirectTo: '/profile'
    }),
    redirect: 'manual'
  });

  const response = await fetch(`${baseUrl}/profile`, { headers: { cookie } });
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(html.includes('/img/delete.png'));
  assert.ok(html.includes('aria-label="Видалити з кошика"'));
});

test('wishlist flow adds product and renders wishlist page', async () => {
  const user = await models.User.findOne({ where: { email: 'buyer@example.com' } });
  const product = await models.Product.findOne({ where: { slug: 'test-product' } });
  const cookie = `userId=${encodeURIComponent(user.id)}`;

  const addResponse = await fetch(`${baseUrl}/profile/wishlist/items`, {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      cookie
    },
    body: new URLSearchParams({
      productId: product.id,
      redirectTo: '/profile/wishlist'
    }),
    redirect: 'manual'
  });
  assert.equal(addResponse.status, 302);

  const wishlist = await models.Wishlist.findOne({
    where: { user_id: user.id },
    include: [{ model: models.WishlistItem, as: 'items' }]
  });
  assert.ok(wishlist);
  assert.ok(wishlist.items.length > 0);

  const pageResponse = await fetch(`${baseUrl}/profile/wishlist`, {
    headers: { cookie }
  });
  assert.equal(pageResponse.status, 200);
  const html = await pageResponse.text();
  assert.ok(html.includes('Обране'));
  assert.ok(html.includes(product.name));
});

test('wishlist page ignores stale items without product records', async () => {
  const user = await models.User.findOne({ where: { email: 'buyer@example.com' } });
  const product = await models.Product.findOne({ where: { slug: 'test-product' } });
  const cookie = `userId=${encodeURIComponent(user.id)}`;
  const staleItemId = crypto.randomUUID();
  const [wishlist] = await models.Wishlist.findOrCreate({
    where: { user_id: user.id },
    defaults: { user_id: user.id }
  });

  await sequelize.query('PRAGMA foreign_keys = OFF');
  try {
    await sequelize.query(
      'INSERT INTO wishlist_items (id, wishlist_id, product_id, created_at, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)',
      { replacements: [staleItemId, wishlist.id, user.id] }
    );
    await models.WishlistItem.findOrCreate({
      where: { wishlist_id: wishlist.id, product_id: product.id },
      defaults: { wishlist_id: wishlist.id, product_id: product.id }
    });

    const response = await fetch(`${baseUrl}/profile/wishlist`, {
      headers: { cookie }
    });
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes(product.name));
  } finally {
    await sequelize.query('DELETE FROM wishlist_items WHERE id = ?', {
      replacements: [staleItemId]
    });
    await sequelize.query('PRAGMA foreign_keys = ON');
  }
});

test('admin analytics page shows purchased and viewed products', async () => {
  const user = await models.User.findOne({ where: { email: 'buyer@example.com' } });
  const product = await models.Product.findOne({ where: { slug: 'test-product' } });
  const cookie = `userId=${encodeURIComponent(user.id)}`;

  await fetch(`${baseUrl}/catalog/product/${product.slug}`, { headers: { cookie } });

  const response = await fetch(`${baseUrl}/admin?tab=analytics`, {
    headers: { cookie }
  });
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(html.includes('Аналітика сайту'));
  assert.ok(html.includes('Товари, які найчастіше купують'));
  assert.ok(html.includes('Товари, які найчастіше переглядають'));
});

test('admin orders page shows order number and delivery/payment details', async () => {
  const user = await models.User.findOne({ where: { email: 'buyer@example.com' } });
  const cookie = `userId=${encodeURIComponent(user.id)}`;

  const response = await fetch(`${baseUrl}/admin?tab=orders`, {
    headers: { cookie }
  });
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(html.includes('Інформація'));
  assert.ok(html.includes('Трекінг'));
  assert.ok(html.includes('Оплата'));
  assert.ok(html.includes('order-status'));
});

test('admin product page supports inline update action', async () => {
  const user = await models.User.findOne({ where: { email: 'buyer@example.com' } });
  const product = await models.Product.findOne({ where: { slug: 'test-product' } });
  const category = await models.Category.findOne({ where: { slug: 'test-category' } });
  const brand = await models.Brand.findOne({ where: { slug: 'test-brand' } });
  const variant = await models.ProductVariant.findOne({ where: { productId: product.id } });
  const cookie = `userId=${encodeURIComponent(user.id)}`;

  const pageResponse = await fetch(`${baseUrl}/admin?tab=products`, {
    headers: { cookie }
  });
  assert.equal(pageResponse.status, 200);
  const pageHtml = await pageResponse.text();
  assert.ok(pageHtml.includes(`/admin/products/${product.id}/update`));
  assert.ok(pageHtml.includes('id="product-create-form"'));
  assert.ok(pageHtml.includes('form="product-create-form"'));
  assert.ok(pageHtml.includes('category-cell__editor create-mode'));
  assert.ok(pageHtml.includes(`id="product-image-${product.id}"`));
  assert.ok(pageHtml.includes(`/admin/products/${product.id}/specifications`));
  assert.ok(pageHtml.includes(`id="spec-modal-${product.id}"`));
  assert.ok(pageHtml.includes('/img/edit.png'));
  assert.ok(pageHtml.includes('/img/delete.png'));

  const updateResponse = await fetch(`${baseUrl}/admin/products/${product.id}/update`, {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      cookie
    },
    body: new URLSearchParams({
      name: 'Updated Test Product',
      slug: 'test-product',
      categoryId: category.id,
      brandId: brand.id,
      description: 'Updated from integration test.',
      price: '10999',
      discountPrice: '',
      stockQty: '8'
    }),
    redirect: 'manual'
  });
  assert.equal(updateResponse.status, 302);

  await product.reload();
  await variant.reload();
  assert.equal(product.name, 'Updated Test Product');
  assert.equal(variant.stockQty, 8);

  await product.update({ name: 'Test Product', description: 'Seeded for integration test.' });
  await variant.update({ price: 9999, stockQty: 5 });
});

test('admin product specifications can be updated from modal form', async () => {
  const user = await models.User.findOne({ where: { email: 'buyer@example.com' } });
  const product = await models.Product.findOne({ where: { slug: 'test-product' } });
  const cookie = `userId=${encodeURIComponent(user.id)}`;
  const body = new URLSearchParams();
  body.append('specKey', 'Процесор');
  body.append('specValue', 'A17');
  body.append('specKey', 'Рік випуску');
  body.append('specValue', '2025');
  body.append('specKey', '');
  body.append('specValue', 'Ignored');

  const response = await fetch(`${baseUrl}/admin/products/${product.id}/specifications`, {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      cookie
    },
    body,
    redirect: 'manual'
  });
  assert.equal(response.status, 302);

  const specs = await models.Specification.findAll({
    where: { product_id: product.id },
    order: [['key', 'ASC']]
  });
  assert.equal(specs.length, 2);
  assert.ok(specs.some((spec) => spec.key === 'Процесор' && spec.value === 'A17'));
  assert.ok(specs.some((spec) => spec.key === 'Рік випуску' && spec.value === '2025'));
});

test('admin baskets page hides empty baskets', async () => {
  const user = await models.User.findOne({ where: { email: 'buyer@example.com' } });
  const variant = await models.ProductVariant.findOne({ where: { sku: 'TEST-PROD-001' } });
  const cookie = `userId=${encodeURIComponent(user.id)}`;

  await models.Basket.findOrCreate({ where: { sessionId: 'empty-admin-test' } });
  const [filledBasket] = await models.Basket.findOrCreate({ where: { sessionId: 'filled-admin-test' } });
  await models.BasketItem.findOrCreate({
    where: { basket_id: filledBasket.id, product_variant_id: variant.id },
    defaults: {
      basket_id: filledBasket.id,
      product_variant_id: variant.id,
      name: 'Visible basket item',
      quantity: 1,
      unitPrice: 9999,
      lineTotal: 9999
    }
  });

  const response = await fetch(`${baseUrl}/admin?tab=baskets`, {
    headers: { cookie }
  });
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(html.includes('filled-admin-test'));
  assert.ok(html.includes('Visible basket item'));
  assert.ok(!html.includes('empty-admin-test'));
  assert.ok(!html.includes('Порожній'));
});

test('product page renders frequently bought together block', async () => {
  const product = await models.Product.findOne({ where: { slug: 'test-product' } });
  const response = await fetch(`${baseUrl}/catalog/product/${product.slug}`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(html.includes('З цим товаром купують'));
  assert.ok(html.includes('/img/to-basket.png'));
  assert.ok(html.includes('/img/add-favorite.png'));
  assert.ok(html.includes('aria-label="Додати до кошика"'));
});
