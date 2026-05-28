const { Model, DataTypes } = require('sequelize');

class InventoryLog extends Model {
  static associate(models) {
    this.belongsTo(models.ProductVariant, {
      foreignKey: 'product_variant_id',
      as: 'productVariant'
    });
  }
}

module.exports = (sequelize) => {
  InventoryLog.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      changeQty: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'change_qty'
      },
      reason: {
        type: DataTypes.STRING
      }
    },
    {
      sequelize,
      modelName: 'InventoryLog',
      tableName: 'inventory_logs',
      underscored: true
    }
  );

  return InventoryLog;
};
