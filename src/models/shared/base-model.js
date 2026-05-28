class BaseModel {
  constructor({ id = null, createdAt = null, updatedAt = null } = {}) {
    this.id = id ?? null;
    this.createdAt = createdAt ? new Date(createdAt) : createdAt;
    this.updatedAt = updatedAt ? new Date(updatedAt) : updatedAt;
  }

  touch(timestamp = new Date()) {
    this.updatedAt = timestamp;
  }

  toPlainObject() {
    return Object.fromEntries(Object.entries(this));
  }
}

module.exports = BaseModel;
