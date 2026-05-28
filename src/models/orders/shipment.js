const BaseModel = require('../shared/base-model');
const { ShipmentStatus } = require('../shared/enums');

class Shipment extends BaseModel {
  constructor({
    id = null,
    orderId,
    deliveryMethodId,
    trackingNumber = null,
    status = ShipmentStatus.PENDING,
    shippedAt = null,
    deliveredAt = null
  } = {}) {
    super({ id });
    this.orderId = orderId ?? null;
    this.deliveryMethodId = deliveryMethodId ?? null;
    this.trackingNumber = trackingNumber;
    this.status = status;
    this.shippedAt = shippedAt ? new Date(shippedAt) : shippedAt;
    this.deliveredAt = deliveredAt ? new Date(deliveredAt) : deliveredAt;
  }
}

module.exports = Shipment;
