class TaskManager {
    constructor() {
        this.taskForm = document.getElementById('taskForm');
        this.taskList = document.getElementById('taskList');
        this.init();
    }

    init() {
        this.taskForm.addEventListener('submit', this.handleSubmit.bind(this));
        this.loadTasks();
    }

    async handleSubmit(e) {
        e.preventDefault();
        const title = document.getElementById('title').value;
        const description = document.getElementById('description').value;

        try {
            const response = await fetch('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, description })
            });

            if (response.ok) {
                this.taskForm.reset();
                this.loadTasks();
            }
        } catch (error) {
            console.error('Error adding task:', error);
        }
    }

    async loadTasks() {
        try {
            const response = await fetch('/api/tasks');
            const tasks = await response.json();
            this.renderTasks(tasks);
        } catch (error) {
            console.error('Error loading tasks:', error);
        }
    }

    renderTasks(tasks) {
        if (tasks.length === 0) {
            this.taskList.innerHTML = '<div class="empty-state">No tasks yet. Add one above!</div>';
            return;
        }

        this.taskList.innerHTML = tasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''}">
                <div class="task-header">
                    <div class="task-title ${task.completed ? 'completed' : ''}">${task.title}</div>
                    <div class="task-actions">
                        <button class="btn btn-complete" onclick="taskManager.toggleTask(${task.id}, ${!task.completed})">
                            ${task.completed ? 'Undo' : 'Complete'}
                        </button>
                        <button class="btn btn-delete" onclick="taskManager.deleteTask(${task.id})">Delete</button>
                    </div>
                </div>
                ${task.description ? `<div class="task-description">${task.description}</div>` : ''}
            </div>
        `).join('');
    }

    async toggleTask(id, completed) {
        try {
            await fetch(`/api/tasks/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ completed })
            });
            this.loadTasks();
        } catch (error) {
            console.error('Error updating task:', error);
        }
    }

    async deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            try {
                await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
                this.loadTasks();
            } catch (error) {
                console.error('Error deleting task:', error);
            }
        }
    }
}

const taskManager = new TaskManager();