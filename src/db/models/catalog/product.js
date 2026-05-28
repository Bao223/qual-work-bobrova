const { Model, DataTypes } = require('sequelize');

class Product extends Model {
  static associate(models) {
    this.belongsTo(models.Category, {
      foreignKey: 'category_id',
      as: 'category'
    });
    this.belongsTo(models.Brand, {
      foreignKey: 'brand_id',
      as: 'brand'
    });
    this.hasMany(models.ProductVariant, {
      foreignKey: 'product_id',
      as: 'variants'
    });
    this.hasMany(models.ProductImage, {
      foreignKey: 'product_id',
      as: 'images'
    });
    this.hasMany(models.Specification, {
      foreignKey: 'product_id',
      as: 'specifications'
    });
    this.hasMany(models.Review, {
      foreignKey: 'product_id',
      as: 'reviews'
    });
    this.hasMany(models.WishlistItem, {
      foreignKey: 'product_id',
      as: 'wishlistItems'
    });
    this.hasMany(models.CompareItem, {
      foreignKey: 'product_id',
      as: 'compareItems'
    });
  }
}

module.exports = (sequelize) => {
  Product.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      categoryId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'category_id'
      },
      brandId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'brand_id'
      },
      slug: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      description: {
        type: DataTypes.TEXT
      },
      avgRating: {
        type: DataTypes.DECIMAL(3, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'avg_rating'
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        field: 'is_active'
      }
    },
    {
      sequelize,
      modelName: 'Product',
      tableName: 'products',
      underscored: true
    }
  );

  return Product;
};
