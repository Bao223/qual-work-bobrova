const BaseModel = require('../shared/base-model');

class Brand extends BaseModel {
  constructor({ id = null, name, slug } = {}) {
    super({ id });
    this.name = name ?? null;
    this.slug = slug ?? null;
  }
}

module.exports = Brand;
