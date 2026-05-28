const { Model, DataTypes } = require('sequelize');

class User extends Model {
  static associate(models) {
    this.belongsToMany(models.Role, {
      through: 'user_roles',
      foreignKey: 'user_id',
      otherKey: 'role_id',
      as: 'roles'
    });
    this.hasOne(models.CustomerProfile, {
      foreignKey: 'user_id',
      as: 'profile'
    });
    this.hasMany(models.Basket, {
      foreignKey: 'user_id',
      as: 'baskets'
    });
    this.hasOne(models.Wishlist, {
      foreignKey: 'user_id',
      as: 'wishlist'
    });
    this.hasMany(models.CompareList, {
      foreignKey: 'user_id',
      as: 'compareLists'
    });
    this.hasMany(models.Order, {
      foreignKey: 'user_id',
      as: 'orders'
    });
    this.hasMany(models.Review, {
      foreignKey: 'user_id',
      as: 'reviews'
    });
  }
}

module.exports = (sequelize) => {
  User.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true
        }
      },
      passwordHash: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'password_hash'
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
      modelName: 'User',
      tableName: 'users',
      underscored: true
    }
  );

  return User;
};
