const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Wishlist = sequelize.define('Wishlist', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    gemId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'gems',
        key: 'id',
      },
    },
  }, {
    timestamps: true,
    tableName: 'wishlists',
    indexes: [
      {
        unique: true,
        fields: ['userId', 'gemId'],
      },
    ],
  });

  return Wishlist;
};
