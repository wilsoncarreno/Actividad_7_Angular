const API_URL = "https://todoapitest.juansegaliz.com/Todos";

let tasks = [];
let editingTaskId = null;

// ==================== API ====================

// Cargar todas las tareas
async function loadTasksFromAPI() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Error HTTP: " + response.status);

        const result = await response.json();
        console.log("Respuesta de API:", result);

        if (result.code === 200 && Array.isArray(result.data)) {
            return result.data;
        } else {
            return [];
        }
    } catch (error) {
        console.error("Error cargando tareas de API:", error);
        return [];
    }
}

// Guardar nueva tarea
async function saveTaskToAPI(task) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(task)
    });
    return await response.json();
}

// Actualizar tarea
async function updateTaskInAPI(taskId, task) {
    const response = await fetch(`${API_URL}/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(task)
    });
    return await response.json();
}

// Eliminar tarea
async function deleteTaskFromAPI(taskId) {
    const response = await fetch(`${API_URL}/${taskId}`, { method: 'DELETE' });
    return response.ok;
}

// ==================== UI ====================

function renderTasks(tasksToRender = tasks) {
    const tbody = document.getElementById("cuerpoTareas");
    tbody.innerHTML = "";

    if (!tasksToRender || tasksToRender.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" class="text-center py-4 text-gray-500">No se encontraron tareas</td>
          </tr>
        `;
        return;
    }

    tasksToRender.forEach(task => {
        const row = document.createElement("tr");
        row.className = task.isCompleted ? "bg-green-50" : "hover:bg-gray-50";

        row.innerHTML = `
            <td class="px-4 py-3 border-b">${task.id}</td>
            <td class="px-4 py-3 border-b">${escapeHtml(task.title)}</td>
            <td class="px-4 py-3 border-b">${escapeHtml(task.description || "-")}</td>
            <td class="px-4 py-3 border-b">Prioridad ${task.priority || task.prioridad}</td>
            <td class="px-4 py-3 border-b">${task.dueAt ? new Date(task.dueAt).toLocaleDateString() : "-"}</td>
            <td class="px-4 py-3 border-b">
                <span class="px-2 py-1 rounded-full text-xs ${task.isCompleted ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}">
                    ${task.isCompleted ? "Completada" : "Pendiente"}
                </span>
            </td>
            <td class="px-4 py-3 border-b flex gap-2">
                <button class="complete-btn bg-green-100 hover:bg-green-200 text-green-800 px-2 py-1 rounded" title="Completar">
                    <i class="fa-solid fa-check"></i>
                </button>
                <button class="edit-btn bg-blue-100 hover:bg-blue-200 text-blue-800 px-2 py-1 rounded" title="Editar">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button class="delete-btn bg-red-100 hover:bg-red-200 text-red-800 px-2 py-1 rounded" title="Eliminar">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;

        tbody.appendChild(row);

        // Eventos de acción
        row.querySelector(".complete-btn").addEventListener("click", () => marcarCompletada(task.id));
        row.querySelector(".edit-btn").addEventListener("click", () => editTask(task.id));
        row.querySelector(".delete-btn").addEventListener("click", () => eliminarTarea(task.id));
    });
}   

// ==================== ACCIONES ====================

// Marcar tarea como completada
async function marcarCompletada(id) {
    try {
        const tarea = tasks.find(t => t.id === id);
        if (!tarea) return;

        const datos = {
            title: tarea.title,
            description: tarea.description,
            priority: tarea.priority || tarea.prioridad,
            dueAt: tarea.dueAt,
            isCompleted: true
        };

        const result = await updateTaskInAPI(id, datos);

        if (result.code === 0 || (result.messages && result.messages[0] === "Todo updated")) {
            tarea.isCompleted = true;
            renderTasks(tasks);
            alert("✅ Tarea completada con éxito");
        } else {
            alert("❌ Error al completar la tarea");
        }
    } catch (error) {
        alert("❌ Error de conexión al completar la tarea");
    }
}

// Editar tarea
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        editingTaskId = id;
        document.getElementById("titulo").value = task.title || "";
        document.getElementById("descripcion").value = task.description || "";
        document.getElementById("prioridad").value = task.priority || task.prioridad || "3";
        document.getElementById("dueAt").value = task.dueAt || "";
        document.getElementById("isCompleted").checked = task.isCompleted || false;
        document.getElementById("modalTitulo").textContent = "Editar Tarea";
        document.getElementById("modalTarea").classList.remove("hidden");
    }
}

// Eliminar tarea
async function eliminarTarea(id) {
    if (!confirm("¿Estás seguro de que quieres eliminar esta tarea?")) return;
    try {
        const ok = await deleteTaskFromAPI(id);
        if (ok) {
            tasks = tasks.filter(t => t.id !== id);
            renderTasks();
            alert("🗑️ Tarea eliminada correctamente");
        }
    } catch (error) {
        console.error("Error eliminando tarea:", error);
        alert("❌ Error eliminando tarea");
    }
}

// ==================== UTILIDADES ====================

function escapeHtml(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}

// ==================== INICIALIZAR ====================

document.addEventListener("DOMContentLoaded", async () => {
    tasks = await loadTasksFromAPI();
    renderTasks(tasks);

    // Abrir modal
    document.getElementById("btnNuevaTarea").addEventListener("click", () => {
        editingTaskId = null;
        document.getElementById("formTarea").reset();
        document.getElementById("modalTitulo").textContent = "Nueva Tarea";
        document.getElementById("modalTarea").classList.remove("hidden");
    });

    // Guardar tarea
    document.getElementById("formTarea").addEventListener("submit", async (e) => {
        e.preventDefault();
        const datos = {
            title: document.getElementById("titulo").value.trim(),
            description: document.getElementById("descripcion").value.trim() || null,
            priority: parseInt(document.getElementById("prioridad").value),
            dueAt: document.getElementById("dueAt").value || null,
            isCompleted: document.getElementById("isCompleted").checked
        };

        if (datos.dueAt) datos.dueAt = new Date(datos.dueAt).toISOString();

        if (editingTaskId) {
            await updateTaskInAPI(editingTaskId, datos);
        } else {
            await saveTaskToAPI(datos);
        }

        document.getElementById("modalTarea").classList.add("hidden");
        tasks = await loadTasksFromAPI();
        renderTasks(tasks);
    });

    // Botón cancelar modal
    document.getElementById("btnCancelar").addEventListener("click", () => {
        document.getElementById("modalTarea").classList.add("hidden");
    });

    document.getElementById("btnCerrarModal").addEventListener("click", () => {
        document.getElementById("modalTarea").classList.add("hidden");
    });

    // ==================== BUSCAR Y LIMPIAR ====================
    const searchInput = document.getElementById("buscarTarea");
    const clearBtn = document.getElementById("btnLimpiar");

    // Buscar por título o descripción
    searchInput.addEventListener("input", () => {
        const term = searchInput.value.toLowerCase().trim();

        const filtered = tasks.filter(t => {
            const title = t.title ? t.title.toLowerCase() : "";
            const description = t.description ? t.description.toLowerCase() : "";
            return title.includes(term) || description.includes(term);
        });

        renderTasks(filtered);
    });

    // Botón limpiar búsqueda
    clearBtn.addEventListener("click", async () => {
        searchInput.value = "";        // limpia la caja de texto
        tasks = await loadTasksFromAPI(); // vuelve a traer todas las tareas
        renderTasks(tasks);            // las renderiza de nuevo
    });
});
