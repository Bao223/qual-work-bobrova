const { Op } = require('sequelize');

const {
  Category,
  Brand,
  Product,
  ProductVariant,
  ProductImage,
  Specification,
  Review
} = require('../models');
const { models: db } = require('../db');
const {
  getFrequentlyBoughtTogether,
  getPersonalRecommendations,
  getSimilarProducts,
  productIncludes
} = require('../services/recommendation-service');
const { trackProductView } = require('../services/product-analytics-service');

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

const mapCategory = (record, withChildren = true) =>
  new Category({
    id: record.id,
    parentId: record.parentId,
    name: record.name,
    slug: record.slug,
    sortOrder: record.sortOrder,
    isVisible: record.isVisible,
    children: withChildren ? [] : undefined
  });

const mapBrand = (record) =>
  new Brand({
    id: record.id,
    name: record.name,
    slug: record.slug
  });

const mapVariant = (record) =>
  new ProductVariant({
    id: record.id,
    productId: record.productId,
    sku: record.sku,
    color: record.color,
    capacity: record.capacity,
    price: record.price != null ? Number(record.price) : 0,
    discountPrice: record.discountPrice != null ? Number(record.discountPrice) : null,
    stockQty: record.stockQty ?? 0,
    isActive: record.isActive
  });

const mapImage = (record) =>
  new ProductImage({
    id: record.id,
    productId: record.productId,
    url: record.url,
    alt: record.alt,
    sortOrder: record.sortOrder
  });

const mapSpecification = (record) =>
  new Specification({
    id: record.id,
    productId: record.productId,
    key: record.key,
    value: record.value
  });

const mapReview = (record) =>
  new Review({
    id: record.id,
    productId: record.productId,
    userId: record.userId,
    rating: record.rating != null ? Number(record.rating) : 0,
    text: record.text,
    isApproved: record.isApproved,
    createdAt: record.createdAt ? new Date(record.createdAt) : undefined
  });

const buildCategoryTree = (records) => {
  const mapped = records.map((record) => mapCategory(record));
  const byId = new Map(mapped.map((category) => [category.id, category]));
  const roots = [];

  mapped.forEach((category) => {
    if (category.parentId && byId.has(category.parentId)) {
      const parent = byId.get(category.parentId);
      parent.addChild(category);
    } else {
      roots.push(category);
    }
  });

  const sortTree = (node) => {
    node.children.sort((a, b) => a.sortOrder - b.sortOrder);
    node.children.forEach(sortTree);
  };

  roots.sort((a, b) => a.sortOrder - b.sortOrder);
  roots.forEach(sortTree);

  return roots;
};

const includeAssociations = productIncludes;

const mapProduct = (record) => {
  const product = new Product({
    id: record.id,
    categoryId: record.categoryId,
    brandId: record.brandId,
    name: record.name,
    slug: record.slug,
    description: record.description,
    avgRating: record.avgRating != null ? Number(record.avgRating) : 0,
    isActive: record.isActive,
    variants: (record.variants || []).map(mapVariant),
    images: (record.images || []).map(mapImage),
    specifications: (record.specifications || []).map(mapSpecification),
    reviews: (record.reviews || []).map(mapReview),
    brand: record.brand ? mapBrand(record.brand) : null,
    category: record.category ? mapCategory(record.category, false) : null
  });

  return product;
};

const getCategories = async (_req, res, next) => {
  try {
    const categories = await db.Category.findAll({ order: [['sortOrder', 'ASC']] });
    const plainCategories = categories.map((category) => category.get({ plain: true }));
    const tree = buildCategoryTree(plainCategories).map(serialize);

    res.json(tree);
  } catch (error) {
    next(error);
  }
};

const getProducts = async (_req, res, next) => {
  try {
    const products = await db.Product.findAll({ include: includeAssociations });
    const mappedProducts = products.map((product) => mapProduct(product.get({ plain: true })));

    res.json(serialize(mappedProducts));
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const product = await db.Product.findOne({
      where: {
        [Op.or]: [{ id: productId }, { slug: productId }]
      },
      include: includeAssociations
    });

    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    const mappedProduct = mapProduct(product.get({ plain: true }));
    res.json(serialize(mappedProduct));
  } catch (error) {
    next(error);
  }
};

const renderProductPage = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const product = await db.Product.findOne({
      where: {
        [Op.or]: [{ id: productId }, { slug: productId }]
      },
      include: includeAssociations
    });

    if (!product) {
      res.status(404).send('Product not found');
      return;
    }

    const plainProduct = product.get({ plain: true });
    trackProductView(plainProduct.id);
    const mappedProduct = mapProduct(plainProduct);
    const [similarProducts, frequentlyBoughtTogether] = await Promise.all([
      getSimilarProducts({
        product: plainProduct,
        limit: 4
      }),
      getFrequentlyBoughtTogether({
        productId: plainProduct.id,
        limit: 4
      })
    ]);

    res.render('catalog/product', {
      pageTitle: `${mappedProduct.name} — Cyberstore`,
      headerConfig: res.locals.headerConfig,
      footerConfig: res.locals.footerConfig,
      product: serialize(mappedProduct),
      similarProducts: serialize(similarProducts),
      frequentlyBoughtTogether: serialize(frequentlyBoughtTogether)
    });
  } catch (error) {
    next(error);
  }
};

const getRecommendations = async (req, res, next) => {
  try {
    const recommendations = await getPersonalRecommendations({
      userId: req.user?.id,
      limit: Number.parseInt(req.query.limit, 10) || 6
    });

    res.json(serialize(recommendations));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  getProducts,
  getProductById,
  renderProductPage,
  getRecommendations
};
