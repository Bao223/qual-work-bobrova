const { Model, DataTypes } = require('sequelize');
const { PaymentStatus } = require('../../../models/shared/enums');

class PaymentTransaction extends Model {
  static associate(models) {
    this.belongsTo(models.Order, {
      foreignKey: 'order_id',
      as: 'order'
    });
    this.belongsTo(models.PaymentMethod, {
      foreignKey: 'payment_method_id',
      as: 'paymentMethod'
    });
  }
}

module.exports = (sequelize) => {
  PaymentTransaction.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
      },
      currency: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'USD'
      },
      gateway: {
        type: DataTypes.STRING
      },
      gatewayTxnId: {
        type: DataTypes.STRING,
        field: 'gateway_txn_id'
      },
      status: {
        type: DataTypes.ENUM(...Object.values(PaymentStatus)),
        allowNull: false,
        defaultValue: PaymentStatus.INITIATED
      }
    },
    {
      sequelize,
      modelName: 'PaymentTransaction',
      tableName: 'payment_transactions',
      underscored: true
    }
  );

  return PaymentTransaction;
};
