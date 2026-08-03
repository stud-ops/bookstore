require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');
const reminders = require('./services/reminders');

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await sequelize.sync();          // создаёт таблицы, если их нет
    reminders.schedule();            // ежедневная рассылка напоминаний
    app.listen(PORT, () => console.log(`Книжный магазин: http://localhost:${PORT}`));
  } catch (e) {
    console.error('Не удалось запустить сервер:', e);
    process.exit(1);
  }
})();
