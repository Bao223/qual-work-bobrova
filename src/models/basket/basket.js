const BaseModel = require('../shared/base-model');

class Basket extends BaseModel {
  constructor({
    id = null,
    userId = null,
    sessionId = null,
    createdAt = new Date(),
    updatedAt = new Date(),
    items = []
  } = {}) {
    super({ id, createdAt, updatedAt });
    this.userId = userId;
    this.sessionId = sessionId;
    this.items = items;
  }

  addItem(item) {
    const existing = this.items.find((basketItem) => basketItem.productVariantId === item.productVariantId);
    if (existing) {
      existing.quantity += item.quantity;
      existing.recalculateTotal();
    } else {
      this.items.push(item);
    }
    this.touch();
  }

  removeItem(productVariantId) {
    this.items = this.items.filter((item) => item.productVariantId !== productVariantId);
    this.touch();
  }
}

module.exports = Basket;
