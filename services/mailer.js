const nodemailer = require('nodemailer');

// Если SMTP не настроен — используется jsonTransport: письма не отправляются по сети,
// а возвращаются как объект и выводятся в консоль. Это позволяет запускать проект без почтового сервера.
let transport;
if (process.env.SMTP_HOST) {
  transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
} else {
  transport = nodemailer.createTransport({ jsonTransport: true });
}

const FROM = process.env.MAIL_FROM || 'Книжный магазин <no-reply@example.com>';

async function sendMail(to, subject, text) {
  const info = await transport.sendMail({ from: FROM, to, subject, text });
  if (transport.options && transport.options.jsonTransport) {
    console.log(`[MAIL] → ${to}: ${subject}`);
  }
  return info;
}

module.exports = { sendMail };
