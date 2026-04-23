document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('patientForm');
  const tableBody = document.getElementById('patientTableBody');
  const errorBox = document.getElementById('patientError');
  const cancelButton = document.getElementById('cancelPatient');
  const title = document.getElementById('patientFormTitle');

  const resetForm = () => {
    form.reset();
    document.getElementById('patientId').value = '';
    title.textContent = 'Add Patient';
    errorBox.textContent = '';
  };

  const loadPatients = async () => {
    const patients = await authFetch(`${apiBase}/patients`);
    tableBody.innerHTML = patients
      .map(
        (patient) => `
        <tr>
          <td>${patient.name}</td>
          <td>${patient.phone}</td>
          <td class="actions">
            <button class="secondary-button" data-action="edit" data-id="${patient.patient_id}" data-name="${patient.name}" data-phone="${patient.phone}">Edit</button>
            <button class="danger-button" data-action="delete" data-id="${patient.patient_id}">Delete</button>
          </td>
        </tr>`
      )
      .join('');
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.textContent = '';

    const patientId = document.getElementById('patientId').value;
    const name = document.getElementById('patientName').value.trim();
    const phone = document.getElementById('patientPhone').value.trim();

    if (!name || !phone) {
      errorBox.textContent = 'Name and phone are required.';
      return;
    }

    try {
      const method = patientId ? 'PUT' : 'POST';
      const url = patientId ? `${apiBase}/patients/${patientId}` : `${apiBase}/patients`;
      await authFetch(url, {
        method,
        body: JSON.stringify({ name, phone }),
      });
      resetForm();
      await loadPatients();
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
      document.getElementById('patientId').value = id;
      document.getElementById('patientName').value = button.dataset.name;
      document.getElementById('patientPhone').value = button.dataset.phone;
      title.textContent = 'Edit Patient';
      return;
    }

    if (action === 'delete' && confirm('Delete this patient?')) {
      try {
        await authFetch(`${apiBase}/patients/${id}`, { method: 'DELETE' });
        await loadPatients();
      } catch (error) {
        errorBox.textContent = error.message;
      }
    }
  });

  cancelButton.addEventListener('click', resetForm);
  loadPatients().catch(console.error);
});
