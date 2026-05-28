const BaseModel = require('../shared/base-model');

class Category extends BaseModel {
  constructor({
    id = null,
    parentId = null,
    name,
    slug,
    sortOrder = 0,
    isVisible = true,
    children = []
  } = {}) {
    super({ id });
    this.parentId = parentId;
    this.name = name ?? null;
    this.slug = slug ?? null;
    this.sortOrder = sortOrder;
    this.isVisible = Boolean(isVisible);
    this.children = children;
  }

  addChild(category) {
    this.children.push(category);
  }
}

module.exports = Category;
