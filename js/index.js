// Instancia de TaskManager
const taskManager = new TaskManager();

// Selectores del DOM
const taskForm = document.querySelector('#task-form');
const taskTitleInput = document.querySelector('#task-title');
const taskDescInput = document.querySelector('#task-desc');
const taskDateInput = document.querySelector('#task-date');
const formAlert = document.querySelector('#form-alert');
const tasksList = document.querySelector('#tasks-container');
const filterLinks = document.querySelectorAll('.nav-pills-lila .nav-link');
const submitButton = taskForm.querySelector('button[type="submit"]');

let currentFilter = 'Todas';

// Mostrar mensajes al usuario reutilizando la alerta del formulario
function showAlert(message, type = 'danger') {
    formAlert.classList.remove('d-none', 'alert-danger', 'alert-success');
    formAlert.classList.add(`alert-${type}`);
    formAlert.innerHTML = message;
}

function hideAlert() {
    formAlert.classList.add('d-none');
    formAlert.innerHTML = '';
}

// Cargar tareas desde PostgreSQL (GET /api/tasks) al iniciar
async function initApp() {
    tasksList.innerHTML = '<p class="text-muted small mb-0">Cargando tareas... (si el servidor estaba en reposo, puede tardar unos segundos)</p>';
    try {
        await taskManager.load();
        taskManager.render(currentFilter);
    } catch (error) {
        tasksList.innerHTML = `<div class="alert alert-danger small py-2 px-3 mb-0">${error.message}</div>`;
    }
}

initApp();

// Obtener la fecha local de hoy en formato YYYY-MM-DD
function getTodayDateString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Bloquear fechas anteriores a hoy en el calendario
if (taskDateInput) {
    taskDateInput.min = getTodayDateString();
}

// Funcion obligatoria para validar campos del formulario
function validFormFieldInput(data) {
    const errors = [];

    if (!data.title || data.title.trim() === '') {
        errors.push('El título de la tarea no puede estar vacío.');
    }

    if (!data.description || data.description.trim() === '') {
        errors.push('La descripción no puede estar vacía.');
    }

    const parsedDate = Date.parse(data.date);
    if (!data.date || data.date.trim() === '' || isNaN(parsedDate)) {
        errors.push('Debes seleccionar una fecha de entrega válida.');
    } else if (data.date < getTodayDateString()) {
        errors.push('La fecha de entrega no puede ser anterior a la fecha actual.');
    }

    if (!data.priority || data.priority.trim() === '') {
        errors.push('Debes seleccionar una prioridad (Alta, Media o Baja).');
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

// Envio del formulario
taskForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const name = taskTitleInput.value.trim();
    const description = taskDescInput.value.trim();
    const dueDate = taskDateInput.value;
    const selectedPriority = document.querySelector('input[name="priority"]:checked');
    const priority = selectedPriority ? selectedPriority.value : '';

    const formData = {
        title: name,
        description: description,
        date: dueDate,
        priority: priority
    };

    const validationResult = validFormFieldInput(formData);

    if (!validationResult.isValid) {
        formAlert.classList.remove('d-none', 'alert-success');
        formAlert.classList.add('alert-danger');
        formAlert.innerHTML = `
            <strong>Por favor revisa los siguientes campos:</strong>
            <ul class="mb-0 mt-1 ps-3">
                ${validationResult.errors.map(err => `<li>${err}</li>`).join('')}
            </ul>
        `;
    } else {
        hideAlert();
        submitButton.disabled = true;

        try {
            // POST /api/tasks
            await taskManager.addTask(name, description, dueDate, priority);
            taskManager.render(currentFilter);
            taskForm.reset();
            showAlert('Tarea guardada correctamente.', 'success');
            setTimeout(hideAlert, 2500);
        } catch (error) {
            showAlert(error.message);
        } finally {
            submitButton.disabled = false;
        }
    }
});

// EventListener en el contenedor de la lista de tareas (completar, alternar y eliminar)
tasksList.addEventListener('click', async function (event) {
    const target = event.target;
    const isAction = target.classList.contains('done-button')
        || target.classList.contains('done-checkbox')
        || target.classList.contains('delete-button');
    if (!isAction || target.disabled) return;

    const parentTask = target.closest('[data-task-id]');
    if (!parentTask) return;
    const taskId = Number(parentTask.dataset.taskId);

    target.disabled = true;
    try {
        // Boton Completar -> PUT con estado DONE
        if (target.classList.contains('done-button')) {
            await taskManager.updateTaskStatus(taskId, 'DONE');
            taskManager.render(currentFilter);
        }

        // Checkbox -> PUT alternando DONE / PORHACER
        if (target.classList.contains('done-checkbox')) {
            const task = taskManager.getTaskById(taskId);
            const newStatus = task.status === 'DONE' ? 'PORHACER' : 'DONE';
            await taskManager.updateTaskStatus(taskId, newStatus);
            taskManager.render(currentFilter);
        }

        // Boton Eliminar -> DELETE
        if (target.classList.contains('delete-button')) {
            await taskManager.deleteTask(taskId);
            taskManager.render(currentFilter);
        }
    } catch (error) {
        showAlert(error.message);
        taskManager.render(currentFilter); // restaurar el estado visual (p. ej. el checkbox)
    }
});

// Filtro del menu lateral
filterLinks.forEach(function (link) {
    link.addEventListener('click', function (event) {
        event.preventDefault();

        filterLinks.forEach(function (item) {
            item.classList.remove('active');
            const badge = item.querySelector('.badge');
            if (badge) {
                badge.classList.remove('bg-white', 'text-lila');
                badge.classList.add('badge-count');
            }
        });

        link.classList.add('active');
        const activeBadge = link.querySelector('.badge');
        if (activeBadge) {
            activeBadge.classList.remove('badge-count');
            activeBadge.classList.add('bg-white', 'text-lila');
        }

        currentFilter = link.textContent.trim();
        taskManager.render(currentFilter);
    });
});
