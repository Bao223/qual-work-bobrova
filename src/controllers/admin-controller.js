const { models: db } = require('../db');
const { OrderStatus } = require('../models/shared/enums');
const { getAdminAnalytics } = require('../services/analytics-service');

const ADMIN_ROLE_NAME = 'admin';

const ensureAdminRole = async () => {
  const [role] = await db.Role.findOrCreate({
    where: { name: ADMIN_ROLE_NAME },
    defaults: { name: ADMIN_ROLE_NAME }
  });

  return role;
};

const serializeCategory = (category) => ({
  id: category.id,
  parentId: category.parentId,
  name: category.name,
  slug: category.slug,
  sortOrder: category.sortOrder,
  isVisible: category.isVisible
});

const serializeUser = (user) => ({
  id: user.id,
  email: user.email,
  roles: user.roles?.map((role) => role.name) ?? []
});

const normalizeAdminTab = (tab) => {
  const allowed = new Set(['analytics', 'categories', 'users', 'products', 'orders', 'baskets']);
  return allowed.has(tab) ? tab : 'categories';
};

const renderAdminPage = async (req, res, next) => {
  try {
    const activeTab = normalizeAdminTab(req.query.tab);
    const [categories, users, products, brands, orders, baskets, analytics] = await Promise.all([
      db.Category.findAll({ order: [['sortOrder', 'ASC'], ['name', 'ASC']] }),
      db.User.findAll({
        attributes: ['id', 'email'],
        include: [
          {
            model: db.Role,
            as: 'roles',
            attributes: ['name'],
            through: { attributes: [] }
          }
        ],
        order: [['email', 'ASC']]
      }),
      db.Product.findAll({
        include: [
          { model: db.Category, as: 'category' },
          { model: db.Brand, as: 'brand' },
          { model: db.ProductVariant, as: 'variants' },
          { model: db.ProductImage, as: 'images' },
          { model: db.Specification, as: 'specifications' }
        ],
        order: [['name', 'ASC']]
      }),
      db.Brand.findAll({ order: [['name', 'ASC']] }),
      db.Order.findAll({
        include: [
          { model: db.User, as: 'user', attributes: ['id', 'email'] },
          { model: db.OrderItem, as: 'items' },
          { model: db.Address, as: 'deliveryAddress' },
          { model: db.PaymentMethod, as: 'paymentMethod' },
          { model: db.Shipment, as: 'shipment', include: [{ model: db.DeliveryMethod, as: 'deliveryMethod' }] },
          { model: db.PaymentTransaction, as: 'transactions' }
        ],
        order: [['createdAt', 'DESC']]
      }),
      db.Basket.findAll({
        include: [
          { model: db.User, as: 'user', attributes: ['id', 'email'] },
          {
            model: db.BasketItem,
            as: 'items',
            include: [{ model: db.ProductVariant, as: 'productVariant' }]
          }
        ],
        order: [['updatedAt', 'DESC']]
      }),
      getAdminAnalytics()
    ]);

    const serializedCategories = categories.map((category) =>
      serializeCategory(category.get({ plain: true }))
    );
    const serializedUsers = users.map((user) => serializeUser(user.get({ plain: true })));
    const serializedProducts = products.map((product) => product.get({ plain: true }));
    const serializedBrands = brands.map((brand) => brand.get({ plain: true }));
    const serializedOrders = orders.map((order) => order.get({ plain: true }));
    const serializedBaskets = baskets
      .map((basket) => basket.get({ plain: true }))
      .filter((basket) => basket.items?.length > 0);

    const categoriesById = new Map(serializedCategories.map((category) => [category.id, category]));

    res.locals.headerConfig = {
      primaryNavLabel: 'Адмін панель',
      primaryNav: [
        { href: '/admin?tab=categories', label: 'Категорії', isActive: activeTab === 'categories' },
        { href: '/admin?tab=products', label: 'Товари', isActive: activeTab === 'products' },
        { href: '/admin?tab=orders', label: 'Замовлення', isActive: activeTab === 'orders' },
        { href: '/admin?tab=baskets', label: 'Кошики', isActive: activeTab === 'baskets' },
        { href: '/admin?tab=analytics', label: 'Аналітика', isActive: activeTab === 'analytics' },
        { href: '/admin?tab=users', label: 'Користувачі', isActive: activeTab === 'users' }
      ],
      secondaryNav: [],
      actions: res.locals.headerConfig?.actions ?? []
    };

    res.render('admin/index', {
      pageTitle: 'Панель адміністратора',
      categories: serializedCategories,
      users: serializedUsers,
      products: serializedProducts,
      brands: serializedBrands,
      orders: serializedOrders,
      baskets: serializedBaskets,
      analytics,
      orderStatuses: Object.values(OrderStatus),
      parentLookup: Object.fromEntries(
        Array.from(categoriesById.entries()).map(([id, category]) => [id, category.name])
      ),
      activeTab,
      message: req.query.message || null,
      error: req.query.error || null,
      currentUser: req.user,
      bootstrapAdminAccess: Boolean(req.user?.isBootstrapAdmin)
    });
  } catch (error) {
    next(error);
  }
};

