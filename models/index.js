const sequelize = require('../config/database');
const User = require('./user')(sequelize);
const Category = require('./category')(sequelize);
const Book = require('./book')(sequelize);
const Order = require('./order')(sequelize);

Category.hasMany(Book, { foreignKey: 'categoryId', onDelete: 'SET NULL' });
Book.belongsTo(Category, { foreignKey: 'categoryId' });
User.hasMany(Order, { foreignKey: 'userId' });
Order.belongsTo(User, { foreignKey: 'userId' });
Book.hasMany(Order, { foreignKey: 'bookId' });
Order.belongsTo(Book, { foreignKey: 'bookId' });

module.exports = { sequelize, User, Category, Book, Order };
