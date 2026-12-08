const router = require('express').Router();
const mongoose = require('mongoose');
const Session = require('../models/Session');
const Task = require('../models/Task');
const { validTimeZone, lastDays, buildStats } = require('../lib/stats');

const fail = (res, e) => {
  console.error(e);
  res.status(500).json({ error: 'Something went wrong on the server. Try again.' });
};

// Save one finished focus session.
router.post('/', async (req, res) => {
  try {
    const plannedSeconds = Number(req.body.plannedSeconds);
    const startedAt = new Date(req.body.startedAt);
    if (!Number.isInteger(plannedSeconds) || plannedSeconds < 1 || plannedSeconds > 7200)
      return res.status(400).json({ error: 'Session length must be between 1 second and 2 hours.' });
    if (isNaN(startedAt) || startedAt.getTime() > Date.now() + 60 * 1000)
      return res.status(400).json({ error: 'Session start time is not valid.' });

    // Link the task only if it really belongs to this user.
    let task = null;
    if (req.body.taskId && mongoose.isValidObjectId(req.body.taskId)) {
      const t = await Task.findOne({ _id: req.body.taskId, user: req.userId }).select('_id');
      if (t) task = t._id;
    }

    const s = await Session.create({
      user: req.userId, task, mode: 'focus', plannedSeconds, startedAt, endedAt: new Date(), completed: true,
    });
    res.status(201).json({ id: s._id });
  } catch (e) { fail(res, e); }
});

// Numbers for the dashboard. The browser sends its time zone so "today" means the user's today.
router.get('/stats', async (req, res) => {
  try {
    const tz = validTimeZone(req.query.tz);
    const days = lastDays(tz);
    const since = new Date(Date.now() - 9 * 24 * 60 * 60 * 1000);      // 9 days back covers 7 local days in any time zone

    const rows = await Session.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.userId), mode: 'focus', completed: true, startedAt: { $gte: since } } },
      { $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$startedAt', timezone: tz } },   // group by the user's calendar day
          sessions: { $sum: 1 },
          seconds: { $sum: '$plannedSeconds' },
      } },
    ]);

    const [open, done] = await Promise.all([
      Task.countDocuments({ user: req.userId, completedAt: null }),
      Task.countDocuments({ user: req.userId, completedAt: { $ne: null } }),
    ]);
    res.json(buildStats(rows, days, { open, done }));
  } catch (e) { fail(res, e); }
});

module.exports = router;