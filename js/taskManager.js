// Escapar texto plano para evitar inyeccion HTML en las tarjetas
const escapeHtml = (text = '') => String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Funcion para crear el HTML de cada tarjeta (recibe id como primer parametro - Tarea 7)
const createTaskHtml = (id, name, description, dueDate, status, priority = 'Media') => {
    const isCompleted = status === 'DONE' || status === 'COMPLETADA';

    let priorityClass = 'prioridad-media';
    if (priority === 'Alta') priorityClass = 'prioridad-alta';
    if (priority === 'Baja') priorityClass = 'prioridad-baja';

    const statusBadgeClass = isCompleted ? 'estado-completada' : 'estado-pendiente';
    const statusText = isCompleted ? 'DONE' : status;
    const doneBtnVisibility = isCompleted ? 'd-none' : '';
    const safeName = escapeHtml(name);
    const safeDescription = escapeHtml(description);

    return `
        <article class="card card-custom task-card ${isCompleted ? 'task-completed' : ''}" data-task-id="${id}">
            <div class="card-body p-3">
                <div class="d-flex flex-column flex-sm-row justify-content-between align-items-start gap-3">
                    <div class="d-flex gap-3 align-items-start">
                        <input class="form-check-input mt-1 done-checkbox" type="checkbox" ${isCompleted ? 'checked' : ''} aria-label="Marcar tarea">
                        <div>
                            <div class="d-flex align-items-center gap-2 mb-1">
                                <h3 class="card-title mb-0 ${isCompleted ? 'text-decoration-line-through' : ''}">
                                    ${safeName}
                                </h3>
                                <span class="badge ${priorityClass}">${priority}</span>
                                <span class="badge ${statusBadgeClass} status-badge">${statusText}</span>
                            </div>
                            <p class="card-text mb-2">
                                ${safeDescription}
                            </p>
                            <span class="task-date">Entrega: ${dueDate}</span>
                        </div>
                    </div>
                    <div class="d-flex align-items-center gap-2 ms-sm-auto">
                        <button type="button" class="done-button btn btn-sm btn-toggle-status btn-status-pending ${doneBtnVisibility}">
                            Completar
                        </button>
                        <button type="button" class="delete-button btn btn-sm btn-delete-task">
                            Eliminar
                        </button>
                    </div>
                </div>
            </div>
        </article>
    `;
};

// URL base de la API REST (local en Live Server, Render en produccion)
const IS_LOCAL = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
const API_URL = IS_LOCAL
    ? 'http://localhost:8080/api/tasks'
    : 'https://backendplanificador.onrender.com/api/tasks';

// Funcion auxiliar: ejecuta fetch y lanza un error legible si la respuesta falla
async function apiRequest(url, options = {}) {
    let response;
    try {
        response = await fetch(url, {
            headers: { 'Content-Type': 'application/json' },
            ...options
        });
    } catch (networkError) {
        const msg = IS_LOCAL
            ? 'No se pudo conectar con el servidor. Verifica que Spring Boot esté corriendo en el puerto 8080.'
            : 'No se pudo conectar con el servidor. Si estaba en reposo, espera unos segundos y recarga la página.';
        throw new Error(msg);
    }

    if (!response.ok) {
        let message = `Error ${response.status} al comunicarse con el servidor.`;
        try {
            const body = await response.json();
            // Errores de validacion devueltos por el backend: { campo: mensaje }
            if (body && typeof body === 'object') {
                message = Object.values(body).join(' ');
            }
        } catch (e) { /* respuesta sin JSON */ }
        throw new Error(message);
    }

    // 204 No Content (DELETE) no trae cuerpo
    return response.status === 204 ? null : response.json();
}

// Clase TaskManager
class TaskManager {
    constructor() {
        this.tasks = [];
    }

    // Cargar tareas desde la base de datos (GET)
    async load() {
        this.tasks = await apiRequest(API_URL);
    }

    // Agregar tarea (POST)
    async addTask(name, description, dueDate, priority = 'Media', status = 'PORHACER') {
        const newTask = { name, description, dueDate, priority, status };
        const savedTask = await apiRequest(API_URL, {
            method: 'POST',
            body: JSON.stringify(newTask)
        });
        this.tasks.push(savedTask);
        return savedTask;
    }

    // Actualizar estado de una tarea (PUT)
    async updateTaskStatus(taskId, newStatus) {
        const task = this.getTaskById(taskId);
        if (!task) return;

        const updatedTask = await apiRequest(`${API_URL}/${taskId}`, {
            method: 'PUT',
            body: JSON.stringify({ ...task, status: newStatus })
        });
        Object.assign(task, updatedTask);
        return updatedTask;
    }

    // Buscar tarea por id (Tarea 7)
    getTaskById(taskId) {
        let foundTask;

        for (let i = 0; i < this.tasks.length; i++) {
            const task = this.tasks[i];
            if (task.id === taskId) {
                foundTask = task;
            }
        }

        return foundTask;
    }

    // Eliminar tarea por id (DELETE)
    async deleteTask(taskId) {
        await apiRequest(`${API_URL}/${taskId}`, { method: 'DELETE' });

        const newTasks = [];

        for (let i = 0; i < this.tasks.length; i++) {
            const task = this.tasks[i];
            if (task.id !== taskId) {
                newTasks.push(task);
            }
        }

        this.tasks = newTasks;
    }

    // Renderizar lista de tareas pasando task.id a createTaskHtml
    render(activeFilter = 'Todas') {
        const tasksHtmlList = [];

        for (let i = 0; i < this.tasks.length; i++) {
            const task = this.tasks[i];
            const isTaskDone = task.status === 'DONE' || task.status === 'COMPLETADA';

            if (activeFilter.includes('Pendientes') && isTaskDone) {
                continue;
            }
            if (activeFilter.includes('Completadas') && !isTaskDone) {
                continue;
            }

            let formattedDate = task.dueDate;
            if (task.dueDate && task.dueDate.includes('-')) {
                const parts = task.dueDate.split('-');
                formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
            }

            const taskHtml = createTaskHtml(
                task.id,
                task.name,
                task.description || '',
                formattedDate,
                task.status,
                task.priority || 'Media'
            );

            tasksHtmlList.push(taskHtml);
        }

        const tasksHtml = tasksHtmlList.join('\n');
        const tasksList = document.querySelector('#tasks-container');
        if (tasksList) {
            tasksList.innerHTML = tasksHtml;
        }

        // Actualizar contadores
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.status === 'DONE' || t.status === 'COMPLETADA').length;
        const pending = total - completed;

        const countAllBadge = document.querySelector('#count-all');
        const countPendingBadge = document.querySelector('#count-pending');
        const countCompletedBadge = document.querySelector('#count-completed');
        const totalTasksBadge = document.querySelector('#total-tasks-badge');

        if (countAllBadge) countAllBadge.textContent = total;
        if (countPendingBadge) countPendingBadge.textContent = pending;
        if (countCompletedBadge) countCompletedBadge.textContent = completed;
        if (totalTasksBadge) {
            totalTasksBadge.textContent = `${total} ${total === 1 ? 'tarea registrada' : 'tareas registradas'}`;
        }

        // Mensaje cuando no hay tareas para mostrar
        if (tasksList && tasksHtmlList.length === 0) {
            tasksList.innerHTML = '<p class="text-muted small mb-0">No hay tareas para mostrar.</p>';
        }
    }
}
