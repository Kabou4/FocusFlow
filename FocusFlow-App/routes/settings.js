const router = require('express').Router();
const User = require('../models/User');

const NUMBERS = [
  ['focusMinutes', 'Focus length', 1, 120],
  ['shortMinutes', 'Short break', 1, 60],
  ['longMinutes', 'Long break', 1, 60],
];
const BOOLEANS = [['soundOn', 'Sound'], ['remindersOn', 'Reminders']];

const pick = (u) => ({
  focusMinutes: u.focusMinutes, shortMinutes: u.shortMinutes, longMinutes: u.longMinutes,
  soundOn: u.soundOn, remindersOn: u.remindersOn,
});

router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(401).json({ error: 'Log in to continue.' });
    res.json(pick(user));
  } catch {
    res.status(500).json({ error: 'Could not load your settings.' });
  }
});

router.put('/', async (req, res) => {
  const body = req.body || {};
  const update = {};
  for (const [key, label, min, max] of NUMBERS) {
    if (!(key in body)) continue;
    const n = Number(body[key]);
    if (!Number.isInteger(n) || n < min || n > max) {
      return res.status(400).json({ error: `${label}: enter a whole number from ${min} to ${max}.` });
    }
    update[key] = n;
  }
  for (const [key, label] of BOOLEANS) {
    if (!(key in body)) continue;
    if (typeof body[key] !== 'boolean') return res.status(400).json({ error: `${label}: choose on or off.` });
    update[key] = body[key];
  }
  try {
    const user = await User.findByIdAndUpdate(req.userId, update, { new: true, runValidators: true });
    if (!user) return res.status(401).json({ error: 'Log in to continue.' });
    res.json(pick(user));
  } catch {
    res.status(500).json({ error: 'Could not save your settings. Try again.' });
  }
});

module.exports = router;