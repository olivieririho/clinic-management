document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('doctorForm');
  const tableBody = document.getElementById('doctorTableBody');
  const errorBox = document.getElementById('doctorError');
  const cancelButton = document.getElementById('cancelDoctor');
  const title = document.getElementById('doctorFormTitle');

  const resetForm = () => {
    form.reset();
    document.getElementById('doctorId').value = '';
    title.textContent = 'Add Doctor';
    errorBox.textContent = '';
  };

  const loadDoctors = async () => {
    const doctors = await authFetch(`${apiBase}/doctors`);
    tableBody.innerHTML = doctors
      .map(
        (doctor) => `
        <tr>
          <td>${doctor.name}</td>
          <td>${doctor.specialization}</td>
          <td class="actions">
            <button class="secondary-button" data-action="edit" data-id="${doctor.doctor_id}" data-name="${doctor.name}" data-specialization="${doctor.specialization}">Edit</button>
            <button class="danger-button" data-action="delete" data-id="${doctor.doctor_id}">Delete</button>
          </td>
        </tr>`
      )
      .join('');
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.textContent = '';

    const doctorId = document.getElementById('doctorId').value;
    const name = document.getElementById('doctorName').value.trim();
    const specialization = document.getElementById('doctorSpecialization').value.trim();

    if (!name || !specialization) {
      errorBox.textContent = 'Name and specialization are required.';
      return;
    }

    try {
      const method = doctorId ? 'PUT' : 'POST';
      const url = doctorId ? `${apiBase}/doctors/${doctorId}` : `${apiBase}/doctors`;
      await authFetch(url, {
        method,
        body: JSON.stringify({ name, specialization }),
      });
      resetForm();
      await loadDoctors();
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
      document.getElementById('doctorId').value = id;
      document.getElementById('doctorName').value = button.dataset.name;
      document.getElementById('doctorSpecialization').value = button.dataset.specialization;
      title.textContent = 'Edit Doctor';
      return;
    }

    if (action === 'delete' && confirm('Delete this doctor?')) {
      try {
        await authFetch(`${apiBase}/doctors/${id}`, { method: 'DELETE' });
        await loadDoctors();
      } catch (error) {
        errorBox.textContent = error.message;
      }
    }
  });

  cancelButton.addEventListener('click', resetForm);
  loadDoctors().catch(console.error);
});
