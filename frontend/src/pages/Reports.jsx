import { useState, useEffect } from 'react';
import { reportsApi, appointmentsApi } from '../services/api';
import { Layout } from '../components/Layout';

export function Reports() {
  const [summary, setSummary] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    totalAppointmentsToday: 0,
  });
  const [dailyReport, setDailyReport] = useState([]);
  const [allAppointments, setAllAppointments] = useState([]);
  const [reportType, setReportType] = useState('daily');
  const [reportDate, setReportDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [dateRange, setDateRange] = useState({
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
  });
  const [doctorStats, setDoctorStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [summaryData, dailyData, appointmentsData] = await Promise.all([
        reportsApi.getSummary(),
        reportsApi.getDaily(reportDate),
        appointmentsApi.getAll(),
      ]);
      setSummary(summaryData);
      setDailyReport(dailyData);
      setAllAppointments(appointmentsData);
      calculateDoctorStats(appointmentsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const calculateDoctorStats = (appointments) => {
    const stats = {};
    appointments.forEach((apt) => {
      const doctorName = apt.doctor_name;
      if (!stats[doctorName]) {
        stats[doctorName] = {
          name: doctorName,
          specialization: apt.specialization,
          count: 0,
        };
      }
      stats[doctorName].count++;
    });
    setDoctorStats(Object.values(stats).sort((a, b) => b.count - a.count));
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

  const filterByDateRange = () => {
    const start = new Date(dateRange.startDate);
    const end = new Date(dateRange.endDate);
    end.setHours(23, 59, 59, 999);

    return allAppointments.filter((apt) => {
      const aptDate = new Date(apt.appointment_date);
      return aptDate >= start && aptDate <= end;
    });
  };

  const exportToCSV = (data, filename) => {
    if (data.length === 0) return;

    const headers = Object.keys(data[0]).join(',');
    const rows = data.map((row) =>
      Object.values(row)
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [headers, ...rows].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading">Loading reports...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-header">
        <h1>Reports</h1>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Summary Cards */}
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
        <div className="card summary-card">
          <p>{allAppointments.length}</p>
          <span>Total Appointments</span>
        </div>
      </div>

      {/* Report Type Tabs */}
      <div className="card">
        <div className="auth-tabs" style={{ marginBottom: '20px' }}>
          <button
            className={`tab-button ${reportType === 'daily' ? 'active' : ''}`}
            onClick={() => setReportType('daily')}
          >
            Daily Report
          </button>
          <button
            className={`tab-button ${reportType === 'range' ? 'active' : ''}`}
            onClick={() => setReportType('range')}
          >
            Date Range
          </button>
          <button
            className={`tab-button ${reportType === 'doctors' ? 'active' : ''}`}
            onClick={() => setReportType('doctors')}
          >
            Doctor Statistics
          </button>
        </div>

        {/* Daily Report */}
        {reportType === 'daily' && (
          <>
            <div className="report-header">
              <h2>Daily Appointments</h2>
              <div className="form-actions">
                <input
                  type="date"
                  value={reportDate}
                  onChange={handleDateChange}
                  className="date-picker"
                />
                <button
                  onClick={() =>
                    exportToCSV(
                      dailyReport.map((apt) => ({
                        patient: apt.patient_name,
                        doctor: apt.doctor_name,
                        specialization: apt.specialization,
                        date: new Date(apt.appointment_date).toLocaleString(),
                      })),
                      `appointments-${reportDate}.csv`
                    )
                  }
                >
                  Export CSV
                </button>
              </div>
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
                    dailyReport.map((appointment, index) => (
                      <tr key={index}>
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
          </>
        )}

        {/* Date Range Report */}
        {reportType === 'range' && (
          <>
            <div className="report-header">
              <h2>Appointments by Date Range</h2>
              <div className="form-actions">
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, startDate: e.target.value })
                  }
                  className="date-picker"
                />
                <span>to</span>
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, endDate: e.target.value })
                  }
                  className="date-picker"
                />
                <button
                  onClick={() =>
                    exportToCSV(
                      filterByDateRange().map((apt) => ({
                        patient: apt.patient_name,
                        doctor: apt.doctor_name,
                        specialization: apt.specialization,
                        date: new Date(apt.appointment_date).toLocaleString(),
                      })),
                      `appointments-${dateRange.startDate}-to-${dateRange.endDate}.csv`
                    )
                  }
                >
                  Export CSV
                </button>
              </div>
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
                  {filterByDateRange().length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center' }}>
                        No appointments in this date range.
                      </td>
                    </tr>
                  ) : (
                    filterByDateRange().map((appointment) => (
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
          </>
        )}

        {/* Doctor Statistics */}
        {reportType === 'doctors' && (
          <>
            <div className="report-header">
              <h2>Doctor Appointment Statistics</h2>
              <button
                onClick={() =>
                  exportToCSV(
                    doctorStats.map((stat) => ({
                      doctor: stat.name,
                      specialization: stat.specialization,
                      total_appointments: stat.count,
                    })),
                    'doctor-statistics.csv'
                  )
                }
              >
                Export CSV
              </button>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Doctor</th>
                    <th>Specialization</th>
                    <th>Total Appointments</th>
                  </tr>
                </thead>
                <tbody>
                  {doctorStats.length === 0 ? (
                    <tr>
                      <td colSpan="3" style={{ textAlign: 'center' }}>
                        No appointment statistics available.
                      </td>
                    </tr>
                  ) : (
                    doctorStats.map((stat, index) => (
                      <tr key={index}>
                        <td>{stat.name}</td>
                        <td>{stat.specialization}</td>
                        <td>{stat.count}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
