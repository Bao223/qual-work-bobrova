const BaseModel = require('../shared/base-model');

class ProductImage extends BaseModel {
  constructor({ id = null, productId, url, alt = null, sortOrder = 0 } = {}) {
    super({ id });
    this.productId = productId ?? null;
    this.url = url ?? null;
    this.alt = alt;
    this.sortOrder = sortOrder;
  }
}

module.exports = ProductImage;
