require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());
app.use(express.static('public'));              // serves index.html, style.css, app.js, tasks.js
app.use('/api/tasks', require('./routes/tasks'));
app.get('/api/health', (req, res) => res.json({ ok: true }));

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is missing. Add it to your .env file.');
  process.exit(1);
}

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB Atlas');
    app.listen(process.env.PORT || 3000, () => console.log('Open http://localhost:' + (process.env.PORT || 3000)));
  })
  .catch(err => {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  });