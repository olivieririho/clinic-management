document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('appointmentForm');
  const tableBody = document.getElementById('appointmentTableBody');
  const errorBox = document.getElementById('appointmentError');
  const cancelButton = document.getElementById('cancelAppointment');
  const title = document.getElementById('appointmentFormTitle');
  const patientSelect = document.getElementById('appointmentPatient');
  const doctorSelect = document.getElementById('appointmentDoctor');

  const resetForm = () => {
    form.reset();
    document.getElementById('appointmentId').value = '';
    title.textContent = 'Book Appointment';
    errorBox.textContent = '';
  };

  const loadDropdowns = async () => {
    const [patients, doctors] = await Promise.all([
      authFetch(`${apiBase}/patients`),
      authFetch(`${apiBase}/doctors`),
    ]);

    patientSelect.innerHTML = patients.map((item) => `<option value="${item.patient_id}">${item.name}</option>`).join('');
    doctorSelect.innerHTML = doctors.map((item) => `<option value="${item.doctor_id}">${item.name} (${item.specialization})</option>`).join('');
  };

  const loadAppointments = async () => {
    const appointments = await authFetch(`${apiBase}/appointments`);
    tableBody.innerHTML = appointments
      .map(
        (appointment) => `
        <tr>
          <td>${appointment.patient_name}</td>
          <td>${appointment.doctor_name}</td>
          <td>${appointment.specialization}</td>
          <td>${new Date(appointment.appointment_date).toLocaleString()}</td>
          <td class="actions">
            <button class="secondary-button" data-action="edit" data-id="${appointment.appointment_id}" data-patient="${appointment.patient_id}" data-doctor="${appointment.doctor_id}" data-date="${appointment.appointment_date}">Edit</button>
            <button class="danger-button" data-action="delete" data-id="${appointment.appointment_id}">Delete</button>
          </td>
        </tr>`
      )
      .join('');
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.textContent = '';

    const appointmentId = document.getElementById('appointmentId').value;
    const patientId = patientSelect.value;
    const doctorId = doctorSelect.value;
    const appointmentDate = document.getElementById('appointmentDate').value;

    if (!patientId || !doctorId || !appointmentDate) {
      errorBox.textContent = 'Select patient, doctor and appointment time.';
      return;
    }

    try {
      const method = appointmentId ? 'PUT' : 'POST';
      const url = appointmentId ? `${apiBase}/appointments/${appointmentId}` : `${apiBase}/appointments`;
      await authFetch(url, {
        method,
        body: JSON.stringify({ patient_id: patientId, doctor_id: doctorId, appointment_date: appointmentDate }),
      });
      resetForm();
      await loadAppointments();
    } catch (error) {
      errorBox.textContent = error.message;
    }
  });

  tableBody.addEventListener('click', async (event) => {
    const button = event.target.closest('button');
    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === 'edit') {
      document.getElementById('appointmentId').value = id;
      patientSelect.value = button.dataset.patient;
      doctorSelect.value = button.dataset.doctor;
      const datetime = new Date(button.dataset.date);
      const localIso = new Date(datetime.getTime() - datetime.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      document.getElementById('appointmentDate').value = localIso;
      title.textContent = 'Edit Appointment';
      return;
    }

    if (action === 'delete' && confirm('Delete this appointment?')) {
      try {
        await authFetch(`${apiBase}/appointments/${id}`, { method: 'DELETE' });
        await loadAppointments();
      } catch (error) {
        errorBox.textContent = error.message;
      }
    }
  });

  cancelButton.addEventListener('click', resetForm);
  loadDropdowns().then(loadAppointments).catch(console.error);
});
