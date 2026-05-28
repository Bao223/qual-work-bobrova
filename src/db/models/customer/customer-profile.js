const { Model, DataTypes } = require('sequelize');

class CustomerProfile extends Model {
  static associate(models) {
    this.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });
    this.hasMany(models.Address, {
      foreignKey: 'customer_profile_id',
      as: 'addresses'
    });
  }
}

module.exports = (sequelize) => {
  CustomerProfile.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      fullName: {
        type: DataTypes.STRING,
        field: 'full_name'
      },
      phone: {
        type: DataTypes.STRING
      },
      birthDate: {
        type: DataTypes.DATEONLY,
        field: 'birth_date'
      }
    },
    {
      sequelize,
      modelName: 'CustomerProfile',
      tableName: 'customer_profiles',
      underscored: true
    }
  );

  return CustomerProfile;
};
