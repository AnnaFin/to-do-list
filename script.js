document.addEventListener('DOMContentLoaded', function() {
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const filterAllBtn = document.getElementById('filterAll');
    const filterCompletedBtn = document.getElementById('filterCompleted');
    const filterUncompletedBtn = document.getElementById('filterUncompleted');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const taskCount = document.getElementById('taskCount');
    const completedCount = document.getElementById('completedCount');

    let tasks = [];
    let currentFilter = 'all';

    loadTasks();

    function updateStats() {
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(task => task.completed).length;
        
        taskCount.textContent = `Всего задач: ${totalTasks}`;
        completedCount.textContent = `Выполнено: ${completedTasks}`;
    }

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        updateStats();
    }

    function loadTasks() {
        const savedTasks = localStorage.getItem('tasks');
        if (savedTasks) {
            tasks = JSON.parse(savedTasks);
            renderTasks();
        }
        updateStats();
    }

    function addTask() {
        const taskText = taskInput.value.trim();
        
        if (taskText === '') {
            alert('Пожалуйста, введите текст задачи');
            return;
        }
        
        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        tasks.push(newTask);
        taskInput.value = '';
        saveTasks();
        renderTasks();

        taskList.lastChild.scrollIntoView({ behavior: 'smooth' });
    }

    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }

    function toggleTaskStatus(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        saveTasks();
        renderTasks();
    }

    function clearCompletedTasks() {
        if (!confirm('Удалить все выполненные задачи?')) return;
        
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
    }

    function clearAllTasks() {
        if (!confirm('Удалить все задачи?')) return;
        
        tasks = [];
        saveTasks();
        renderTasks();
    }

    function filterTasks(filter) {
        currentFilter = filter;

        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        if (filter === 'all') {
            filterAllBtn.classList.add('active');
        } else if (filter === 'completed') {
            filterCompletedBtn.classList.add('active');
        } else if (filter === 'uncompleted') {
            filterUncompletedBtn.classList.add('active');
        }
        
        renderTasks();
    }

    function renderTasks() {
        let filteredTasks = [];
        
        if (currentFilter === 'all') {
            filteredTasks = tasks;
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(task => task.completed);
        } else if (currentFilter === 'uncompleted') {
            filteredTasks = tasks.filter(task => !task.completed);
        }

        taskList.innerHTML = '';

        if (filteredTasks.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            
            let message = '';
            if (tasks.length === 0) {
                message = '<i class="fas fa-clipboard-list"></i><h3>Список задач пуст</h3>';
            } else if (currentFilter === 'completed') {
                message = '<i class="fas fa-check-circle"></i><h3>Нет выполненных задач</h3><p>Отметьте задачи как выполненные</p>';
            } else if (currentFilter === 'uncompleted') {
                message = '<i class="fas fa-tasks"></i><h3>Все задачи выполнены!</h3><p>Отличная работа!</p>';
            }
            
            emptyState.innerHTML = message;
            taskList.appendChild(emptyState);
            return;
        }

        filteredTasks.sort((a, b) => {
            if (a.completed && !b.completed) return 1;
            if (!a.completed && b.completed) return -1;
            return new Date(b.createdAt) - new Date(a.createdAt);
        });

        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            if (task.completed) {
                li.classList.add('completed');
            }
            
            li.innerHTML = `
                <div class="task-content">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    <span class="task-text">${task.text}</span>
                </div>
                <div class="task-actions">
                    <button class="complete-btn">
                        <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                        ${task.completed ? 'Возобновить' : 'Выполнить'}
                    </button>
                    <button class="delete-btn">
                        <i class="fas fa-trash-alt"></i> Удалить
                    </button>
                </div>
            `;

            const checkbox = li.querySelector('.task-checkbox');
            const completeBtn = li.querySelector('.complete-btn');
            const deleteBtn = li.querySelector('.delete-btn');
            
            checkbox.addEventListener('click', () => toggleTaskStatus(task.id));
            completeBtn.addEventListener('click', () => toggleTaskStatus(task.id));
            deleteBtn.addEventListener('click', () => deleteTask(task.id));
            
            taskList.appendChild(li);
        });
        
        updateStats();
    }
    
    addTaskBtn.addEventListener('click', addTask);
    
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    
    filterAllBtn.addEventListener('click', () => filterTasks('all'));
    filterCompletedBtn.addEventListener('click', () => filterTasks('completed'));
    filterUncompletedBtn.addEventListener('click', () => filterTasks('uncompleted'));
    
    clearCompletedBtn.addEventListener('click', clearCompletedTasks);
    clearAllBtn.addEventListener('click', clearAllTasks);

    taskInput.focus();
});