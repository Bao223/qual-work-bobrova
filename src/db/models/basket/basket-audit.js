const { Model, DataTypes } = require('sequelize');

class BasketAudit extends Model {
  static associate(models) {
    this.belongsTo(models.Basket, {
      foreignKey: 'basket_id',
      as: 'basket'
    });
  }
}

module.exports = (sequelize) => {
  BasketAudit.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      snapshotJson: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: 'snapshot_json'
      }
    },
    {
      sequelize,
      modelName: 'BasketAudit',
      tableName: 'basket_audits',
      underscored: true
    }
  );

  return BasketAudit;
};
