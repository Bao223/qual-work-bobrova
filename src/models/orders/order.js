const BaseModel = require('../shared/base-model');
const { OrderStatus } = require('../shared/enums');

class Order extends BaseModel {
  constructor({
    id = null,
    userId,
    status = OrderStatus.DRAFT,
    subtotal = 0,
    discountTotal = 0,
    deliveryFee = 0,
    grandTotal = 0,
    deliveryAddressId,
    billingAddressId,
    paymentMethodId,
    createdAt = new Date(),
    items = [],
    shipment = null,
    transactions = []
  } = {}) {
    super({ id, createdAt });
    this.userId = userId ?? null;
    this.status = status;
    this.subtotal = subtotal;
    this.discountTotal = discountTotal;
    this.deliveryFee = deliveryFee;
    this.grandTotal = grandTotal;
    this.deliveryAddressId = deliveryAddressId ?? null;
    this.billingAddressId = billingAddressId ?? null;
    this.paymentMethodId = paymentMethodId ?? null;
    this.items = items;
    this.shipment = shipment;
    this.transactions = transactions;
  }

  addItem(item) {
    this.items.push(item);
    this.calculateTotals();
  }

  setShipment(shipment) {
    this.shipment = shipment;
  }

  addTransaction(transaction) {
    this.transactions.push(transaction);
  }

  calculateTotals() {
    this.subtotal = this.items.reduce((total, item) => total + item.lineTotal, 0);
    this.grandTotal = this.subtotal - this.discountTotal + this.deliveryFee;
  }
}

module.exports = Order;
