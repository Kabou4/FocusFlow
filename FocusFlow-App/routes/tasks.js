const router = require('express').Router();
const mongoose = require('mongoose');
const Task = require('../models/Task');

// Only these fields may be set from the browser.
const pick = body => {
  const out = {};
  for (const k of ['title', 'description', 'priority', 'due', 'completedAt']) if (k in body) out[k] = body[k];
  return out;
};

// Turn any error into a short JSON message the front end can show.
const fail = (res, e) => {
  if (e.name === 'ValidationError') return res.status(400).json({ error: Object.values(e.errors)[0].message });
  console.error(e);
  res.status(500).json({ error: 'Something went wrong on the server. Try again.' });
};

// Reject ids that are not valid MongoDB ids before they reach the database.
router.param('id', (req, res, next, id) =>
  mongoose.isValidObjectId(id) ? next() : res.status(404).json({ error: 'Task not found.' }));

router.get('/', async (req, res) => {
  try { res.json(await Task.find().sort({ createdAt: -1 })); } catch (e) { fail(res, e); }
});

router.post('/', async (req, res) => {
  try { res.status(201).json(await Task.create(pick(req.body))); } catch (e) { fail(res, e); }
});

router.put('/:id', async (req, res) => {
  try {
    const t = await Task.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
    t ? res.json(t) : res.status(404).json({ error: 'Task not found.' });
  } catch (e) { fail(res, e); }
});

router.delete('/:id', async (req, res) => {
  try {
    const t = await Task.findByIdAndDelete(req.params.id);
    t ? res.status(204).end() : res.status(404).json({ error: 'Task not found.' });
  } catch (e) { fail(res, e); }
});

module.exports = router;