const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
const phoneRegex = /^\+?[0-9]{9,15}$/;

router.use(auth);

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT patient_id, name, phone FROM patients ORDER BY name');
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  const { name, phone } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ error: 'Patient name and phone are required.' });
  }
  if (!phoneRegex.test(phone)) {
    return res.status(400).json({ error: 'Phone number is invalid. Use numbers only with country code if needed.' });
  }

  try {
    const [result] = await pool.execute('INSERT INTO patients (name, phone) VALUES (?, ?)', [name.trim(), phone.trim()]);
    res.status(201).json({ patient_id: result.insertId, name: name.trim(), phone: phone.trim() });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  const patientId = req.params.id;
  const { name, phone } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ error: 'Patient name and phone are required.' });
  }
  if (!phoneRegex.test(phone)) {
    return res.status(400).json({ error: 'Phone number is invalid. Use numbers only with country code if needed.' });
  }

  try {
    await pool.execute('UPDATE patients SET name = ?, phone = ? WHERE patient_id = ?', [name.trim(), phone.trim(), patientId]);
    res.json({ patient_id: parseInt(patientId, 10), name: name.trim(), phone: phone.trim() });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await pool.execute('DELETE FROM patients WHERE patient_id = ?', [req.params.id]);
    res.json({ message: 'Patient removed.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
