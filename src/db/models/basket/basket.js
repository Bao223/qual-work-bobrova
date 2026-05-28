const { Model, DataTypes } = require('sequelize');

class Basket extends Model {
  static associate(models) {
    this.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });
    this.hasMany(models.BasketItem, {
      foreignKey: 'basket_id',
      as: 'items'
    });
    this.hasMany(models.BasketAudit, {
      foreignKey: 'basket_id',
      as: 'audits'
    });
  }
}

module.exports = (sequelize) => {
  Basket.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      sessionId: {
        type: DataTypes.STRING,
        field: 'session_id'
      }
    },
    {
      sequelize,
      modelName: 'Basket',
      tableName: 'baskets',
      underscored: true
    }
  );

  return Basket;
};
