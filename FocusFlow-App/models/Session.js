const mongoose = require('mongoose');

// One document per finished focus session. Stopped sessions are not saved, so they never count.
const sessionSchema = new mongoose.Schema({
  user:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  task:           { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },   // the task chosen with "Focus", if any
  mode:           { type: String, enum: ['focus', 'short_break', 'long_break'], default: 'focus' },
  plannedSeconds: { type: Number, required: true, min: 1, max: 7200 },
  startedAt:      { type: Date, required: true },
  endedAt:        { type: Date, required: true },
  completed:      { type: Boolean, default: true },
});

module.exports = mongoose.model('Session', sessionSchema);