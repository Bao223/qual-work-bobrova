const BaseModel = require('../shared/base-model');
const { PaymentStatus } = require('../shared/enums');

class PaymentTransaction extends BaseModel {
  constructor({
    id = null,
    orderId,
    amount = 0,
    currency = 'USD',
    gateway,
    gatewayTxnId,
    status = PaymentStatus.INITIATED,
    createdAt = new Date()
  } = {}) {
    super({ id, createdAt });
    this.orderId = orderId ?? null;
    this.amount = amount;
    this.currency = currency;
    this.gateway = gateway ?? null;
    this.gatewayTxnId = gatewayTxnId ?? null;
    this.status = status;
  }
}

module.exports = PaymentTransaction;
