const BaseModel = require('../shared/base-model');

class ProductVariant extends BaseModel {
  constructor({
    id = null,
    productId,
    sku,
    color = null,
    capacity = null,
    price = 0,
    discountPrice = null,
    stockQty = 0,
    isActive = true
  } = {}) {
    super({ id });
    this.productId = productId ?? null;
    this.sku = sku ?? null;
    this.color = color;
    this.capacity = capacity;
    this.price = price;
    this.discountPrice = discountPrice;
    this.stockQty = stockQty;
    this.isActive = Boolean(isActive);
  }

  adjustStock(delta) {
    this.stockQty += delta;
  }
}

module.exports = ProductVariant;
