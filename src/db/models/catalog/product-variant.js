const { Model, DataTypes } = require('sequelize');

class ProductVariant extends Model {
  static associate(models) {
    this.belongsTo(models.Product, {
      foreignKey: 'product_id',
      as: 'product'
    });
    this.hasMany(models.BasketItem, {
      foreignKey: 'product_variant_id',
      as: 'basketItems'
    });
    this.hasMany(models.OrderItem, {
      foreignKey: 'product_variant_id',
      as: 'orderItems'
    });
    this.hasMany(models.InventoryLog, {
      foreignKey: 'product_variant_id',
      as: 'inventoryLogs'
    });
  }
}

module.exports = (sequelize) => {
  ProductVariant.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      sku: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      productId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'product_id'
      },
      color: {
        type: DataTypes.STRING
      },
      capacity: {
        type: DataTypes.STRING
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
      },
      discountPrice: {
        type: DataTypes.DECIMAL(10, 2),
        field: 'discount_price'
      },
      stockQty: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'stock_qty'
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
      modelName: 'ProductVariant',
      tableName: 'product_variants',
      underscored: true
    }
  );

  return ProductVariant;
};
