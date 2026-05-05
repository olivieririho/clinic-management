import { useState, useEffect } from 'react';
import { patientsApi } from '../services/api';
import { Layout } from '../components/Layout';

export function Patients() {
  const [patients, setPatients] = useState([]);
  const [formData, setFormData] = useState({ name: '', phone: '' });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    setLoading(true);
    try {
      const data = await patientsApi.getAll();
      setPatients(data);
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
        await patientsApi.update(editingId, formData);
      } else {
        await patientsApi.create(formData);
      }
      setFormData({ name: '', phone: '' });
      setEditingId(null);
      loadPatients();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (patient) => {
    setFormData({ name: patient.name, phone: patient.phone });
    setEditingId(patient.patient_id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this patient?')) return;
    try {
      await patientsApi.delete(id);
      loadPatients();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancel = () => {
    setFormData({ name: '', phone: '' });
    setEditingId(null);
    setError('');
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading">Loading patients...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-header">
        <h1>Patients</h1>
      </div>

      <div className="card form-card">
        <h2>{editingId ? 'Edit Patient' : 'Add New Patient'}</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
          <label>Name</label>
          <input
            type="text"
            placeholder="Patient name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <label>Phone</label>
          <input
            type="tel"
            placeholder="+1234567890"
            required
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          <div className="form-actions">
            <button type="submit" disabled={loading}>
              {editingId ? 'Update Patient' : 'Add Patient'}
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
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.length === 0 ? (
                <tr>
                  <td colSpan="3" style={{ textAlign: 'center' }}>
                    No patients found.
                  </td>
                </tr>
              ) : (
                patients.map((patient) => (
                  <tr key={patient.patient_id}>
                    <td>{patient.name}</td>
                    <td>{patient.phone}</td>
                    <td>
                      <div className="form-actions">
                        <button
                          className="secondary-button"
                          onClick={() => handleEdit(patient)}
                        >
                          Edit
                        </button>
                        <button
                          className="danger-button"
                          onClick={() => handleDelete(patient.patient_id)}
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
