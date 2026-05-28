const { Model, DataTypes } = require('sequelize');

class Review extends Model {
  static associate(models) {
    this.belongsTo(models.Product, {
      foreignKey: 'product_id',
      as: 'product'
    });
    this.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'author'
    });
  }
}

module.exports = (sequelize) => {
  Review.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      rating: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 0,
          max: 5
        }
      },
      text: {
        type: DataTypes.TEXT
      },
      isApproved: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'is_approved'
      }
    },
    {
      sequelize,
      modelName: 'Review',
      tableName: 'reviews',
      underscored: true
    }
  );

  return Review;
};
