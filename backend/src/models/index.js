const { Sequelize } = require('sequelize');

// Initialize Sequelize
const sequelize = new Sequelize(process.env.DATABASE_URL || 'postgresql://localhost:5432/ika-marketplace', {
  dialect: 'postgres',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});

// Import models
const User = require('./User')(sequelize);
const Gem = require('./Gem')(sequelize);
const Order = require('./Order')(sequelize);
const Cart = require('./Cart')(sequelize);
const Review = require('./Review')(sequelize);
const Wishlist = require('./Wishlist')(sequelize);

// Define associations
User.hasMany(Gem, { foreignKey: 'sellerId', as: 'gems' });
Gem.belongsTo(User, { foreignKey: 'sellerId', as: 'seller' });

User.hasMany(Order, { foreignKey: 'buyerId', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'buyerId', as: 'buyer' });

User.hasOne(Cart, { foreignKey: 'userId', as: 'cart' });
Cart.belongsTo(User, { foreignKey: 'userId' });

Gem.hasMany(Review, { foreignKey: 'gemId', as: 'reviews' });
Review.belongsTo(Gem, { foreignKey: 'gemId' });

User.hasMany(Review, { foreignKey: 'userId', as: 'reviews' });
Review.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Wishlist, { foreignKey: 'userId', as: 'wishlist' });
Wishlist.belongsTo(User, { foreignKey: 'userId' });

Gem.hasMany(Wishlist, { foreignKey: 'gemId', as: 'wishlistItems' });
Wishlist.belongsTo(Gem, { foreignKey: 'gemId' });

module.exports = {
  sequelize,
  User,
  Gem,
  Order,
  Cart,
  Review,
  Wishlist,
};
