const BaseModel = require('../shared/base-model');

class User extends BaseModel {
  constructor({
    id = null,
    email,
    passwordHash,
    createdAt = new Date(),
    isActive = true,
    roles = []
  } = {}) {
    super({ id, createdAt });
    this.email = email ?? null;
    this.passwordHash = passwordHash ?? null;
    this.isActive = Boolean(isActive);
    this.roles = roles;
  }

  addRole(role) {
    if (!this.roles.find((assigned) => assigned.id === role.id)) {
      this.roles.push(role);
    }
  }
}

module.exports = User;
