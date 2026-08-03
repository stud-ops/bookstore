const { Sequelize } = require('sequelize');

let sequelize;
if (process.env.DATABASE_URL) {
  // PostgreSQL (требуется пакет pg)
  sequelize = new Sequelize(process.env.DATABASE_URL, { dialect: 'postgres', logging: false });
} else {
  // SQLite по умолчанию — запуск без настройки СУБД
  sequelize = new Sequelize({ dialect: 'sqlite', storage: 'data.sqlite', logging: false });
}
module.exports = sequelize;
