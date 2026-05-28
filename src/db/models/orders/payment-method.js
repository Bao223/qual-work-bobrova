const { Model, DataTypes } = require('sequelize');

class PaymentMethod extends Model {
  static associate(models) {
    this.hasMany(models.Order, {
      foreignKey: 'payment_method_id',
      as: 'orders'
    });
    this.hasMany(models.PaymentTransaction, {
      foreignKey: 'payment_method_id',
      as: 'transactions'
    });
  }
}

module.exports = (sequelize) => {
  PaymentMethod.init(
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
      code: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      isOnline: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        field: 'is_online'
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
      modelName: 'PaymentMethod',
      tableName: 'payment_methods',
      underscored: true
    }
  );

  return PaymentMethod;
};
