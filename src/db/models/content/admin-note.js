const { Model, DataTypes } = require('sequelize');

class AdminNote extends Model {}

module.exports = (sequelize) => {
  AdminNote.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      entityType: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'entity_type'
      },
      entityId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'entity_id'
      },
      text: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      createdBy: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'created_by'
      }
    },
    {
      sequelize,
      modelName: 'AdminNote',
      tableName: 'admin_notes',
      underscored: true
    }
  );

  return AdminNote;
};
