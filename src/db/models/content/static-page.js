const { Model, DataTypes } = require('sequelize');

class StaticPage extends Model {}

module.exports = (sequelize) => {
  StaticPage.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      slug: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: ''
      },
      isPublished: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'is_published'
      }
    },
    {
      sequelize,
      modelName: 'StaticPage',
      tableName: 'static_pages',
      underscored: true
    }
  );

  return StaticPage;
};
