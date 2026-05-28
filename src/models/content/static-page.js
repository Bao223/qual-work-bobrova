const BaseModel = require('../shared/base-model');

class StaticPage extends BaseModel {
  constructor({ id = null, slug, title, content = '', isPublished = false } = {}) {
    super({ id });
    this.slug = slug ?? null;
    this.title = title ?? null;
    this.content = content;
    this.isPublished = Boolean(isPublished);
  }
}

module.exports = StaticPage;
