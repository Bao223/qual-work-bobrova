const { Model, DataTypes } = require('sequelize');

class Wishlist extends Model {
  static associate(models) {
    this.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });
    this.hasMany(models.WishlistItem, {
      foreignKey: 'wishlist_id',
      as: 'items'
    });
  }
}

module.exports = (sequelize) => {
  Wishlist.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      }
    },
    {
      sequelize,
      modelName: 'Wishlist',
      tableName: 'wishlists',
      underscored: true
    }
  );

  return Wishlist;
};
