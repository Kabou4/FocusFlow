const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  user:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  task:           { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
  mode:           { type: String, enum: ['focus', 'short', 'long'], default: 'focus' },
  plannedSeconds: { type: Number, required: true, min: 1, max: 7200 },
  startedAt:      { type: Date, required: true },
  endedAt:        { type: Date, required: true },
  completed:      { type: Boolean, default: true },
}, { timestamps: true });

sessionSchema.index({ user: 1, endedAt: -1 });   // makes the stats query fast

module.exports = mongoose.model('Session', sessionSchema);