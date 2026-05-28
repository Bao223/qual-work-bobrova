const BaseModel = require('./shared/base-model');
const enums = require('./shared/enums');

const User = require('./customer/user');
const Role = require('./customer/role');
const CustomerProfile = require('./customer/customer-profile');
const Address = require('./customer/address');

const Category = require('./catalog/category');
const Brand = require('./catalog/brand');
const Product = require('./catalog/product');
const ProductVariant = require('./catalog/product-variant');
const ProductImage = require('./catalog/product-image');
const Specification = require('./catalog/specification');
const Review = require('./catalog/review');

const Basket = require('./basket/basket');
const BasketItem = require('./basket/basket-item');
const BasketAudit = require('./basket/basket-audit');

const Wishlist = require('./wishlist/wishlist');
const WishlistItem = require('./wishlist/wishlist-item');

const CompareList = require('./comparison/compare-list');
const CompareItem = require('./comparison/compare-item');

const Order = require('./orders/order');
const OrderItem = require('./orders/order-item');
const DeliveryMethod = require('./orders/delivery-method');
const Shipment = require('./orders/shipment');
const PaymentMethod = require('./orders/payment-method');
const PaymentTransaction = require('./orders/payment-transaction');

const StaticPage = require('./content/static-page');
const AdminNote = require('./content/admin-note');

const InventoryLog = require('./inventory/inventory-log');

module.exports = {
  BaseModel,
  ...enums,
  User,
  Role,
  CustomerProfile,
  Address,
  Category,
  Brand,
  Product,
  ProductVariant,
  ProductImage,
  Specification,
  Review,
  Basket,
  BasketItem,
  BasketAudit,
  Wishlist,
  WishlistItem,
  CompareList,
  CompareItem,
  Order,
  OrderItem,
  DeliveryMethod,
  Shipment,
  PaymentMethod,
  PaymentTransaction,
  StaticPage,
  AdminNote,
  InventoryLog
};
