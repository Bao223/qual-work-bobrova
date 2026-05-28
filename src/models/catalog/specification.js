const BaseModel = require('../shared/base-model');

class Specification extends BaseModel {
  constructor({ id = null, productId, key, value } = {}) {
    super({ id });
    this.productId = productId ?? null;
    this.key = key ?? null;
    this.value = value ?? null;
  }
}

module.exports = Specification;
