const BaseModel = require('../shared/base-model');

class InventoryLog extends BaseModel {
  constructor({
    id = null,
    productVariantId,
    changeQty = 0,
    reason = null,
    createdAt = new Date()
  } = {}) {
    super({ id, createdAt });
    this.productVariantId = productVariantId ?? null;
    this.changeQty = changeQty;
    this.reason = reason;
  }
}

module.exports = InventoryLog;
