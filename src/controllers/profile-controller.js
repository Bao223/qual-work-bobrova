const { models: db } = require('../db');
const { getProfilePageModel } = require('../view-models/pages');
const { getPersonalRecommendations } = require('../services/recommendation-service');

const serialize = (value) => {
  if (value instanceof Date) {
    return value.toISOString();
  }

  if (Array.isArray(value)) {
    return value.map(serialize);
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, nestedValue]) => [key, serialize(nestedValue)])
    );
  }

  return value;
};

const loadBasket = (userId) =>
  db.Basket.findOne({
    where: { user_id: userId },
    include: [
      {
        model: db.BasketItem,
        as: 'items',
        include: [
          {
            model: db.ProductVariant,
            as: 'productVariant',
            include: [
              {
                model: db.Product,
                as: 'product',
                include: [
                  { model: db.Brand, as: 'brand' },
                  { model: db.ProductImage, as: 'images' }
                ]
              }
            ]
          }
        ]
      }
    ]
  });

const loadOrders = (userId) =>
  db.Order.findAll({
    where: { user_id: userId },
    include: [
      { model: db.OrderItem, as: 'items' },
      { model: db.Address, as: 'deliveryAddress' },
      { model: db.PaymentMethod, as: 'paymentMethod' },
      { model: db.Shipment, as: 'shipment', include: [{ model: db.DeliveryMethod, as: 'deliveryMethod' }] },
      { model: db.PaymentTransaction, as: 'transactions' }
    ],
    order: [['createdAt', 'DESC']],
    limit: 8
  });

const loadWishlist = (userId) =>
  db.Wishlist.findOne({
    where: { user_id: userId },
    include: [
      {
        model: db.WishlistItem,
        as: 'items',
        include: [
          {
            model: db.Product,
            as: 'product',
            include: [
              { model: db.Brand, as: 'brand' },
              { model: db.ProductImage, as: 'images' },
              { model: db.ProductVariant, as: 'variants' }
            ]
          }
        ]
      }
    ]
  });

const getOrCreateWishlist = async (userId) => {
  const [wishlist] = await db.Wishlist.findOrCreate({
    where: { user_id: userId },
    defaults: { user_id: userId }
  });

  return wishlist;
};

const ensureCheckoutOptions = async () => {
  await db.DeliveryMethod.findOrCreate({
    where: { code: 'courier' },
    defaults: { name: 'Курʼєрська доставка', code: 'courier', basePrice: 149, isActive: true }
  });
  await db.PaymentMethod.findOrCreate({
    where: { code: 'online-card' },
    defaults: { name: 'Онлайн-оплата карткою', code: 'online-card', isOnline: true, isActive: true }
  });

  return Promise.all([
    db.DeliveryMethod.findAll({ where: { isActive: true }, order: [['name', 'ASC']] }),
    db.PaymentMethod.findAll({ where: { isActive: true }, order: [['name', 'ASC']] })
  ]);
};

const renderProfilePage = async (req, res, next) => {
  try {
    const { pageTitle, headerConfig, footerConfig, profile } = getProfilePageModel({
      user: req.user
    });

    const [basket, orders, recommendations, checkoutOptions] = await Promise.all([
      loadBasket(req.user.id),
      loadOrders(req.user.id),
      getPersonalRecommendations({ userId: req.user.id, limit: 6 }),
      ensureCheckoutOptions()
    ]);
    const [deliveryMethods, paymentMethods] = checkoutOptions;

    const plainBasket = basket ? basket.get({ plain: true }) : { items: [] };
    const basketTotal = (plainBasket.items || []).reduce(
      (sum, item) => sum + Number(item.lineTotal ?? 0),
      0
    );

    res.render('profile', {
      pageTitle,
      headerConfig,
      footerConfig,
      profile,
      basket: serialize({ ...plainBasket, total: basketTotal }),
      orders: serialize(orders.map((order) => order.get({ plain: true }))),
      deliveryMethods: serialize(deliveryMethods.map((method) => method.get({ plain: true }))),
      paymentMethods: serialize(paymentMethods.map((method) => method.get({ plain: true }))),
      recommendations: serialize(recommendations),
      message: req.query.message || null,
      error: req.query.error || null
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  renderProfilePage,
  renderWishlistPage: async (req, res, next) => {
    try {
      const { pageTitle, headerConfig, footerConfig } = getProfilePageModel({
        user: req.user
      });
      const wishlist = await loadWishlist(req.user.id);
      const plainWishlist = wishlist ? wishlist.get({ plain: true }) : { items: [] };
      const visibleWishlist = {
        ...plainWishlist,
        items: (plainWishlist.items || []).filter((item) => item.product)
      };

      res.render('wishlist', {
        pageTitle: `Обране - ${pageTitle}`,
        headerConfig,
        footerConfig,
        wishlist: serialize(visibleWishlist),
        message: req.query.message || null,
        error: req.query.error || null
      });
    } catch (error) {
      next(error);
    }
  },
  addWishlistItem: async (req, res, next) => {
    try {
      const productId = req.body.productId;
      const redirectTo = req.body.redirectTo || '/profile/wishlist';

      const product = await db.Product.findByPk(productId);
      if (!product) {
        res.redirect(`${redirectTo}?error=${encodeURIComponent('Товар не знайдено.')}`);
        return;
      }

      const wishlist = await getOrCreateWishlist(req.user.id);
      await db.WishlistItem.findOrCreate({
        where: { wishlist_id: wishlist.id, product_id: product.id },
        defaults: { wishlist_id: wishlist.id, product_id: product.id }
      });

      res.redirect(`${redirectTo}${redirectTo.includes('?') ? '&' : '?'}message=${encodeURIComponent('Товар додано в обране.')}`);
    } catch (error) {
      next(error);
    }
  },
  removeWishlistItem: async (req, res, next) => {
    try {
      const item = await db.WishlistItem.findByPk(req.params.itemId, {
        include: [{ model: db.Wishlist, as: 'wishlist' }]
      });

      if (!item || item.wishlist?.user_id !== req.user.id) {
        res.redirect('/profile/wishlist?error=' + encodeURIComponent('Позицію обраного не знайдено.'));
        return;
      }

      await item.destroy();
      res.redirect('/profile/wishlist?message=' + encodeURIComponent('Товар видалено з обраного.'));
    } catch (error) {
      next(error);
    }
  }
};
