const jwt = require('jsonwebtoken');

// Put this in front of any route that needs a logged-in user.
// It reads the login cookie, checks it, and sets req.userId.
module.exports = function requireAuth(req, res, next) {
  const token = req.cookies && req.cookies.token;
  if (!token) return res.status(401).json({ error: 'Log in to continue.' });
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ error: 'Your session has ended. Log in again.' });
  }
};