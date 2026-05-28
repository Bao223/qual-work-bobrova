const { Op } = require('sequelize');

const { models: db } = require('../db');

const productIncludes = [
  { model: db.Category, as: 'category' },
  { model: db.Brand, as: 'brand' },
  { model: db.ProductVariant, as: 'variants' },
  { model: db.ProductImage, as: 'images' },
  { model: db.Specification, as: 'specifications' },
  { model: db.Review, as: 'reviews' }
];

const toPlainProduct = (record) => record.get({ plain: true });

const uniqueById = (products) => {
  const seen = new Set();
  return products.filter((product) => {
    if (!product?.id || seen.has(product.id)) {
      return false;
    }
    seen.add(product.id);
    return true;
  });
};

const getPopularProducts = async ({ limit = 6, excludeProductIds = [] } = {}) => {
  const where = { isActive: true };

  if (excludeProductIds.length) {
    where.id = { [Op.notIn]: excludeProductIds };
  }

  const records = await db.Product.findAll({
    where,
    include: productIncludes,
    order: [
      ['avgRating', 'DESC'],
      ['createdAt', 'DESC']
    ],
    limit
  });

  return records.map(toPlainProduct);
};

const getPurchasedProducts = async (userId) => {
  if (!userId) {
    return [];
  }

  const orders = await db.Order.findAll({
    where: { user_id: userId },
    include: [
      {
        model: db.OrderItem,
        as: 'items',
        include: [
          {
            model: db.ProductVariant,
            as: 'productVariant',
            include: [{ model: db.Product, as: 'product' }]
          }
        ]
      }
    ],
    order: [['createdAt', 'DESC']],
    limit: 10
  });

  return orders
    .flatMap((order) => order.items || [])
    .map((item) => item.productVariant?.product)
    .filter(Boolean)
    .map((product) => product.get({ plain: true }));
};

const getPersonalRecommendations = async ({ userId, limit = 6 } = {}) => {
  const purchasedProducts = await getPurchasedProducts(userId);
  const purchasedIds = purchasedProducts.map((product) => product.id);
  const categoryIds = [...new Set(purchasedProducts.map((product) => product.categoryId).filter(Boolean))];
  const brandIds = [...new Set(purchasedProducts.map((product) => product.brandId).filter(Boolean))];

  if (!purchasedProducts.length) {
    const products = await getPopularProducts({ limit });
    return {
      strategy: 'popular',
      reason: 'У покупця ще немає попередніх покупок, тому показано популярні товари каталогу.',
      products
    };
  }

  const similarRecords = await db.Product.findAll({
    where: {
      isActive: true,
      id: { [Op.notIn]: purchasedIds },
      [Op.or]: [
        categoryIds.length ? { categoryId: { [Op.in]: categoryIds } } : null,
        brandIds.length ? { brandId: { [Op.in]: brandIds } } : null
      ].filter(Boolean)
    },
    include: productIncludes,
    order: [
      ['avgRating', 'DESC'],
      ['createdAt', 'DESC']
    ],
    limit
  });

  let products = similarRecords.map(toPlainProduct);

  if (products.length < limit) {
    const fallback = await getPopularProducts({
      limit: limit - products.length,
      excludeProductIds: [...purchasedIds, ...products.map((product) => product.id)]
    });
    products = uniqueById([...products, ...fallback]);
  }

  return {
    strategy: 'purchase-history',
    reason: 'Рекомендації сформовано за категоріями та брендами товарів із попередніх покупок.',
    products
  };
};

const getSimilarProducts = async ({ product, limit = 4 } = {}) => {
  if (!product) {
    return getPopularProducts({ limit });
  }

  const where = {
    isActive: true,
    id: { [Op.ne]: product.id },
    [Op.or]: [
      product.categoryId ? { categoryId: product.categoryId } : null,
      product.brandId ? { brandId: product.brandId } : null
    ].filter(Boolean)
  };

  if (!where[Op.or].length) {
    return getPopularProducts({ limit, excludeProductIds: [product.id] });
  }

  const records = await db.Product.findAll({
    where,
    include: productIncludes,
    order: [
      ['avgRating', 'DESC'],
      ['createdAt', 'DESC']
    ],
    limit
  });

  const similar = records.map(toPlainProduct);

  if (similar.length >= limit) {
    return similar;
  }

  const fallback = await getPopularProducts({
    limit: limit - similar.length,
    excludeProductIds: [product.id, ...similar.map((item) => item.id)]
  });

  return uniqueById([...similar, ...fallback]);
};

const getFrequentlyBoughtTogether = async ({ productId, limit = 4 } = {}) => {
  if (!productId) {
    return getPopularProducts({ limit });
  }

  const product = await db.Product.findByPk(productId, {
    include: [{ model: db.ProductVariant, as: 'variants' }]
  });

  const variantIds = product?.variants?.map((variant) => variant.id) || [];
  if (!variantIds.length) {
    return getPopularProducts({ limit, excludeProductIds: [productId] });
  }

  const relatedOrders = await db.Order.findAll({
    include: [
      {
        model: db.OrderItem,
        as: 'items',
        required: true,
        where: { product_variant_id: { [Op.in]: variantIds } }
      }
    ],
    limit: 30
  });

  if (!relatedOrders.length) {
    return getSimilarProducts({ product: product.get({ plain: true }), limit });
  }

  const orderIds = relatedOrders.map((order) => order.id);
  const relatedItems = await db.OrderItem.findAll({
    where: { order_id: { [Op.in]: orderIds } },
    include: [
      {
        model: db.ProductVariant,
        as: 'productVariant',
        include: [{ model: db.Product, as: 'product' }]
      }
    ]
  });

  const counts = new Map();
  relatedItems.forEach((item) => {
    const relatedProduct = item.productVariant?.product;
    if (!relatedProduct || relatedProduct.id === productId) {
      return;
    }

    counts.set(relatedProduct.id, (counts.get(relatedProduct.id) || 0) + Number(item.quantity || 1));
  });

  const rankedIds = Array.from(counts.entries())
    .sort((left, right) => right[1] - left[1])
    .map(([id]) => id)
    .slice(0, limit);

  if (!rankedIds.length) {
    return getSimilarProducts({ product: product.get({ plain: true }), limit });
  }

  const records = await db.Product.findAll({
    where: {
      isActive: true,
      id: { [Op.in]: rankedIds }
    },
    include: productIncludes
  });
  const byId = new Map(records.map((record) => [record.id, record.get({ plain: true })]));

  return rankedIds.map((id) => byId.get(id)).filter(Boolean);
};

module.exports = {
  getFrequentlyBoughtTogether,
  productIncludes,
  getPersonalRecommendations,
  getPopularProducts,
  getSimilarProducts
};
