const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }, // owner of the task
    title:       { type: String, required: [true, 'Enter a title for this task.'], trim: true, maxlength: [100, 'Keep the title to 100 characters or fewer.'] },
    description: { type: String, default: '', trim: true, maxlength: 500 },
    priority:    { type: String, enum: ['High', 'Medium', 'Low'], required: true },
    // Stored as text like "2026-12-10" so time zones can never shift the day. Empty string = no due date.
    due:         { type: String, default: '', match: [/^(\d{4}-\d{2}-\d{2})?$/, 'Due date must look like 2026-12-10.'] },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

module.exports = mongoose.model('Task', taskSchema);