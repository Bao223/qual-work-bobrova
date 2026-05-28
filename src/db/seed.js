const { sequelize, models } = require('./index');

const seedCategories = [
  {
    name: '\u0421\u043c\u0430\u0440\u0442\u0444\u043e\u043d\u0438',
    slug: 'smartphones',
    sortOrder: 1,
    children: [
      { name: '\u0424\u043b\u0430\u0433\u043c\u0430\u043d\u0438', slug: 'smartphones-flagship', sortOrder: 1 },
      { name: '\u0411\u044e\u0434\u0436\u0435\u0442\u043d\u0456', slug: 'smartphones-budget', sortOrder: 2 }
    ]
  },
  {
    name: '\u041d\u043e\u0443\u0442\u0431\u0443\u043a\u0438',
    slug: 'laptops',
    sortOrder: 2,
    children: [
      { name: '\u0423\u043b\u044c\u0442\u0440\u0430\u0431\u0443\u043a\u0438', slug: 'laptops-ultrabooks', sortOrder: 1 },
      { name: '\u0414\u043b\u044f \u0456\u0433\u043e\u0440', slug: 'laptops-gaming', sortOrder: 2 }
    ]
  },
  {
    name: '\u0421\u043c\u0430\u0440\u0442-\u0433\u043e\u0434\u0438\u043d\u043d\u0438\u043a\u0438',
    slug: 'smartwatches',
    sortOrder: 3,
    children: [
      { name: '\u0421\u043f\u043e\u0440\u0442', slug: 'smartwatches-sport', sortOrder: 1 },
      { name: '\u041a\u043b\u0430\u0441\u0438\u043a\u0430', slug: 'smartwatches-classic', sortOrder: 2 }
    ]
  },
  {
    name: '\u0410\u043a\u0441\u0435\u0441\u0443\u0430\u0440\u0438',
    slug: 'accessories',
    sortOrder: 4,
    children: [
      { name: '\u0427\u043e\u0445\u043b\u0438', slug: 'accessories-cases', sortOrder: 1 },
      { name: '\u0417\u0430\u0440\u044f\u0434\u043d\u0456 \u043f\u0440\u0438\u0441\u0442\u0440\u043e\u0457', slug: 'accessories-chargers', sortOrder: 2 },
      { name: '\u041d\u0430\u0432\u0443\u0448\u043d\u0438\u043a\u0438', slug: 'accessories-headphones', sortOrder: 3 }
    ]
  },
  {
    name: '\u0410\u0443\u0434\u0456\u043e',
    slug: 'audio',
    sortOrder: 5,
    children: [
      { name: '\u0411\u0435\u0437\u0434\u0440\u043e\u0442\u043e\u0432\u0456', slug: 'audio-wireless', sortOrder: 1 },
      { name: '\u041a\u043e\u043b\u043e\u043d\u043a\u0438', slug: 'audio-speakers', sortOrder: 2 }
    ]
  }
];

const parseSeedFlags = () => new Set(process.argv.slice(2));

const ensureCategories = async (options = {}) => {
  const { force = false } = options;
  const existing = await models.Category.findAll({
    attributes: ['id', 'name', 'slug', 'parentId'],
    order: [
      ['sortOrder', 'ASC'],
      ['name', 'ASC']
    ]
  });

  if (!force && existing.length > 0) {
    console.log(`Found ${existing.length} categories, skipping seed.`);
    return;
  }

  const bySlug = new Map(existing.map((category) => [category.slug, category]));

  for (const parent of seedCategories) {
    const [createdParent] = await models.Category.findOrCreate({
      where: { slug: parent.slug },
      defaults: {
        name: parent.name,
        slug: parent.slug,
        sortOrder: parent.sortOrder,
        isVisible: true
      }
    });

    for (const child of parent.children ?? []) {
      if (!bySlug.has(child.slug)) {
        await models.Category.findOrCreate({
          where: { slug: child.slug },
          defaults: {
            name: child.name,
            slug: child.slug,
            sortOrder: child.sortOrder,
            parentId: createdParent.id,
            isVisible: true
          }
        });
      }
    }
  }

  console.log('Seeded placeholder categories.');
};

const createProductSeed = async (product, created) => {
  await models.ProductVariant.create({
    productId: created.id,
    sku: product.sku,
    color: product.color,
    capacity: product.capacity,
    price: product.price,
    discountPrice: product.discountPrice ?? null,
    stockQty: product.stockQty ?? 24,
    isActive: true
  });

  await models.ProductImage.create({
    productId: created.id,
    url: product.imageUrl,
    alt: product.imageAlt ?? created.name,
    sortOrder: 0
  });

  for (const spec of product.specifications ?? []) {
    await models.Specification.create({
      productId: created.id,
      key: spec.key,
      value: spec.value
    });
  }
};

