import { useState, useEffect } from 'react';
import { appointmentsApi, patientsApi, doctorsApi } from '../services/api';
import { Layout } from '../components/Layout';

export function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_date: '',
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [appointmentsData, patientsData, doctorsData] = await Promise.all([
        appointmentsApi.getAll(),
        patientsApi.getAll(),
        doctorsApi.getAll(),
      ]);
      setAppointments(appointmentsData);
      setPatients(patientsData);
      setDoctors(doctorsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await appointmentsApi.update(editingId, formData);
      } else {
        await appointmentsApi.create(formData);
      }
      setFormData({ patient_id: '', doctor_id: '', appointment_date: '' });
      setEditingId(null);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (appointment) => {
    const date = new Date(appointment.appointment_date);
    const formattedDate = date.toISOString().slice(0, 16);
    setFormData({
      patient_id: appointment.patient_id,
      doctor_id: appointment.doctor_id,
      appointment_date: formattedDate,
    });
    setEditingId(appointment.appointment_id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this appointment?')) return;
    try {
      await appointmentsApi.delete(id);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancel = () => {
    setFormData({ patient_id: '', doctor_id: '', appointment_date: '' });
    setEditingId(null);
    setError('');
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading">Loading appointments...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-header">
        <h1>Appointments</h1>
      </div>

      <div className="card form-card">
        <h2>{editingId ? 'Edit Appointment' : 'Schedule New Appointment'}</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
          <label>Patient</label>
          <select
            required
            value={formData.patient_id}
            onChange={(e) =>
              setFormData({ ...formData, patient_id: e.target.value })
            }
          >
            <option value="">Select a patient</option>
            {patients.map((patient) => (
              <option key={patient.patient_id} value={patient.patient_id}>
                {patient.name}
              </option>
            ))}
          </select>

          <label>Doctor</label>
          <select
            required
            value={formData.doctor_id}
            onChange={(e) =>
              setFormData({ ...formData, doctor_id: e.target.value })
            }
          >
            <option value="">Select a doctor</option>
            {doctors.map((doctor) => (
              <option key={doctor.doctor_id} value={doctor.doctor_id}>
                {doctor.name} - {doctor.specialization}
              </option>
            ))}
          </select>

          <label>Date & Time</label>
          <input
            type="datetime-local"
            required
            value={formData.appointment_date}
            onChange={(e) =>
              setFormData({ ...formData, appointment_date: e.target.value })
            }
          />

          <div className="form-actions">
            <button type="submit" disabled={loading}>
              {editingId ? 'Update Appointment' : 'Schedule Appointment'}
            </button>
            {editingId && (
              <button type="button" className="secondary-button" onClick={handleCancel}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Date/Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center' }}>
                    No appointments found.
                  </td>
                </tr>
              ) : (
                appointments.map((appointment) => (
                  <tr key={appointment.appointment_id}>
                    <td>{appointment.patient_name}</td>
                    <td>{appointment.doctor_name}</td>
                    <td>{appointment.specialization}</td>
                    <td>
                      {new Date(appointment.appointment_date).toLocaleString()}
                    </td>
                    <td>
                      <div className="form-actions">
                        <button
                          className="secondary-button"
                          onClick={() => handleEdit(appointment)}
                        >
                          Edit
                        </button>
                        <button
                          className="danger-button"
                          onClick={() => handleDelete(appointment.appointment_id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
