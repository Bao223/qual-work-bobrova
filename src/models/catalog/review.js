const BaseModel = require('../shared/base-model');

class Review extends BaseModel {
  constructor({
    id = null,
    productId,
    userId,
    rating = 0,
    text = null,
    isApproved = false,
    createdAt = new Date()
  } = {}) {
    super({ id, createdAt });
    this.productId = productId ?? null;
    this.userId = userId ?? null;
    this.rating = rating;
    this.text = text;
    this.isApproved = Boolean(isApproved);
  }
}

module.exports = Review;
