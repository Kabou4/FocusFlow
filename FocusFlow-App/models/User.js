const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email:          { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash:   { type: String, required: true },          // never the real password
    displayName:    { type: String, default: '', trim: true, maxlength: 50 },
    resetTokenHash: { type: String, default: null },            // hash of the reset link's secret
    resetExpires:   { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);