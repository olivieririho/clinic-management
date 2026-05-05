import { useState, useEffect } from 'react';
import { doctorsApi } from '../services/api';
import { Layout } from '../components/Layout';

export function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [formData, setFormData] = useState({ name: '', specialization: '' });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDoctors();
  }, []);

  const loadDoctors = async () => {
    setLoading(true);
    try {
      const data = await doctorsApi.getAll();
      setDoctors(data);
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
        await doctorsApi.update(editingId, formData);
      } else {
        await doctorsApi.create(formData);
      }
      setFormData({ name: '', specialization: '' });
      setEditingId(null);
      loadDoctors();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (doctor) => {
    setFormData({ name: doctor.name, specialization: doctor.specialization });
    setEditingId(doctor.doctor_id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this doctor?')) return;
    try {
      await doctorsApi.delete(id);
      loadDoctors();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancel = () => {
    setFormData({ name: '', specialization: '' });
    setEditingId(null);
    setError('');
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading">Loading doctors...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-header">
        <h1>Doctors</h1>
      </div>

      <div className="card form-card">
        <h2>{editingId ? 'Edit Doctor' : 'Add New Doctor'}</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
          <label>Name</label>
          <input
            type="text"
            placeholder="Doctor name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <label>Specialization</label>
          <input
            type="text"
            placeholder="e.g., Cardiology"
            required
            value={formData.specialization}
            onChange={(e) =>
              setFormData({ ...formData, specialization: e.target.value })
            }
          />
          <div className="form-actions">
            <button type="submit" disabled={loading}>
              {editingId ? 'Update Doctor' : 'Add Doctor'}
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
                <th>Name</th>
                <th>Specialization</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {doctors.length === 0 ? (
                <tr>
                  <td colSpan="3" style={{ textAlign: 'center' }}>
                    No doctors found.
                  </td>
                </tr>
              ) : (
                doctors.map((doctor) => (
                  <tr key={doctor.doctor_id}>
                    <td>{doctor.name}</td>
                    <td>{doctor.specialization}</td>
                    <td>
                      <div className="form-actions">
                        <button
                          className="secondary-button"
                          onClick={() => handleEdit(doctor)}
                        >
                          Edit
                        </button>
                        <button
                          className="danger-button"
                          onClick={() => handleDelete(doctor.doctor_id)}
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
