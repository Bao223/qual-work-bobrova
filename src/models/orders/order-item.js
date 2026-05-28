const BaseModel = require('../shared/base-model');

class OrderItem extends BaseModel {
  constructor({
    id = null,
    orderId,
    productVariantId,
    name,
    quantity = 1,
    unitPrice = 0,
    lineTotal = null
  } = {}) {
    super({ id });
    this.orderId = orderId ?? null;
    this.productVariantId = productVariantId ?? null;
    this.name = name ?? null;
    this.quantity = quantity;
    this.unitPrice = unitPrice;
    this.lineTotal = lineTotal ?? this.quantity * this.unitPrice;
  }
}

module.exports = OrderItem;
