class TaskManager {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.currentCategory = 'all';
        this.searchQuery = '';
        this.isDarkMode = false;
        this.init();
    }

    init() {
        this.loadTasks();
        this.loadTheme();
        this.setupEventListeners();
        this.renderTasks();
        this.updateStats();
        this.setDefaultDate();
    }

    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('taskDate').value = today;
    }

    loadTasks() {
        const savedTasks = localStorage.getItem('studentTasks');
        if (savedTasks) {
            this.tasks = JSON.parse(savedTasks);
        }
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('darkMode');
        if (savedTheme === 'true') {
            this.isDarkMode = true;
            this.applyTheme();
        }
    }

    saveTasks() {
        localStorage.setItem('studentTasks', JSON.stringify(this.tasks));
    }

    saveTheme() {
        localStorage.setItem('darkMode', this.isDarkMode.toString());
    }

    toggleTheme() {
        this.isDarkMode = !this.isDarkMode;
        this.applyTheme();
        this.saveTheme();
    }

    applyTheme() {
        const body = document.body;
        const themeBtn = document.getElementById('themeToggle');
        if (this.isDarkMode) {
            body.classList.add('dark-mode');
            themeBtn.textContent = '☀️';
        } else {
            body.classList.remove('dark-mode');
            themeBtn.textContent = '🌙';
        }
    }

    setupEventListeners() {
        document.getElementById('taskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        document.getElementById('editForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateTask();
        });

        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeModal();
        });

        document.getElementById('cancelEdit').addEventListener('click', () => {
            this.closeModal();
        });

        document.getElementById('editModal').addEventListener('click', (e) => {
            if (e.target.id === 'editModal') {
                this.closeModal();
            }
        });

        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        document.querySelectorAll('.category-filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setCategory(e.target.dataset.category);
            });
        });

        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.searchQuery = e.target.value.toLowerCase();
            this.renderTasks();
        });

        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });
    }

    setFilter(filter) {
        this.currentFilter = filter;
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        this.renderTasks();
    }

    setCategory(category) {
        this.currentCategory = category;
        document.querySelectorAll('.category-filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-category="${category}"]`).classList.add('active');
        this.renderTasks();
    }

    addTask() {
        const title = document.getElementById('taskTitle').value.trim();
        const desc = document.getElementById('taskDesc').value.trim();
        const date = document.getElementById('taskDate').value;
        const category = document.getElementById('taskCategory').value;
        const subject = document.getElementById('taskSubject').value;

        const task = {
            id: Date.now(),
            title,
            desc,
            date,
            category,
            subject,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(task);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.resetForm();
    }

    resetForm() {
        document.getElementById('taskForm').reset();
        this.setDefaultDate();
    }

    deleteTask(id) {
        if (confirm('确定要删除这个作业吗？')) {
            this.tasks = this.tasks.filter(task => task.id !== id);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
        }
    }

    toggleComplete(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
        }
    }

    openEditModal(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            document.getElementById('editTaskId').value = task.id;
            document.getElementById('editTaskTitle').value = task.title;
            document.getElementById('editTaskDesc').value = task.desc;
            document.getElementById('editTaskDate').value = task.date;
            document.getElementById('editTaskCategory').value = task.category;
            document.getElementById('editTaskSubject').value = task.subject;
            document.getElementById('editModal').classList.add('active');
        }
    }

    closeModal() {
        document.getElementById('editModal').classList.remove('active');
    }

    updateTask() {
        const id = parseInt(document.getElementById('editTaskId').value);
        const task = this.tasks.find(task => task.id === id);
        
        if (task) {
            task.title = document.getElementById('editTaskTitle').value.trim();
            task.desc = document.getElementById('editTaskDesc').value.trim();
            task.date = document.getElementById('editTaskDate').value;
            task.category = document.getElementById('editTaskCategory').value;
            task.subject = document.getElementById('editTaskSubject').value;
            
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.closeModal();
        }
    }

    isOverdue(date) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const taskDate = new Date(date);
        return taskDate < today;
    }

    isToday(date) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const taskDate = new Date(date);
        taskDate.setHours(0, 0, 0, 0);
        return today.getTime() === taskDate.getTime();
    }

    formatDate(dateStr) {
        const date = new Date(dateStr);
        const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
        return date.toLocaleDateString('zh-CN', options);
    }

    filterTasks() {
        return this.tasks.filter(task => {
            if (this.currentFilter === 'pending' && task.completed) return false;
            if (this.currentFilter === 'completed' && !task.completed) return false;
            if (this.currentFilter === 'overdue' && (task.completed || !this.isOverdue(task.date))) return false;

            if (this.currentCategory !== 'all' && task.category !== this.currentCategory) return false;

            if (this.searchQuery) {
                const titleMatch = task.title.toLowerCase().includes(this.searchQuery);
                const descMatch = task.desc.toLowerCase().includes(this.searchQuery);
                if (!titleMatch && !descMatch) return false;
            }

            return true;
        });
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
        const todayPending = this.tasks.filter(task => !task.completed && this.isToday(task.date)).length;

        document.getElementById('totalCount').textContent = total;
        document.getElementById('completedCount').textContent = completed;
        document.getElementById('completionRate').textContent = `${completionRate}%`;
        document.getElementById('todayCount').textContent = todayPending;
    }

    renderTasks() {
        const taskList = document.getElementById('taskList');
        const emptyState = document.getElementById('emptyState');
        const filteredTasks = this.filterTasks();

        if (filteredTasks.length === 0) {
            taskList.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        taskList.innerHTML = filteredTasks.map(task => {
            const overdue = !task.completed && this.isOverdue(task.date);
            const cardClass = [
                'task-card',
                task.completed ? 'completed' : '',
                overdue ? 'overdue' : ''
            ].filter(Boolean).join(' ');

            return `
                <div class="${cardClass}" data-id="${task.id}">
                    <div class="task-header">
                        <div>
                            <span class="task-title">${this.escapeHtml(task.title)}</span>
                            <span class="task-subject">${this.escapeHtml(task.subject)}</span>
                            <span class="task-category">${this.escapeHtml(task.category)}</span>
                        </div>
                    </div>
                    ${task.desc ? `<p class="task-desc">${this.escapeHtml(task.desc)}</p>` : ''}
                    <div class="task-meta">
                        <span class="task-date ${overdue ? 'overdue' : ''}">
                            📅 ${this.formatDate(task.date)}
                            ${overdue ? ' (已过期!)' : ''}
                        </span>
                        <div class="task-actions">
                            <button class="action-btn complete" onclick="taskManager.toggleComplete(${task.id})">
                                ${task.completed ? '🔄 取消' : '✅ 完成'}
                            </button>
                            <button class="action-btn edit" onclick="taskManager.openEditModal(${task.id})">
                                ✏️ 编辑
                            </button>
                            <button class="action-btn delete" onclick="taskManager.deleteTask(${task.id})">
                                🗑️ 删除
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

const taskManager = new TaskManager();
