const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email:          { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash:   { type: String, required: true },          // never the real password
    displayName:    { type: String, default: '', trim: true, maxlength: 50 },
    resetTokenHash: { type: String, default: null },            // hash of the reset link's secret
    resetExpires:   { type: Date, default: null },
    focusMinutes: { type: Number, default: 25, min: 1, max: 120 },
    shortMinutes: { type: Number, default: 5,  min: 1, max: 60 },
    longMinutes:  { type: Number, default: 15, min: 1, max: 60 },
    soundOn:      { type: Boolean, default: true },
    remindersOn:  { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);