const router = require('express').Router();
const User = require('../models/User');
const { withDefaults, validateSettings } = require('../lib/settings');

const fail = (res, e) => {
  console.error(e);
  res.status(500).json({ error: 'Something went wrong on the server. Try again.' });
};

router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('settings').lean();
    if (!user) return res.status(401).json({ error: 'Log in to continue.' });
    res.json(withDefaults(user.settings));
  } catch (e) { fail(res, e); }
});

router.put('/', async (req, res) => {
  try {
    const { value, error } = validateSettings(req.body || {});
    if (error) return res.status(400).json({ error });
    const user = await User.findByIdAndUpdate(req.userId, { $set: { settings: value } }, { new: true }).select('settings').lean();
    if (!user) return res.status(401).json({ error: 'Log in to continue.' });
    res.json(withDefaults(user.settings));
  } catch (e) { fail(res, e); }
});

module.exports = router;