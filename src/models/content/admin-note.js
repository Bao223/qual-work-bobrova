const BaseModel = require('../shared/base-model');

class AdminNote extends BaseModel {
  constructor({
    id = null,
    entityType,
    entityId,
    text,
    createdBy,
    createdAt = new Date()
  } = {}) {
    super({ id, createdAt });
    this.entityType = entityType ?? null;
    this.entityId = entityId ?? null;
    this.text = text ?? null;
    this.createdBy = createdBy ?? null;
  }
}

module.exports = AdminNote;
