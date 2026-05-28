const { Model, DataTypes } = require('sequelize');

class Category extends Model {
  static associate(models) {
    this.belongsTo(models.Category, {
      foreignKey: 'parent_id',
      as: 'parent'
    });
    this.hasMany(models.Category, {
      foreignKey: 'parent_id',
      as: 'children'
    });
    this.hasMany(models.Product, {
      foreignKey: 'category_id',
      as: 'products'
    });
  }
}

module.exports = (sequelize) => {
  Category.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      parentId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'parent_id'
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      slug: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      sortOrder: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'sort_order'
      },
      isVisible: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        field: 'is_visible'
      }
    },
    {
      sequelize,
      modelName: 'Category',
      tableName: 'categories',
      underscored: true
    }
  );

  return Category;
};
