const BaseModel = require('../shared/base-model');

class DeliveryMethod extends BaseModel {
  constructor({ id = null, name, code, basePrice = 0, isActive = true } = {}) {
    super({ id });
    this.name = name ?? null;
    this.code = code ?? null;
    this.basePrice = basePrice;
    this.isActive = Boolean(isActive);
  }
}

module.exports = DeliveryMethod;
