const defineUser = require('./customer/user');
const defineRole = require('./customer/role');
const defineCustomerProfile = require('./customer/customer-profile');
const defineAddress = require('./customer/address');

const defineCategory = require('./catalog/category');
const defineBrand = require('./catalog/brand');
const defineProduct = require('./catalog/product');
const defineProductVariant = require('./catalog/product-variant');
const defineProductImage = require('./catalog/product-image');
const defineSpecification = require('./catalog/specification');
const defineReview = require('./catalog/review');

const defineBasket = require('./basket/basket');
const defineBasketItem = require('./basket/basket-item');
const defineBasketAudit = require('./basket/basket-audit');

const defineWishlist = require('./wishlist/wishlist');
const defineWishlistItem = require('./wishlist/wishlist-item');

const defineCompareList = require('./comparison/compare-list');
const defineCompareItem = require('./comparison/compare-item');

const defineOrder = require('./orders/order');
const defineOrderItem = require('./orders/order-item');
const defineDeliveryMethod = require('./orders/delivery-method');
const defineShipment = require('./orders/shipment');
const definePaymentMethod = require('./orders/payment-method');
const definePaymentTransaction = require('./orders/payment-transaction');

const defineStaticPage = require('./content/static-page');
const defineAdminNote = require('./content/admin-note');

const defineInventoryLog = require('./inventory/inventory-log');

module.exports = (sequelize) => {
  const models = {
    User: defineUser(sequelize),
    Role: defineRole(sequelize),
    CustomerProfile: defineCustomerProfile(sequelize),
    Address: defineAddress(sequelize),
    Category: defineCategory(sequelize),
    Brand: defineBrand(sequelize),
    Product: defineProduct(sequelize),
    ProductVariant: defineProductVariant(sequelize),
    ProductImage: defineProductImage(sequelize),
    Specification: defineSpecification(sequelize),
    Review: defineReview(sequelize),
    Basket: defineBasket(sequelize),
    BasketItem: defineBasketItem(sequelize),
    BasketAudit: defineBasketAudit(sequelize),
    Wishlist: defineWishlist(sequelize),
    WishlistItem: defineWishlistItem(sequelize),
    CompareList: defineCompareList(sequelize),
    CompareItem: defineCompareItem(sequelize),
    Order: defineOrder(sequelize),
    OrderItem: defineOrderItem(sequelize),
    DeliveryMethod: defineDeliveryMethod(sequelize),
    Shipment: defineShipment(sequelize),
    PaymentMethod: definePaymentMethod(sequelize),
    PaymentTransaction: definePaymentTransaction(sequelize),
    StaticPage: defineStaticPage(sequelize),
    AdminNote: defineAdminNote(sequelize),
    InventoryLog: defineInventoryLog(sequelize)
  };

  Object.values(models).forEach((model) => {
    if (typeof model.associate === 'function') {
      model.associate(models);
    }
  });

  return models;
};
