const AddressType = Object.freeze({
  SHIPPING: 'shipping',
  BILLING: 'billing',
  PICKUP: 'pickup'
});

const OrderStatus = Object.freeze({
  DRAFT: 'draft',
  PENDING_PAYMENT: 'pending_payment',
  PAID: 'paid',
  FULFILLED: 'fulfilled',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded'
});

const ShipmentStatus = Object.freeze({
  PENDING: 'pending',
  IN_TRANSIT: 'in_transit',
  DELIVERED: 'delivered',
  RETURNED: 'returned'
});

const PaymentStatus = Object.freeze({
  INITIATED: 'initiated',
  AUTHORIZED: 'authorized',
  SETTLED: 'settled',
  FAILED: 'failed',
  REFUNDED: 'refunded'
});

module.exports = {
  AddressType,
  OrderStatus,
  ShipmentStatus,
  PaymentStatus
};
