const { Model, DataTypes } = require('sequelize');

class CompareList extends Model {
  static associate(models) {
    this.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });
    this.hasMany(models.CompareItem, {
      foreignKey: 'compare_list_id',
      as: 'items'
    });
  }
}

module.exports = (sequelize) => {
  CompareList.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      }
    },
    {
      sequelize,
      modelName: 'CompareList',
      tableName: 'compare_lists',
      underscored: true
    }
  );

  return CompareList;
};
