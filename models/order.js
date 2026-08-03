const { DataTypes, Model } = require('sequelize');
const PERIOD_DAYS = { '2w': 14, '1m': 30, '3m': 90 };
const PERIOD_LABEL = { '2w': 'Две недели', '1m': 'Месяц', '3m': 'Три месяца' };

module.exports = (sequelize) => {
  class Order extends Model {
    get periodLabel() { return PERIOD_LABEL[this.rentalPeriod] || ''; }
  }
  Order.init({
    type: { type: DataTypes.ENUM('purchase', 'rental'), allowNull: false },
    rentalPeriod: { type: DataTypes.ENUM('2w', '1m', '3m'), allowNull: true },
    startDate: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    dueDate: { type: DataTypes.DATE, allowNull: true },
    status: { type: DataTypes.ENUM('active', 'returned', 'overdue', 'completed'), allowNull: false, defaultValue: 'active' },
    reminderSent: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  }, { sequelize, modelName: 'Order', tableName: 'orders' });
  Order.PERIOD_DAYS = PERIOD_DAYS;
  Order.PERIOD_LABEL = PERIOD_LABEL;
  return Order;
};
