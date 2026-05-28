const BaseModel = require('../shared/base-model');

class PaymentMethod extends BaseModel {
  constructor({ id = null, name, code, isOnline = true, isActive = true } = {}) {
    super({ id });
    this.name = name ?? null;
    this.code = code ?? null;
    this.isOnline = Boolean(isOnline);
    this.isActive = Boolean(isActive);
  }
}

module.exports = PaymentMethod;
