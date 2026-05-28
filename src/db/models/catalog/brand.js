const { Model, DataTypes } = require('sequelize');

class Brand extends Model {
  static associate(models) {
    this.hasMany(models.Product, {
      foreignKey: 'brand_id',
      as: 'products'
    });
  }
}

module.exports = (sequelize) => {
  Brand.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      slug: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      }
    },
    {
      sequelize,
      modelName: 'Brand',
      tableName: 'brands',
      underscored: true
    }
  );

  return Brand;
};
