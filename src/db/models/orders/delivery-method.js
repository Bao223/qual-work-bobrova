const { Model, DataTypes } = require('sequelize');

class DeliveryMethod extends Model {
  static associate(models) {
    this.hasMany(models.Shipment, {
      foreignKey: 'delivery_method_id',
      as: 'shipments'
    });
  }
}

module.exports = (sequelize) => {
  DeliveryMethod.init(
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
      basePrice: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'base_price'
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
      modelName: 'DeliveryMethod',
      tableName: 'delivery_methods',
      underscored: true
    }
  );

  return DeliveryMethod;
};
