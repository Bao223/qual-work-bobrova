const { Model, DataTypes } = require('sequelize');
const { OrderStatus } = require('../../../models/shared/enums');

class Order extends Model {
  static associate(models) {
    this.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });
    this.belongsTo(models.Address, {
      foreignKey: 'delivery_address_id',
      as: 'deliveryAddress'
    });
    this.belongsTo(models.Address, {
      foreignKey: 'billing_address_id',
      as: 'billingAddress'
    });
    this.belongsTo(models.PaymentMethod, {
      foreignKey: 'payment_method_id',
      as: 'paymentMethod'
    });
    this.hasMany(models.OrderItem, {
      foreignKey: 'order_id',
      as: 'items'
    });
    this.hasOne(models.Shipment, {
      foreignKey: 'order_id',
      as: 'shipment'
    });
    this.hasMany(models.PaymentTransaction, {
      foreignKey: 'order_id',
      as: 'transactions'
    });
  }
}

module.exports = (sequelize) => {
  Order.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      status: {
        type: DataTypes.ENUM(...Object.values(OrderStatus)),
        allowNull: false,
        defaultValue: OrderStatus.DRAFT
      },
      subtotal: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
      },
      discountTotal: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'discount_total'
      },
      deliveryFee: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'delivery_fee'
      },
      grandTotal: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'grand_total'
      }
    },
    {
      sequelize,
      modelName: 'Order',
      tableName: 'orders',
      underscored: true
    }
  );

  return Order;
};
