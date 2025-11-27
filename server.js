// server.js
const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');

const app = express();
app.use(bodyParser.json());
app.use(express.static('public')); // slouží index.html z /public

// Nastavení Nodemailer přes env proměnné
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,        // např. "smtp.gmail.com"
  port: parseInt(process.env.SMTP_PORT || '587', 10),
  secure: process.env.SMTP_SECURE === 'true', // true pro 465
  auth: {
    user: process.env.SMTP_USER,     // tvůj SMTP uživatel (email)
    pass: process.env.SMTP_PASS      // SMTP heslo / app password
  }
});

// Odeslat POST /send { jmeno: "..." }
app.post('/send', async (req, res) => {
  const jmeno = req.body.jmeno || '(žádné jméno)';
  const to = process.env.TO_EMAIL || 'tomandesmsh@gmail.com';

  const mailOptions = {
    from: process.env.FROM_EMAIL || process.env.SMTP_USER,
    to,
    subject: 'Zpráva od nového uživatele',
    text: `Od noveho uzivatele jste dostali zpravu.. jmeno: ${jmeno}`
  };

  try {
    await transporter.sendMail(mailOptions);
    res.json({ ok: true, message: 'E-mail odeslán.' });
  } catch (err) {
    console.error('Chyba při odesílání:', err);
    res.status(500).json({ ok: false, error: err.message || String(err) });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server běží na http://localhost:${PORT}`));
