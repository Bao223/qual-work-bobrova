const { Model, DataTypes } = require('sequelize');

class WishlistItem extends Model {
  static associate(models) {
    this.belongsTo(models.Wishlist, {
      foreignKey: 'wishlist_id',
      as: 'wishlist'
    });
    this.belongsTo(models.Product, {
      foreignKey: 'product_id',
      as: 'product'
    });
  }
}

module.exports = (sequelize) => {
  WishlistItem.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      }
    },
    {
      sequelize,
      modelName: 'WishlistItem',
      tableName: 'wishlist_items',
      underscored: true
    }
  );

  return WishlistItem;
};
