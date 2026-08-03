const { Op } = require('sequelize');
const cron = require('node-cron');
const { Order, Book, User } = require('../models');
const { sendMail } = require('./mailer');

// Находит аренды с истекающим или истёкшим сроком, шлёт напоминания и помечает просроченные.
async function runReminders(verbose = false) {
  const now = new Date();
  const soon = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000); // ближайшие 3 дня
  let notified = 0;
  let overdue = 0;

  const dueSoon = await Order.findAll({
    where: { type: 'rental', status: 'active', reminderSent: false, dueDate: { [Op.lte]: soon } },
    include: [Book, User],
  });
  for (const order of dueSoon) {
    const user = order.User;
    const book = order.Book;
    if (user && user.email) {
      await sendMail(user.email, 'Напоминание об окончании срока аренды',
        `Здравствуйте, ${user.username}! Срок аренды книги «${book.title}» истекает ` +
        `${new Date(order.dueDate).toLocaleDateString('ru-RU')}. Пожалуйста, продлите или верните книгу.`);
    }
    order.reminderSent = true;
    await order.save();
    notified++;
  }

  const expired = await Order.findAll({
    where: { type: 'rental', status: 'active', dueDate: { [Op.lt]: now } },
  });
  for (const order of expired) {
    order.status = 'overdue';
    await order.save();
    overdue++;
  }

  if (verbose) console.log(`[reminders] отправлено напоминаний: ${notified}, помечено просроченными: ${overdue}`);
  return { notified, overdue };
}

// Ежедневный запуск в 09:00
function schedule() {
  cron.schedule('0 9 * * *', () => {
    runReminders(true).catch((e) => console.error('[reminders]', e));
  });
  console.log('[reminders] планировщик запущен (ежедневно в 09:00)');
}

module.exports = { runReminders, schedule };
