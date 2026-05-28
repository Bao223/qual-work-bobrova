const BaseModel = require('../shared/base-model');

class BasketAudit extends BaseModel {
  constructor({ id = null, basketId, snapshotJson, createdAt = new Date() } = {}) {
    super({ id, createdAt });
    this.basketId = basketId ?? null;
    this.snapshotJson = snapshotJson ?? null;
  }
}

module.exports = BasketAudit;
