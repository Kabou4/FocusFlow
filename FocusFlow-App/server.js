require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const requireAuth = require('./middleware/auth');

for (const name of ['MONGODB_URI', 'JWT_SECRET']) {
  if (!process.env[name]) {
    console.error(name + ' is missing. Add it to your .env file.');
    process.exit(1);
  }
}

const app = express();
app.set('trust proxy', 1);                 // needed for secure cookies behind Render's proxy
app.use(express.json());
app.use(cookieParser());
app.use(express.static('public'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tasks', requireAuth, require('./routes/tasks'));
app.use('/api/settings', requireAuth, require('./routes/settings'));   // timer lengths, sound, reminders
app.use('/api/sessions', requireAuth, require('./routes/sessions'));   // sessions and dashboard numbers   // tasks need a login
app.get('/api/health', (req, res) => res.json({ ok: true }));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB Atlas');
    app.listen(process.env.PORT || 3000, () => console.log('Open http://localhost:' + (process.env.PORT || 3000)));
  })
  .catch(err => {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  });