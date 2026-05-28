const BaseModel = require('../shared/base-model');

class CompareItem extends BaseModel {
  constructor({ id = null, compareListId, productId, addedAt = new Date() } = {}) {
    super({ id, createdAt: addedAt });
    this.compareListId = compareListId ?? null;
    this.productId = productId ?? null;
    this.addedAt = addedAt instanceof Date ? addedAt : new Date(addedAt);
  }
}

module.exports = CompareItem;
