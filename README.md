# Planificador de Tareas 💜

Aplicación web del Bootcamp de Generation (Sprint 4: integración con API REST y PostgreSQL).

---

## 📋 Descripción del Proyecto

El **Planificador de Tareas** es una aplicación web con diseño minimalista en tonos lila que permite gestionar actividades diarias de principio a fin:
- **Crear tareas** mediante un formulario validado (`validFormFieldInput(data)`) indicando título, descripción, fecha de entrega y nivel de prioridad (**Alta**, **Media** o **Baja**).
- **Visualizar y filtrar tareas** por estado (**Todas**, **Pendientes** y **Completadas**) con contadores dinámicos en el menú lateral.
- **Actualizar estado a `DONE`** mediante `getTaskById(taskId)` y el botón **Completar** (`done-button`), actualizando la interfaz sin recargar.
- **Eliminar tareas** individualmente mediante `deleteTask(taskId)` y el botón **Eliminar** (`delete-button`).
- **Persistencia en PostgreSQL (Sprint 4)** mediante una API REST en Spring Boot (`/api/tasks`) consumida con Fetch API (GET, POST, PUT y DELETE). El backend está en su propio repositorio: [BackendPlanificador](https://github.com/AngieFuentes2909/BackendPlanificador).

---

## 🔗 Enlaces del Proyecto

- 📌 **Tablero de Trello (Gestión de Sprints 1, 2 y 3):** [Ver Tablero en Trello](https://trello.com/invite/b/6ae256a45e5ec7d73396df92/ATTIabfda39e80d0df4987ba9aa9a47873ff5E96DD84/planificador-de-tareas-by-angie-fuentes)
- 🎨 **Wireframe y Diseño en Figma:** [Ver Diseño en Figma](https://www.figma.com/design/0wb9738ocME9GR0ul2ezDy/Planificador-de-tareas-Angie?node-id=0-1&p=f&t=3EjWR5z2QbAowjXv-0)
- ⚙️ **Repositorio del Backend (Spring Boot + PostgreSQL):** [BackendPlanificador](https://github.com/AngieFuentes2909/BackendPlanificador)
- 🌐 **API REST en producción (Render):** [https://backendplanificador.onrender.com/api/tasks](https://backendplanificador.onrender.com/api/tasks)
- 🚀 **Demostración en vivo (GitHub Pages):** [https://angiefuentes2909.github.io/PlanificadorDeTareasWeb/](https://angiefuentes2909.github.io/PlanificadorDeTareasWeb/)

---

## 🛠️ Tecnologías Utilizadas

- **HTML5** (Estructura semántica y atributos `data-task-id`)
- **CSS3** (Estilos personalizados en paleta lila pastel)
- **Bootstrap 5.3** (Sistema de grillas, tarjetas, insignias, botones, formularios y alertas)
- **JavaScript (ES6, POO, async/await y Fetch API)** (Clase `TaskManager`, métodos `load()`, `addTask()`, `updateTaskStatus()`, `getTaskById()`, `deleteTask()` y `render()`)
- **Backend:** Java 21 + Spring Boot 3 (Spring Web, Spring Data JPA, Validation), PostgreSQL y Docker desplegado en Render ([BackendPlanificador](https://github.com/AngieFuentes2909/BackendPlanificador))
- **Git & GitHub** (Control de versiones y despliegue continuo en GitHub Pages)

---

## 📂 Arquitectura y Estructura de Archivos

```text
Planificador-Tareas/
├── css/
│   └── style.css          # Estilos personalizados, portada y botones de acción
├── img/
│   └── planer2.jpg        # Imagen de portada principal del planificador
├── js/
│   ├── taskManager.js     # createTaskHtml, apiRequest y clase TaskManager (Fetch a /api/tasks)
│   └── index.js           # Validación del formulario y EventListeners para agregar, completar (DONE), filtrar y eliminar
├── index.html             # Estructura principal de la aplicación
└── README.md              # Documentación del proyecto
```

---

## 🔌 Endpoints de la API (`/api/tasks`)

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/tasks` | Lista todas las tareas almacenadas en PostgreSQL |
| `POST` | `/api/tasks` | Crea una nueva tarea validando los campos requeridos |
| `PUT` | `/api/tasks/{id}` | Actualiza los datos o el estado (`PORHACER` / `DONE`) de una tarea |
| `DELETE` | `/api/tasks/{id}` | Elimina una tarea por su `id` |

---

## ▶️ Cómo ejecutar en local

1. Crea la base de datos `tasks_db` en PostgreSQL (`CREATE DATABASE tasks_db;`).
2. Clona y ejecuta [BackendPlanificador](https://github.com/AngieFuentes2909/BackendPlanificador) configurando tus credenciales (`DB_USERNAME` y `DB_PASSWORD`). El servidor corre en `http://localhost:8080/api/tasks`.
3. Abre `index.html` con **Live Server** (`http://127.0.0.1:5500`).
4. Las tareas se cargan, crean, actualizan y eliminan directamente en PostgreSQL.

> **En producción:** la versión publicada en GitHub Pages se conecta automáticamente a la API desplegada en Render (`https://backendplanificador.onrender.com/api/tasks`). En el plan gratuito, la primera petición tras inactividad puede tardar unos segundos mientras despierta el servidor.

---

## 👩‍💻 Autora

Desarrollado por **Angie Fuentes** 💜
