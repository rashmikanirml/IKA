const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Gem = sequelize.define('Gem', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM('precious', 'semi-precious', 'synthetic', 'organic'),
      allowNull: false,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    originalPrice: DataTypes.DECIMAL(10, 2),
    images: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    weight: {
      type: DataTypes.FLOAT,
      allowNull: false,
      comment: 'Weight in carats',
    },
    clarity: DataTypes.STRING,
    color: DataTypes.STRING,
    sellerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    stock: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
    },
    rating: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
      validate: { min: 0, max: 5 },
    },
    certificateNumber: DataTypes.STRING,
    origin: DataTypes.STRING,
    treatmentInfo: DataTypes.TEXT,
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  }, {
    timestamps: true,
    tableName: 'gems',
  });

  return Gem;
};
