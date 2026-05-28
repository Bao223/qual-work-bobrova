const { Model, DataTypes } = require('sequelize');
const { ShipmentStatus } = require('../../../models/shared/enums');

class Shipment extends Model {
  static associate(models) {
    this.belongsTo(models.Order, {
      foreignKey: 'order_id',
      as: 'order'
    });
    this.belongsTo(models.DeliveryMethod, {
      foreignKey: 'delivery_method_id',
      as: 'deliveryMethod'
    });
  }
}

module.exports = (sequelize) => {
  Shipment.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      trackingNumber: {
        type: DataTypes.STRING,
        field: 'tracking_number'
      },
      status: {
        type: DataTypes.ENUM(...Object.values(ShipmentStatus)),
        allowNull: false,
        defaultValue: ShipmentStatus.PENDING
      },
      shippedAt: {
        type: DataTypes.DATE,
        field: 'shipped_at'
      },
      deliveredAt: {
        type: DataTypes.DATE,
        field: 'delivered_at'
      }
    },
    {
      sequelize,
      modelName: 'Shipment',
      tableName: 'shipments',
      underscored: true
    }
  );

  return Shipment;
};
