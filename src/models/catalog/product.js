const BaseModel = require('../shared/base-model');

class Product extends BaseModel {
  constructor({
    id = null,
    categoryId,
    brandId,
    name,
    slug,
    description = null,
    avgRating = 0,
    isActive = true,
    variants = [],
    images = [],
    specifications = [],
    reviews = [],
    brand = null,
    category = null
  } = {}) {
    super({ id });
    this.categoryId = categoryId ?? null;
    this.brandId = brandId ?? null;
    this.name = name ?? null;
    this.slug = slug ?? null;
    this.description = description;
    this.avgRating = avgRating;
    this.isActive = Boolean(isActive);
    this.variants = variants;
    this.images = images;
    this.specifications = specifications;
    this.reviews = reviews;
    this.brand = brand;
    this.category = category;
  }

  addVariant(variant) {
    this.variants.push(variant);
  }

  addImage(image) {
    this.images.push(image);
  }

  addSpecification(specification) {
    this.specifications.push(specification);
  }

  addReview(review) {
    this.reviews.push(review);
  }

  getPrimaryImage() {
    return this.images?.[0] ?? null;
  }

  getPrimaryVariant() {
    return this.variants?.[0] ?? null;
  }

  getCurrentPrice() {
    const variant = this.getPrimaryVariant();
    return variant?.discountPrice ?? variant?.price ?? 0;
  }

  getOldPrice() {
    const variant = this.getPrimaryVariant();
    if (!variant?.discountPrice) {
      return null;
    }
    return variant.price ?? null;
  }

  getRatingValue() {
    return Number(this.avgRating ?? 0);
  }
}

module.exports = Product;
