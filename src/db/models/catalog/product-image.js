const { Model, DataTypes } = require('sequelize');

class ProductImage extends Model {
  static associate(models) {
    this.belongsTo(models.Product, {
      foreignKey: 'product_id',
      as: 'product'
    });
  }
}

module.exports = (sequelize) => {
  ProductImage.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      productId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'product_id'
      },
      url: {
        type: DataTypes.STRING,
        allowNull: false
      },
      alt: {
        type: DataTypes.STRING
      },
      sortOrder: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'sort_order'
      }
    },
    {
      sequelize,
      modelName: 'ProductImage',
      tableName: 'product_images',
      underscored: true
    }
  );

  return ProductImage;
};
