const BaseModel = require('../shared/base-model');

class WishlistItem extends BaseModel {
  constructor({ id = null, wishlistId, productId, addedAt = new Date() } = {}) {
    super({ id, createdAt: addedAt });
    this.wishlistId = wishlistId ?? null;
    this.productId = productId ?? null;
    this.addedAt = addedAt instanceof Date ? addedAt : new Date(addedAt);
  }
}

module.exports = WishlistItem;
