const { Model, DataTypes } = require('sequelize');

class CompareItem extends Model {
  static associate(models) {
    this.belongsTo(models.CompareList, {
      foreignKey: 'compare_list_id',
      as: 'list'
    });
    this.belongsTo(models.Product, {
      foreignKey: 'product_id',
      as: 'product'
    });
  }
}

module.exports = (sequelize) => {
  CompareItem.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      addedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        field: 'added_at'
      }
    },
    {
      sequelize,
      modelName: 'CompareItem',
      tableName: 'compare_items',
      underscored: true
    }
  );

  return CompareItem;
};
