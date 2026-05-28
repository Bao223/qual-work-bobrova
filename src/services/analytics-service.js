const { Op } = require('sequelize');

const { models: db } = require('../db');
const { getProductViewCounts } = require('./product-analytics-service');

const toNumber = (value) => Number(value ?? 0);

const buildSparkline = (items, valueKey) => {
  const max = Math.max(...items.map((item) => toNumber(item[valueKey])), 1);

  return items.map((item) => ({
    ...item,
    percent: Math.round((toNumber(item[valueKey]) / max) * 100)
  }));
};

const getPopularPurchasedProducts = async ({ limit = 5 } = {}) => {
  const items = await db.OrderItem.findAll({
    include: [
      {
        model: db.ProductVariant,
        as: 'productVariant',
        include: [
          {
            model: db.Product,
            as: 'product',
            include: [{ model: db.Brand, as: 'brand' }]
          }
        ]
      }
    ]
  });

  const byProduct = new Map();
  items.forEach((item) => {
    const product = item.productVariant?.product;
    if (!product) {
      return;
    }

    const current = byProduct.get(product.id) || {
      product: product.get({ plain: true }),
      quantity: 0,
      revenue: 0
    };
    current.quantity += toNumber(item.quantity);
    current.revenue += toNumber(item.lineTotal);
    byProduct.set(product.id, current);
  });

  return Array.from(byProduct.values())
    .sort((left, right) => right.quantity - left.quantity)
    .slice(0, limit);
};

const getPopularViewedProducts = async ({ limit = 5 } = {}) => {
  const viewCounts = getProductViewCounts()
    .sort((left, right) => right.views - left.views)
    .slice(0, limit);

  if (!viewCounts.length) {
    return [];
  }

  const products = await db.Product.findAll({
    where: { id: { [Op.in]: viewCounts.map((item) => item.productId) } },
    include: [{ model: db.Brand, as: 'brand' }]
  });
  const productById = new Map(products.map((product) => [product.id, product.get({ plain: true })]));

  return viewCounts.map((item) => ({
    product: productById.get(item.productId),
    views: item.views
  })).filter((item) => item.product);
};

const getAdminAnalytics = async () => {
  const [orderCount, userCount, productCount, orders, purchasedProducts, viewedProducts] =
    await Promise.all([
      db.Order.count(),
      db.User.count(),
      db.Product.count(),
      db.Order.findAll(),
      getPopularPurchasedProducts(),
      getPopularViewedProducts()
    ]);

  const revenue = orders.reduce((sum, order) => sum + toNumber(order.grandTotal), 0);
  const averageOrderValue = orderCount ? revenue / orderCount : 0;
  const conversionRate = userCount ? (orderCount / userCount) * 100 : 0;

  return {
    totals: {
      orders: orderCount,
      users: userCount,
      products: productCount,
      revenue,
      averageOrderValue,
      conversionRate
    },
    purchasedProducts: buildSparkline(purchasedProducts, 'quantity'),
    viewedProducts: buildSparkline(viewedProducts, 'views')
  };
};

module.exports = {
  getAdminAnalytics,
  getPopularPurchasedProducts,
  getPopularViewedProducts
};
