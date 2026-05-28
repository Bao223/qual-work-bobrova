const BaseModel = require('../shared/base-model');

class BasketItem extends BaseModel {
  constructor({
    id = null,
    basketId,
    productVariantId,
    name = null,
    quantity = 1,
    unitPrice = 0
  } = {}) {
    super({ id });
    this.basketId = basketId ?? null;
    this.productVariantId = productVariantId ?? null;
    this.name = name;
    this.quantity = quantity;
    this.unitPrice = unitPrice;
    this.lineTotal = this.quantity * this.unitPrice;
  }

  recalculateTotal() {
    this.lineTotal = this.quantity * this.unitPrice;
  }
}

module.exports = BasketItem;
