/* ===================================
   To-Do / Task Manager
   =================================== */

const TodoManager = {
    tasks: [],
    currentEditId: null,

    // Initialize
    init() {
        this.loadTasks();
        this.setupEventListeners();
        this.render();
    },

    // Load tasks from storage
    loadTasks() {
        this.tasks = Storage.getTasks();
    },

    // Save tasks to storage
    saveTasks() {
        Storage.saveTasks(this.tasks);
    },

    // Setup event listeners
    setupEventListeners() {
        const addTaskBtn = document.getElementById('add-task-btn');
        const taskForm = document.getElementById('task-form');

        addTaskBtn.addEventListener('click', () => {
            this.currentEditId = null;
            document.getElementById('task-modal-title').textContent = 'Add Task';
            UI.openModal('task-modal');
        });

        taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveTask();
        });
    },

    // Save task
    saveTask() {
        const title = document.getElementById('task-title').value;
        const description = document.getElementById('task-description').value;
        const category = document.getElementById('task-category').value;
        const priority = document.getElementById('task-priority').value;
        const deadline = document.getElementById('task-deadline').value;

        if (this.currentEditId) {
            // Edit existing task
            const task = this.tasks.find(t => t.id === this.currentEditId);
            if (task) {
                task.title = title;
                task.description = description;
                task.category = category;
                task.priority = priority;
                task.deadline = deadline;
                task.updatedAt = new Date().toISOString();
            }
        } else {
            // Create new task
            const newTask = {
                id: Utils.generateId(),
                title,
                description,
                category,
                priority,
                deadline,
                status: 'todo',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                completedAt: null
            };
            this.tasks.push(newTask);
        }

        this.saveTasks();
        this.render();
        UI.closeModal('task-modal');
        Utils.showNotification('Task saved successfully!', 'success');
    },

    // Delete task
    deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.saveTasks();
            this.render();
            Utils.showNotification('Task deleted', 'info');
        }
    },

    // Edit task
    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            this.currentEditId = id;
            document.getElementById('task-modal-title').textContent = 'Edit Task';
            document.getElementById('task-title').value = task.title;
            document.getElementById('task-description').value = task.description || '';
            document.getElementById('task-category').value = task.category;
            document.getElementById('task-priority').value = task.priority;
            document.getElementById('task-deadline').value = task.deadline || '';
            UI.openModal('task-modal');
        }
    },

    // Move task to different status
    moveTask(id, newStatus) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.status = newStatus;
            task.updatedAt = new Date().toISOString();
            if (newStatus === 'done') {
                task.completedAt = new Date().toISOString();
            } else {
                task.completedAt = null;
            }
            this.saveTasks();
            this.render();
        }
    },

    // Render all tasks
    render() {
        const statuses = ['todo', 'doing', 'done'];

        statuses.forEach(status => {
            const container = document.getElementById(`${status}-tasks`);
            const countEl = document.getElementById(`${status}-count`);

            if (!container) return;

            const statusTasks = this.tasks.filter(t => t.status === status);

            // Update count
            if (countEl) {
                countEl.textContent = statusTasks.length;
            }

            // Clear container
            container.innerHTML = '';

            // Render tasks
            statusTasks.forEach(task => {
                const taskCard = this.createTaskCard(task);
                container.appendChild(taskCard);
            });

            // Setup drag and drop
            this.setupDragAndDrop(container);
        });

        // Update dashboard
        if (window.Dashboard) {
            Dashboard.update();
        }
    },

    // Create task card element
    createTaskCard(task) {
        const card = document.createElement('div');
        card.className = 'task-card';
        card.draggable = true;
        card.dataset.taskId = task.id;

        const deadlineText = task.deadline ?
            `<div class="task-deadline ${Utils.isPast(task.deadline) ? 'overdue' : ''}">
                📅 ${new Date(task.deadline).toLocaleDateString()}
            </div>` : '';

        card.innerHTML = `
            <div class="task-card-header">
                <div class="task-card-title">${task.title}</div>
                <div class="task-card-actions">
                    <button class="task-action-btn" onclick="TodoManager.editTask('${task.id}')">✏️</button>
                    <button class="task-action-btn" onclick="TodoManager.deleteTask('${task.id}')">🗑️</button>
                </div>
            </div>
            ${task.description ? `<div class="task-card-description">${task.description}</div>` : ''}
            <div class="task-card-footer">
                <div>
                    <span class="task-category-badge ${task.category}">${task.category}</span>
                    <span class="task-priority ${task.priority}">${task.priority}</span>
                </div>
                ${deadlineText}
            </div>
        `;

        // Drag events
        card.addEventListener('dragstart', (e) => {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/html', card.innerHTML);
            e.dataTransfer.setData('taskId', task.id);
            card.classList.add('dragging');
        });

        card.addEventListener('dragend', () => {
            card.classList.remove('dragging');
        });

        return card;
    },

    // Setup drag and drop
    setupDragAndDrop(container) {
        container.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            container.classList.add('drag-over');
        });

        container.addEventListener('dragleave', () => {
            container.classList.remove('drag-over');
        });

        container.addEventListener('drop', (e) => {
            e.preventDefault();
            container.classList.remove('drag-over');

            const taskId = e.dataTransfer.getData('taskId');
            const newStatus = container.dataset.status;

            if (taskId && newStatus) {
                this.moveTask(taskId, newStatus);
            }
        });
    },

    // Get today's tasks
    getTodayTasks() {
        const today = Utils.getDateString();
        return this.tasks.filter(task => {
            if (!task.deadline) return false;
            return Utils.getDateString(new Date(task.deadline)) === today;
        });
    },

    // Get completed tasks count for today
    getTodayCompletedCount() {
        const today = Utils.getDateString();
        return this.tasks.filter(task => {
            if (!task.completedAt) return false;
            return Utils.getDateString(new Date(task.completedAt)) === today;
        }).length;
    }
};
