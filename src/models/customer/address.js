const BaseModel = require('../shared/base-model');
const { AddressType } = require('../shared/enums');

class Address extends BaseModel {
  constructor({
    id = null,
    customerProfileId,
    type = AddressType.SHIPPING,
    city,
    region,
    street,
    postalCode,
    isDefault = false
  } = {}) {
    super({ id });
    this.customerProfileId = customerProfileId ?? null;
    this.type = type;
    this.city = city ?? null;
    this.region = region ?? null;
    this.street = street ?? null;
    this.postalCode = postalCode ?? null;
    this.isDefault = Boolean(isDefault);
  }
}

module.exports = Address;
