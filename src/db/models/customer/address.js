const { Model, DataTypes } = require('sequelize');
const { AddressType } = require('../../../models/shared/enums');

class Address extends Model {
  static associate(models) {
    this.belongsTo(models.CustomerProfile, {
      foreignKey: 'customer_profile_id',
      as: 'customerProfile'
    });
    this.hasMany(models.Order, {
      foreignKey: 'delivery_address_id',
      as: 'deliveryOrders'
    });
    this.hasMany(models.Order, {
      foreignKey: 'billing_address_id',
      as: 'billingOrders'
    });
  }
}

module.exports = (sequelize) => {
  Address.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      type: {
        type: DataTypes.ENUM(...Object.values(AddressType)),
        allowNull: false,
        defaultValue: AddressType.SHIPPING
      },
      city: {
        type: DataTypes.STRING,
        allowNull: false
      },
      region: {
        type: DataTypes.STRING
      },
      street: {
        type: DataTypes.STRING,
        allowNull: false
      },
      postalCode: {
        type: DataTypes.STRING,
        field: 'postal_code'
      },
      isDefault: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'is_default'
      }
    },
    {
      sequelize,
      modelName: 'Address',
      tableName: 'addresses',
      underscored: true
    }
  );

  return Address;
};
