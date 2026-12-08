const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const requireAuth = require('../middleware/auth');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);   // used so a wrong email takes as long as a wrong password
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const clean = s => String(s || '').trim();
const publicUser = u => ({ id: u._id, email: u.email, displayName: u.displayName });

function startSession(res, user) {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, {
    httpOnly: true,                                    // JavaScript in the page cannot read it
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',     // https only when deployed
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

const fail = (res, e) => {
  console.error(e);
  res.status(500).json({ error: 'Something went wrong on the server. Try again.' });
};

// Create an account
router.post('/register', async (req, res) => {
  try {
    const email = clean(req.body.email).toLowerCase();
    const password = String(req.body.password || '');
    const displayName = clean(req.body.displayName).slice(0, 50);
    if (!EMAIL.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
    if (password.length < 8) return res.status(400).json({ error: 'Use at least 8 characters for your password.' });
    if (await User.findOne({ email })) return res.status(409).json({ error: 'An account with this email already exists. Log in instead.' });
    const user = await User.create({ email, displayName, passwordHash: await bcrypt.hash(password, 10) });
    startSession(res, user);
    res.status(201).json(publicUser(user));
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ error: 'An account with this email already exists. Log in instead.' });
    fail(res, e);
  }
});

// Log in. Every failure gives the same message so nobody can guess which emails exist.
router.post('/login', async (req, res) => {
  try {
    const user = await User.findOne({ email: clean(req.body.email).toLowerCase() });
    const ok = await bcrypt.compare(String(req.body.password || ''), user ? user.passwordHash : DUMMY_HASH);
    if (!user || !ok) return res.status(401).json({ error: 'Email or password is incorrect.' });
    startSession(res, user);
    res.json(publicUser(user));
  } catch (e) { fail(res, e); }
});

router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.status(204).end();
});

// Who is logged in? The page calls this when it loads.
router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) { res.clearCookie('token'); return res.status(401).json({ error: 'Log in to continue.' }); }
    res.json(publicUser(user));
  } catch (e) { fail(res, e); }
});

// Change the display name
router.put('/me', requireAuth, async (req, res) => {
  try {
    const displayName = clean(req.body.displayName);
    if (!displayName) return res.status(400).json({ error: 'Enter a display name.' });
    if (displayName.length > 50) return res.status(400).json({ error: 'Keep the name to 50 characters or fewer.' });
    const user = await User.findByIdAndUpdate(req.userId, { displayName }, { new: true });
    if (!user) return res.status(401).json({ error: 'Log in to continue.' });
    res.json(publicUser(user));
  } catch (e) { fail(res, e); }
});

// Step 1 of a password reset: make a one-hour link.
// Real apps email it. For the course demo we hand it to the page when SHOW_RESET_LINK=true.
router.post('/forgot', async (req, res) => {
  try {
    const email = clean(req.body.email).toLowerCase();
    if (!EMAIL.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
    const out = { message: 'If that email has an account, a reset link is ready.' };
    const user = await User.findOne({ email });
    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      user.resetTokenHash = sha(token);                 // store only the hash
      user.resetExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();
      if (process.env.SHOW_RESET_LINK === 'true') out.resetPath = '/#reset=' + token;
    }
    res.json(out);
  } catch (e) { fail(res, e); }
});

// Step 2: choose a new password with the link's token.
router.post('/reset', async (req, res) => {
  try {
    const token = clean(req.body.token);
    const password = String(req.body.password || '');
    if (password.length < 8) return res.status(400).json({ error: 'Use at least 8 characters for your password.' });
    const user = token && await User.findOne({ resetTokenHash: sha(token), resetExpires: { $gt: new Date() } });
    if (!user) return res.status(400).json({ error: 'This reset link is invalid or has expired. Request a new one.' });
    user.passwordHash = await bcrypt.hash(password, 10);
    user.resetTokenHash = null;
    user.resetExpires = null;
    await user.save();
    res.json({ ok: true });
  } catch (e) { fail(res, e); }
});

module.exports = router;