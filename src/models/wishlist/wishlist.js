const BaseModel = require('../shared/base-model');

class Wishlist extends BaseModel {
  constructor({ id = null, userId, items = [] } = {}) {
    super({ id });
    this.userId = userId ?? null;
    this.items = items;
  }

  addItem(item) {
    const exists = this.items.find((wishlistItem) => wishlistItem.productId === item.productId);
    if (!exists) {
      this.items.push(item);
    }
  }

  removeItem(productId) {
    this.items = this.items.filter((item) => item.productId !== productId);
  }
}

module.exports = Wishlist;