const parseCategoryPayload = (body) => {
  const sortOrder = Number.parseInt(body.sortOrder, 10);
  const name = body.name?.trim() ?? '';
  const slug = body.slug?.trim() ?? '';
  const parentId = body.parentId?.trim();

  return {
    name,
    slug,
    parentId: parentId ? parentId : null,
    sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
    isVisible: body.isVisible === 'true' || body.isVisible === 'on'
  };
};

const createCategory = async (req, res, next) => {
  try {
    const payload = parseCategoryPayload(req.body);

    if (!payload.name) {
      res.redirect('/admin?error=' + encodeURIComponent('Назва категорії є обов\'язковою.'));
      return;
    }

    if (!payload.slug) {
      res.redirect('/admin?error=' + encodeURIComponent('Slug є обов\'язковим.'));
      return;
    }

    await db.Category.create(payload);

    res.redirect('/admin?message=' + encodeURIComponent('Категорію створено.'));
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    const payload = parseCategoryPayload(req.body);

    const category = await db.Category.findByPk(categoryId);

    if (!category) {
      res.redirect('/admin?error=' + encodeURIComponent('Категорію не знайдено.'));
      return;
    }

    if (!payload.slug) {
      res.redirect('/admin?error=' + encodeURIComponent('Slug є обов\'язковим.'));
      return;
    }

    if (payload.parentId === categoryId) {
      res.redirect('/admin?error=' + encodeURIComponent('Категорія не може бути власним батьком.'));
      return;
    }

    await category.update(payload);

    res.redirect('/admin?message=' + encodeURIComponent('Категорію оновлено.'));
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    const category = await db.Category.findByPk(categoryId);

    if (!category) {
      res.redirect('/admin?error=' + encodeURIComponent('Категорію не знайдено.'));
      return;
    }

    await category.destroy();

    res.redirect('/admin?message=' + encodeURIComponent('Категорію видалено.'));
  } catch (error) {
    next(error);
  }
};

const parseProductPayload = (body) => {
  const price = Number.parseFloat(body.price);
  const discountPrice = Number.parseFloat(body.discountPrice);
  const stockQty = Number.parseInt(body.stockQty, 10);

  return {
    name: body.name?.trim() ?? '',
    slug: body.slug?.trim() ?? '',
    categoryId: body.categoryId?.trim() ?? '',
    brandId: body.brandId?.trim() ?? '',
    description: body.description?.trim() ?? '',
    price: Number.isFinite(price) ? price : 0,
    discountPrice: Number.isFinite(discountPrice) ? discountPrice : null,
    stockQty: Number.isFinite(stockQty) ? stockQty : 0,
    imageUrl: body.imageUrl?.trim() ?? ''
  };
};

