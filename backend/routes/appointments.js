const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

const isValidDatetime = (value) => {
  const date = new Date(value);
  return !Number.isNaN(date.getTime());
};

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT
        a.appointment_id,
        a.appointment_date,
        p.patient_id,
        p.name AS patient_name,
        d.doctor_id,
        d.name AS doctor_name,
        d.specialization
      FROM appointments a
      JOIN patients p ON a.patient_id = p.patient_id
      JOIN doctors d ON a.doctor_id = d.doctor_id
      ORDER BY a.appointment_date ASC`
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  const { patient_id, doctor_id, appointment_date } = req.body;
  if (!patient_id || !doctor_id || !appointment_date) {
    return res.status(400).json({ error: 'Patient, doctor, and appointment date/time are required.' });
  }
  if (!isValidDatetime(appointment_date)) {
    return res.status(400).json({ error: 'Invalid appointment date/time format.' });
  }

  try {
    const [existing] = await pool.execute(
      'SELECT appointment_id FROM appointments WHERE doctor_id = ? AND appointment_date = ?',
      [doctor_id, appointment_date]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Doctor is already booked at this time.' });
    }

    const [result] = await pool.execute(
      'INSERT INTO appointments (patient_id, doctor_id, appointment_date) VALUES (?, ?, ?)',
      [patient_id, doctor_id, appointment_date]
    );

    res.status(201).json({ appointment_id: result.insertId, patient_id, doctor_id, appointment_date });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  const appointmentId = req.params.id;
  const { patient_id, doctor_id, appointment_date } = req.body;

  if (!patient_id || !doctor_id || !appointment_date) {
    return res.status(400).json({ error: 'Patient, doctor, and appointment date/time are required.' });
  }
  if (!isValidDatetime(appointment_date)) {
    return res.status(400).json({ error: 'Invalid appointment date/time format.' });
  }

  try {
    const [existing] = await pool.execute(
      'SELECT appointment_id FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND appointment_id <> ?',
      [doctor_id, appointment_date, appointmentId]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Doctor is already booked at this time.' });
    }

    await pool.execute(
      'UPDATE appointments SET patient_id = ?, doctor_id = ?, appointment_date = ? WHERE appointment_id = ?',
      [patient_id, doctor_id, appointment_date, appointmentId]
    );
    res.json({ appointment_id: parseInt(appointmentId, 10), patient_id, doctor_id, appointment_date });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await pool.execute('DELETE FROM appointments WHERE appointment_id = ?', [req.params.id]);
    res.json({ message: 'Appointment removed.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
