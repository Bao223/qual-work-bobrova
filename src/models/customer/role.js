const BaseModel = require('../shared/base-model');

class Role extends BaseModel {
  constructor({ id = null, name } = {}) {
    super({ id });
    this.name = name ?? null;
  }
}

module.exports = Role;