const createProduct = async (req, res, next) => {
  try {
    const payload = parseProductPayload(req.body);

    if (!payload.name || !payload.slug) {
      res.redirect('/admin?tab=products&error=' + encodeURIComponent('Назва та slug є обовʼязковими.'));
      return;
    }

    if (!payload.categoryId || !payload.brandId) {
      res.redirect('/admin?tab=products&error=' + encodeURIComponent('Оберіть категорію та бренд.'));
      return;
    }

    const existing = await db.Product.findOne({ where: { slug: payload.slug } });
    if (existing) {
      res.redirect('/admin?tab=products&error=' + encodeURIComponent('Товар з таким slug вже існує.'));
      return;
    }

    const created = await db.Product.create({
      name: payload.name,
      slug: payload.slug,
      description: payload.description,
      avgRating: 0,
      isActive: true,
      categoryId: payload.categoryId,
      brandId: payload.brandId
    });

    const sku = `${payload.slug.toUpperCase()}-${Date.now().toString().slice(-4)}`;
    await db.ProductVariant.create({
      productId: created.id,
      sku,
      price: payload.price,
      discountPrice: payload.discountPrice,
      stockQty: payload.stockQty,
      isActive: true
    });

    if (payload.imageUrl) {
      await db.ProductImage.create({
        productId: created.id,
        url: payload.imageUrl,
        alt: payload.name,
        sortOrder: 0
      });
    }

    res.redirect('/admin?tab=products&message=' + encodeURIComponent('Товар створено.'));
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const payload = parseProductPayload(req.body);
    const product = await db.Product.findByPk(productId, {
      include: [
        { model: db.ProductVariant, as: 'variants' },
        { model: db.ProductImage, as: 'images' }
      ]
    });

    if (!product) {
      res.redirect('/admin?tab=products&error=' + encodeURIComponent('Товар не знайдено.'));
      return;
    }

    if (!payload.name || !payload.slug) {
      res.redirect('/admin?tab=products&error=' + encodeURIComponent('Назва та slug є обовʼязковими.'));
      return;
    }

    if (!payload.categoryId || !payload.brandId) {
      res.redirect('/admin?tab=products&error=' + encodeURIComponent('Оберіть категорію та бренд.'));
      return;
    }

    const existing = await db.Product.findOne({ where: { slug: payload.slug } });
    if (existing && existing.id !== product.id) {
      res.redirect('/admin?tab=products&error=' + encodeURIComponent('Товар з таким slug вже існує.'));
      return;
    }

    await product.update({
      name: payload.name,
      slug: payload.slug,
      description: payload.description,
      categoryId: payload.categoryId,
      brandId: payload.brandId
    });

    const variant = product.variants?.[0] || await db.ProductVariant.create({
      productId: product.id,
      sku: `${payload.slug.toUpperCase()}-${Date.now().toString().slice(-4)}`,
      price: payload.price,
      discountPrice: payload.discountPrice,
      stockQty: payload.stockQty,
      isActive: true
    });

    await variant.update({
      price: payload.price,
      discountPrice: payload.discountPrice,
      stockQty: payload.stockQty
    });

    const image = product.images?.[0];
    if (payload.imageUrl && image) {
      await image.update({ url: payload.imageUrl, alt: payload.name });
    } else if (payload.imageUrl) {
      await db.ProductImage.create({
        productId: product.id,
        url: payload.imageUrl,
        alt: payload.name,
        sortOrder: 0
      });
    }

    res.redirect('/admin?tab=products&message=' + encodeURIComponent('Товар оновлено.'));
  } catch (error) {
    next(error);
  }
};

