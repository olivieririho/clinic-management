const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/daily', async (req, res, next) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const start = `${date} 00:00:00`;
  const end = `${date} 23:59:59`;

  try {
    const [rows] = await pool.execute(
      `SELECT
         p.name AS patient_name,
         d.name AS doctor_name,
         d.specialization,
         a.appointment_date
       FROM appointments a
       JOIN patients p ON a.patient_id = p.patient_id
       JOIN doctors d ON a.doctor_id = d.doctor_id
       WHERE a.appointment_date BETWEEN ? AND ?
       ORDER BY a.appointment_date ASC`,
      [start, end]
    );

    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.get('/summary', async (req, res, next) => {
  const date = new Date().toISOString().slice(0, 10);
  const start = `${date} 00:00:00`;
  const end = `${date} 23:59:59`;

  try {
    const [[{ totalPatients }]] = await pool.execute('SELECT COUNT(*) AS totalPatients FROM patients');
    const [[{ totalDoctors }]] = await pool.execute('SELECT COUNT(*) AS totalDoctors FROM doctors');
    const [[{ totalAppointmentsToday }]] = await pool.execute(
      'SELECT COUNT(*) AS totalAppointmentsToday FROM appointments WHERE appointment_date BETWEEN ? AND ?',
      [start, end]
    );

    res.json({ totalPatients, totalDoctors, totalAppointmentsToday });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
