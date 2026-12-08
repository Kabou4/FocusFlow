const router = require('express').Router();
const mongoose = require('mongoose');
const Session = require('../models/Session');
const Task = require('../models/Task');

// Save one finished focus session
router.post('/', async (req, res) => {
  try {
    const { plannedSeconds, startedAt, endedAt, taskId } = req.body;
    const session = await Session.create({
      user: req.userId,
      task: mongoose.isValidObjectId(taskId) ? taskId : null,
      mode: 'focus',
      plannedSeconds,
      startedAt: new Date(startedAt),
      endedAt: new Date(endedAt),
      completed: true,
    });
    res.status(201).json(session);
  } catch (e) {
    res.status(400).json({ error: 'Could not save the session.' });
  }
});

// "2026-12-06" for a date, in the user's own time zone
const dayKey = (date, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(date);

router.get('/stats', async (req, res) => {
  try {
    let tz = String(req.query.tz || 'UTC');
    try { dayKey(new Date(), tz); } catch { tz = 'UTC'; }   // ignore a bad time zone name

    const since = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000);
    const rows = await Session.aggregate([
      { $match: {
          user: new mongoose.Types.ObjectId(req.userId),
          mode: 'focus', completed: true, endedAt: { $gte: since } } },
      { $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$endedAt', timezone: tz } },
          sessions: { $sum: 1 },
          minutes:  { $sum: { $divide: ['$plannedSeconds', 60] } } } },
    ]);
    const byDay = Object.fromEntries(rows.map(r => [r._id, r]));

    // Always return 7 days, oldest first, with 0 for days with no sessions
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const key = dayKey(new Date(Date.now() - i * 86400000), tz);
      const r = byDay[key];
      days.push({ date: key, sessions: r ? r.sessions : 0, minutes: r ? Math.round(r.minutes) : 0 });
    }

    const [tasksDone, tasksTotal] = await Promise.all([
      Task.countDocuments({ user: req.userId, completedAt: { $ne: null } }),
      Task.countDocuments({ user: req.userId }),
    ]);

    res.json({
      today: days[6],
      days,
      weekSessions: days.reduce((n, d) => n + d.sessions, 0),
      weekMinutes:  days.reduce((n, d) => n + d.minutes, 0),
      tasksDone, tasksTotal,
    });
  } catch (e) {
    res.status(500).json({ error: 'Could not load your stats.' });
  }
});

module.exports = router;