const { DataTypes, Model } = require('sequelize');
module.exports = (sequelize) => {
  class Book extends Model {}
  Book.init({
    title: { type: DataTypes.STRING, allowNull: false },
    author: { type: DataTypes.STRING, allowNull: false },
    year: { type: DataTypes.INTEGER, allowNull: true },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
    rentPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
    status: { type: DataTypes.ENUM('available', 'coming_soon', 'out_of_print'), allowNull: false, defaultValue: 'available' },
    available: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  }, { sequelize, modelName: 'Book', tableName: 'books' });
  return Book;
};
