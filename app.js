require('dotenv').config();
const express = require('express');
const { crews, shifts } = require('./data.js');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middleware ----------

app.use(express.json());

function requestLogger(req, res, next) {
  const timestamp = new Date().toISOString();
  const ip = req.ip || (req.socket && req.socket.remoteAddress) || 'unknown';
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl} - ${ip}`);
  next();
}
app.use(requestLogger);

// ---------- ID generation ----------
let nextCrewId = Math.max(0, ...crews.map((c) => c.id)) + 1;
let nextShiftId = Math.max(0, ...shifts.map((s) => s.id)) + 1;

// ---------- Helpers ----------
function validateCrew(body) {
  const errors = [];
  if (typeof body.name !== 'string' || body.name.trim() === '') {
    errors.push('name is required and must be a non-empty string');
  }
  if (typeof body.role !== 'string' || body.role.trim() === '') {
    errors.push('role is required and must be a non-empty string');
  }
  if (body.active !== undefined && typeof body.active !== 'boolean') {
    errors.push('active must be a boolean');
  }
  return errors;
}

function validateShift(body) {
  const errors = [];
  if (body.crewId === undefined || typeof body.crewId !== 'number') {
    errors.push('crewId is required and must be a number');
  }
  if (typeof body.berth !== 'string' || body.berth.trim() === '') {
    errors.push('berth is required and must be a non-empty string');
  }
  if (typeof body.startsAt !== 'string' || body.startsAt.trim() === '') {
    errors.push('startsAt is required (ISO date string)');
  }
  if (typeof body.endsAt !== 'string' || body.endsAt.trim() === '') {
    errors.push('endsAt is required (ISO date string)');
  }
  return errors;
}

// ---------- Routes: crews ----------

app.get('/api/v1/crews', (req, res) => {
  res.status(200).json(crews);
});

app.get('/api/v1/crews/:id', (req, res) => {
  const id = Number(req.params.id);
  const crew = crews.find((c) => c.id === id);
  if (!crew) {
    return res.status(404).json({ error: `Crew with id ${req.params.id} not found` });
  }
  res.status(200).json(crew);
});

app.post('/api/v1/crews', (req, res) => {
  const errors = validateCrew(req.body || {});
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  const newCrew = {
    id: nextCrewId++,
    name: req.body.name.trim(),
    role: req.body.role.trim(),
    active: req.body.active === undefined ? true : req.body.active
  };
  crews.push(newCrew);
  res.status(201).json(newCrew);
});

app.put('/api/v1/crews/:id', (req, res) => {
  const id = Number(req.params.id);
  const crew = crews.find((c) => c.id === id);
  if (!crew) {
    return res.status(404).json({ error: `Crew with id ${req.params.id} not found` });
  }
  const body = req.body || {};
  const errors = validateCrew(body);
  if (typeof body.active !== 'boolean') {
    errors.push('active is required for PUT');
  }
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  crew.name = body.name.trim();
  crew.role = body.role.trim();
  crew.active = body.active;
  res.status(200).json(crew);
});

app.delete('/api/v1/crews/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = crews.findIndex((c) => c.id === id);
  if (index === -1) {
    return res.status(404).json({ error: `Crew with id ${req.params.id} not found` });
  }
  const [deleted] = crews.splice(index, 1);
  res.status(200).json({ message: 'Crew deleted', crew: deleted });
});

// ---------- Routes: shifts ----------

app.get('/api/v1/shifts', (req, res) => {
  res.status(200).json(shifts);
});

app.get('/api/v1/shifts/:id', (req, res) => {
  const id = Number(req.params.id);
  const shift = shifts.find((s) => s.id === id);
  if (!shift) {
    return res.status(404).json({ error: `Shift with id ${req.params.id} not found` });
  }
  res.status(200).json(shift);
});

app.post('/api/v1/shifts', (req, res) => {
  const body = req.body || {};
  const errors = validateShift(body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  const newShift = {
    id: nextShiftId++,
    crewId: body.crewId,
    berth: body.berth.trim(),
    startsAt: body.startsAt,
    endsAt: body.endsAt
  };
  shifts.push(newShift);
  res.status(201).json(newShift);
});

app.put('/api/v1/shifts/:id', (req, res) => {
  const id = Number(req.params.id);
  const shift = shifts.find((s) => s.id === id);
  if (!shift) {
    return res.status(404).json({ error: `Shift with id ${req.params.id} not found` });
  }
  const body = req.body || {};
  const errors = validateShift(body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  shift.crewId = body.crewId;
  shift.berth = body.berth.trim();
  shift.startsAt = body.startsAt;
  shift.endsAt = body.endsAt;
  res.status(200).json(shift);
});

app.delete('/api/v1/shifts/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = shifts.findIndex((s) => s.id === id);
  if (index === -1) {
    return res.status(404).json({ error: `Shift with id ${req.params.id} not found` });
  }
  const [deleted] = shifts.splice(index, 1);
  res.status(200).json({ message: 'Shift deleted', shift: deleted });
});

// ---------- Server ----------
app.listen(PORT, () => {
  console.log(`HarborStack API running on port ${PORT}`);
});
