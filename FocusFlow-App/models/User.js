const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email:          { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash:   { type: String, required: true },          // never the real password
    displayName:    { type: String, default: '', trim: true, maxlength: 50 },
    resetTokenHash: { type: String, default: null },            // hash of the reset link's secret
    resetExpires:   { type: Date, default: null },
    settings: {                                                 // timer lengths and switches (see lib/settings.js)
      focusMinutes:    { type: Number,  default: 25 },
      shortMinutes:    { type: Number,  default: 5 },
      longMinutes:     { type: Number,  default: 15 },
      autoStartBreaks: { type: Boolean, default: true },
      soundOn:         { type: Boolean, default: true },
      remindersOn:     { type: Boolean, default: true },
      browserNotify:   { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);