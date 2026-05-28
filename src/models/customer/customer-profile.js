const BaseModel = require('../shared/base-model');

class CustomerProfile extends BaseModel {
  constructor({
    id = null,
    userId,
    fullName = null,
    phone = null,
    birthDate = null,
    addresses = []
  } = {}) {
    super({ id });
    this.userId = userId ?? null;
    this.fullName = fullName;
    this.phone = phone;
    this.birthDate = birthDate ? new Date(birthDate) : birthDate;
    this.addresses = addresses;
  }

  addAddress(address) {
    this.addresses.push(address);
  }
}

module.exports = CustomerProfile;
