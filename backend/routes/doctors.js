const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT doctor_id, name, specialization FROM doctors ORDER BY name');
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  const { name, specialization } = req.body;
  if (!name || !specialization) {
    return res.status(400).json({ error: 'Doctor name and specialization are required.' });
  }

  try {
    const [result] = await pool.execute('INSERT INTO doctors (name, specialization) VALUES (?, ?)', [name.trim(), specialization.trim()]);
    res.status(201).json({ doctor_id: result.insertId, name: name.trim(), specialization: specialization.trim() });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  const doctorId = req.params.id;
  const { name, specialization } = req.body;

  if (!name || !specialization) {
    return res.status(400).json({ error: 'Doctor name and specialization are required.' });
  }

  try {
    await pool.execute('UPDATE doctors SET name = ?, specialization = ? WHERE doctor_id = ?', [name.trim(), specialization.trim(), doctorId]);
    res.json({ doctor_id: parseInt(doctorId, 10), name: name.trim(), specialization: specialization.trim() });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await pool.execute('DELETE FROM doctors WHERE doctor_id = ?', [req.params.id]);
    res.json({ message: 'Doctor removed.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
