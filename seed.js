require('dotenv').config();
const { sequelize, User, Category, Book, Order } = require('./models');

async function seed() {
  await sequelize.sync({ force: true });

  const admin = await User.register('admin', 'admin@example.com', 'admin12345', 'admin');
  const user = await User.register('user', 'user@example.com', 'user12345', 'user');

  const cats = {};
  for (const name of ['Художественная литература', 'Программирование', 'Наука', 'Бизнес']) {
    cats[name] = await Category.create({ name });
  }

  const books = await Book.bulkCreate([
    { title: 'Мастер и Маргарита', author: 'М. Булгаков', year: 1967, price: 650, rentPrice: 120, categoryId: cats['Художественная литература'].id },
    { title: 'Преступление и наказание', author: 'Ф. Достоевский', year: 1866, price: 590, rentPrice: 110, categoryId: cats['Художественная литература'].id },
    { title: 'Чистый код', author: 'Р. Мартин', year: 2008, price: 1350, rentPrice: 250, categoryId: cats['Программирование'].id },
    { title: 'Изучаем Python', author: 'М. Лутц', year: 2019, price: 2100, rentPrice: 400, categoryId: cats['Программирование'].id },
    { title: 'Краткая история времени', author: 'С. Хокинг', year: 1988, price: 720, rentPrice: 140, categoryId: cats['Наука'].id },
    { title: 'От хорошего к великому', author: 'Дж. Коллинз', year: 2001, price: 890, rentPrice: 170, categoryId: cats['Бизнес'].id, available: false, status: 'coming_soon' },
  ]);

  const day = 24 * 60 * 60 * 1000;
  const now = Date.now();
  // Просроченная аренда (для демонстрации напоминаний)
  await Order.create({
    userId: user.id, bookId: books[2].id, type: 'rental', rentalPeriod: '2w',
    startDate: new Date(now - 20 * day), dueDate: new Date(now - 6 * day), status: 'active',
  });
  // Аренда с истекающим сроком (в ближайшие 3 дня)
  await Order.create({
    userId: user.id, bookId: books[3].id, type: 'rental', rentalPeriod: '1m',
    startDate: new Date(now - 28 * day), dueDate: new Date(now + 2 * day), status: 'active',
  });
  // Покупка
  await Order.create({ userId: user.id, bookId: books[0].id, type: 'purchase', status: 'completed' });

  console.log('Готово. admin/admin12345 (администратор), user/user12345 (покупатель).');
  await sequelize.close();
}

seed().catch((e) => { console.error(e); process.exit(1); });
