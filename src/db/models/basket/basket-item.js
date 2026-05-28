const { Model, DataTypes } = require('sequelize');

class BasketItem extends Model {
  static associate(models) {
    this.belongsTo(models.Basket, {
      foreignKey: 'basket_id',
      as: 'basket'
    });
    this.belongsTo(models.ProductVariant, {
      foreignKey: 'product_variant_id',
      as: 'productVariant'
    });
  }
}

module.exports = (sequelize) => {
  BasketItem.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      name: {
        type: DataTypes.STRING
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1
      },
      unitPrice: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'unit_price'
      },
      lineTotal: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'line_total'
      }
    },
    {
      sequelize,
      modelName: 'BasketItem',
      tableName: 'basket_items',
      underscored: true
    }
  );

  return BasketItem;
};