const ensureProducts = async (options = {}) => {
  const { force = false } = options;
  const productCount = await models.Product.count();
  if (!force && productCount > 0) {
    console.log(`Found ${productCount} products, skipping seed.`);
    return;
  }

  const categories = await models.Category.findAll({
    attributes: ['id', 'slug', 'name']
  });
  const categoryBySlug = new Map(categories.map((category) => [category.slug, category]));

  const [brandNeo] = await models.Brand.findOrCreate({
    where: { slug: 'neo' },
    defaults: { name: 'Neo', slug: 'neo' }
  });
  const [brandAero] = await models.Brand.findOrCreate({
    where: { slug: 'aero' },
    defaults: { name: 'Aero', slug: 'aero' }
  });
  const [brandPulse] = await models.Brand.findOrCreate({
    where: { slug: 'pulse' },
    defaults: { name: 'Pulse', slug: 'pulse' }
  });

  const seedProducts = [
    {
      name: 'Neo X1 256GB',
      slug: 'neo-x1-256',
      description: 'Смартфон з яскравим OLED-дисплеєм і швидкою зарядкою.',
      avgRating: 4.6,
      sku: 'NEO-X1-256-BK',
      color: 'Black',
      capacity: '256GB',
      price: 28999,
      discountPrice: 25999,
      stockQty: 42,
      imageUrl: 'https://via.placeholder.com/480x360.png?text=Neo+X1',
      imageAlt: 'Neo X1',
      specifications: [
        { key: 'Дисплей', value: '6.5\" OLED' },
        { key: 'Процесор', value: '8-ядерний' },
        { key: 'Камера', value: '50 Мп' }
      ],
      categorySlug: 'smartphones',
      brandId: brandNeo.id
    },
    {
      name: 'AeroBook Pro 14',
      slug: 'aerobook-pro-14',
      description: 'Легкий ноутбук для роботи й навчання з автономністю до 12 годин.',
      avgRating: 4.4,
      sku: 'AERO-PRO-14',
      color: 'Silver',
      capacity: '512GB',
      price: 39999,
      discountPrice: null,
      stockQty: 18,
      imageUrl: 'https://via.placeholder.com/480x360.png?text=AeroBook+Pro',
      imageAlt: 'AeroBook Pro 14',
      specifications: [
        { key: 'Процесор', value: 'Intel i5' },
        { key: 'ОЗП', value: '16GB' },
        { key: 'Вага', value: '1.35 кг' }
      ],
      categorySlug: 'laptops',
      brandId: brandAero.id
    },
    {
      name: 'Pulse Active 2',
      slug: 'pulse-active-2',
      description: 'Смарт-годинник з трекінгом активності та водозахистом.',
      avgRating: 4.2,
      sku: 'PULSE-ACT-2',
      color: 'Graphite',
      capacity: 'GPS',
      price: 8999,
      discountPrice: 7999,
      stockQty: 36,
      imageUrl: 'https://via.placeholder.com/480x360.png?text=Pulse+Active',
      imageAlt: 'Pulse Active 2',
      specifications: [
        { key: 'Екран', value: '1.6\" AMOLED' },
        { key: 'Автономність', value: '7 днів' },
        { key: 'Захист', value: '5 ATM' }
      ],
      categorySlug: 'smartwatches',
      brandId: brandPulse.id
    }
  ];

  for (const product of seedProducts) {
    const category = categoryBySlug.get(product.categorySlug);
    if (!category) {
      console.warn(`Category "${product.categorySlug}" not found, skipping product ${product.slug}.`);
      continue;
    }
    const [existingProduct, wasCreated] = await models.Product.findOrCreate({
      where: { slug: product.slug },
      defaults: {
        name: product.name,
        slug: product.slug,
        description: product.description,
        avgRating: product.avgRating ?? 0,
        isActive: true,
        categoryId: category.id,
        brandId: product.brandId
      }
    });

    if (wasCreated) {
      await createProductSeed(product, existingProduct);
    }
  }

  console.log('Seeded placeholder products.');
};

(async () => {
  try {
    const flags = parseSeedFlags();
    const force = flags.has('--force');
    await sequelize.authenticate();
    await sequelize.sync();
    await ensureCategories({ force });
    await ensureProducts({ force });
  } catch (error) {
    console.error('Failed to seed categories:', error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
})();