const updateProductSpecifications = async (req, res, next) => {
  try {
    const product = await db.Product.findByPk(req.params.productId);

    if (!product) {
      res.redirect('/admin?tab=products&error=' + encodeURIComponent('Товар не знайдено.'));
      return;
    }

    const keys = Array.isArray(req.body.specKey) ? req.body.specKey : [req.body.specKey];
    const values = Array.isArray(req.body.specValue) ? req.body.specValue : [req.body.specValue];
    const specs = keys
      .map((key, index) => ({
        productId: product.id,
        key: key?.trim() ?? '',
        value: values[index]?.trim() ?? ''
      }))
      .filter((spec) => spec.key && spec.value);

    await db.Specification.destroy({ where: { product_id: product.id } });

    if (specs.length) {
      await db.Specification.bulkCreate(specs);
    }

    res.redirect('/admin?tab=products&message=' + encodeURIComponent('Характеристики товару оновлено.'));
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const product = await db.Product.findByPk(productId);

    if (!product) {
      res.redirect('/admin?tab=products&error=' + encodeURIComponent('Товар не знайдено.'));
      return;
    }

    await product.destroy();
    res.redirect('/admin?tab=products&message=' + encodeURIComponent('Товар видалено.'));
  } catch (error) {
    next(error);
  }
};

const grantAdmin = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const user = await db.User.findByPk(userId);

    if (!user) {
      res.redirect('/admin?error=' + encodeURIComponent('Користувача не знайдено.'));
      return;
    }

    const adminRole = await ensureAdminRole();
    const alreadyAdmin = await user.hasRole(adminRole);

    if (alreadyAdmin) {
      res.redirect('/admin?message=' + encodeURIComponent('Користувач вже має права адміністратора.'));
      return;
    }

    await user.addRole(adminRole);

    res.redirect('/admin?message=' + encodeURIComponent('Права адміністратора надано.'));
  } catch (error) {
    next(error);
  }
};

const revokeAdmin = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const user = await db.User.findByPk(userId, {
      include: [
        {
          model: db.Role,
          as: 'roles',
          where: { name: ADMIN_ROLE_NAME },
          required: false
        }
      ]
    });

    if (!user) {
      res.redirect('/admin?error=' + encodeURIComponent('Користувача не знайдено.'));
      return;
    }

    if (!user.roles || user.roles.length === 0) {
      res.redirect('/admin?message=' + encodeURIComponent('Користувач вже не є адміністратором.'));
      return;
    }

    const adminRole = user.roles[0];
    await user.removeRole(adminRole);

    res.redirect('/admin?message=' + encodeURIComponent('Права адміністратора відкликано.'));
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await db.Order.findByPk(req.params.orderId);
    const status = req.body.status;

    if (!order || !Object.values(OrderStatus).includes(status)) {
      res.redirect('/admin?tab=orders&error=' + encodeURIComponent('Замовлення або статус не знайдено.'));
      return;
    }

    await order.update({ status });
    res.redirect('/admin?tab=orders&message=' + encodeURIComponent('Статус замовлення оновлено.'));
  } catch (error) {
    next(error);
  }
};

const deleteOrder = async (req, res, next) => {
  try {
    const order = await db.Order.findByPk(req.params.orderId);

    if (order) {
      await db.OrderItem.destroy({ where: { order_id: order.id } });
      await order.destroy();
    }

    res.redirect('/admin?tab=orders&message=' + encodeURIComponent('Замовлення видалено.'));
  } catch (error) {
    next(error);
  }
};

const deleteBasketItem = async (req, res, next) => {
  try {
    await db.BasketItem.destroy({ where: { id: req.params.itemId } });
    res.redirect('/admin?tab=baskets&message=' + encodeURIComponent('Позицію кошика видалено.'));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  renderAdminPage,
  createCategory,
  updateCategory,
  deleteCategory,
  createProduct,
  updateProduct,
  updateProductSpecifications,
  deleteProduct,
  grantAdmin,
  revokeAdmin,
  updateOrderStatus,
  deleteOrder,
  deleteBasketItem
};
