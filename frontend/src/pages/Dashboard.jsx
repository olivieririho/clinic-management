import { useState, useEffect } from 'react';
import { reportsApi } from '../services/api';
import { Layout } from '../components/Layout';

export function Dashboard() {
  const [summary, setSummary] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    totalAppointmentsToday: 0,
  });
  const [dailyReport, setDailyReport] = useState([]);
  const [reportDate, setReportDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [summaryData, dailyData] = await Promise.all([
        reportsApi.getSummary(),
        reportsApi.getDaily(reportDate),
      ]);
      setSummary(summaryData);
      setDailyReport(dailyData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = async (e) => {
    const date = e.target.value;
    setReportDate(date);
    try {
      const dailyData = await reportsApi.getDaily(date);
      setDailyReport(dailyData);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading">Loading dashboard...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-header">
        <h1>Dashboard</h1>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="summary-grid">
        <div className="card summary-card">
          <p>{summary.totalPatients}</p>
          <span>Total Patients</span>
        </div>
        <div className="card summary-card">
          <p>{summary.totalDoctors}</p>
          <span>Total Doctors</span>
        </div>
        <div className="card summary-card">
          <p>{summary.totalAppointmentsToday}</p>
          <span>Today's Appointments</span>
        </div>
      </div>

      <div className="card report-card">
        <div className="report-header">
          <h2>Daily Appointments Report</h2>
          <input
            type="date"
            value={reportDate}
            onChange={handleDateChange}
            className="date-picker"
          />
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Date/Time</th>
              </tr>
            </thead>
            <tbody>
              {dailyReport.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center' }}>
                    No appointments for this date.
                  </td>
                </tr>
              ) : (
                dailyReport.map((appointment) => (
                  <tr key={appointment.appointment_id}>
                    <td>{appointment.patient_name}</td>
                    <td>{appointment.doctor_name}</td>
                    <td>{appointment.specialization}</td>
                    <td>
                      {new Date(appointment.appointment_date).toLocaleString()}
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
