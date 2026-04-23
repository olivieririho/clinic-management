document.addEventListener('DOMContentLoaded', () => {
  const reportDateInput = document.getElementById('reportDate');
  const today = new Date().toISOString().slice(0, 10);
  reportDateInput.value = today;

  const loadData = async () => {
    const summary = await authFetch(`${apiBase}/reports/summary`);
    document.getElementById('totalPatients').textContent = summary.totalPatients;
    document.getElementById('totalDoctors').textContent = summary.totalDoctors;
    document.getElementById('totalAppointmentsToday').textContent = summary.totalAppointmentsToday;

    await loadReport(reportDateInput.value);
  };

  const loadReport = async (date) => {
    const reportBody = document.getElementById('reportBody');
    reportBody.innerHTML = '<tr><td colspan="4">Loading...</td></tr>';

    const appointments = await authFetch(`${apiBase}/reports/daily?date=${date}`);
    if (!appointments.length) {
      reportBody.innerHTML = '<tr><td colspan="4">No appointments for this day.</td></tr>';
      return;
    }

    reportBody.innerHTML = appointments
      .map((item) => `
        <tr>
          <td>${item.patient_name}</td>
          <td>${item.doctor_name}</td>
          <td>${item.specialization}</td>
          <td>${new Date(item.appointment_date).toLocaleString()}</td>
        </tr>
      `)
      .join('');
  };

  reportDateInput.addEventListener('change', () => {
    loadReport(reportDateInput.value);
  });

  loadData().catch((error) => {
    console.error(error);
  });
});
