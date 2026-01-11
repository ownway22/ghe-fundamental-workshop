// ==================== 狀態管理 ====================
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';
let editingTaskId = null;

// ==================== DOM 元素 ====================
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const filterButtons = document.querySelectorAll('.filter-btn');
const modal = document.getElementById('modal');
const editForm = document.getElementById('edit-form');
const editInput = document.getElementById('edit-input');
const cancelEditBtn = document.getElementById('cancel-edit');
const themeToggle = document.getElementById('theme-toggle');

// 統計元素
const totalTasksEl = document.getElementById('total-tasks');
const completedTasksEl = document.getElementById('completed-tasks');
const pendingTasksEl = document.getElementById('pending-tasks');

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    renderTasks();
    updateStats();
    setupEventListeners();
});

// ==================== 事件監聽器 ====================
function setupEventListeners() {
    // 新增任務
    taskForm.addEventListener('submit', handleAddTask);

    // 篩選按鈕
    filterButtons.forEach(btn => {
        btn.addEventListener('click', handleFilterChange);
    });

    // 主題切換
    themeToggle.addEventListener('click', toggleTheme);

    // 編輯表單
    editForm.addEventListener('submit', handleEditSubmit);
    cancelEditBtn.addEventListener('click', closeModal);

    // 模態框背景點擊關閉
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // ESC 鍵關閉模態框
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.hidden) {
            closeModal();
        }
    });
}

// ==================== CRUD 功能 ====================

// 新增任務
function handleAddTask(e) {
    e.preventDefault();
    
    const text = taskInput.value.trim();
    
    // 驗證：檢查輸入是否為空
    if (!text) {
        showNotification('⚠️ 請輸入任務內容！');
        taskInput.focus();
        return;
    }
    
    // 驗證：檢查長度（可選）
    if (text.length > 200) {
        showNotification('⚠️ 任務內容不能超過 200 個字元！');
        taskInput.focus();
        return;
    }

    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask); // 新任務顯示在最上面
    saveTasks();
    renderTasks();
    updateStats();
    
    // 清空輸入框並顯示動畫
    taskInput.value = '';
    taskInput.focus();
    
    // 顯示成功訊息
    showNotification('✅ 任務已新增！');
}

// 切換任務完成狀態
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        // renderTasks() 會自動根據 currentFilter 重新渲染，不影響篩選狀態
        renderTasks();
        updateStats();
        
        const message = task.completed ? '✅ 任務已完成！' : '🔄 任務已標記為待辦';
        showNotification(message);
    }
}

// 開啟編輯模態框
function openEditModal(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    editingTaskId = id;
    editInput.value = task.text;
    modal.hidden = false;
    editInput.focus();
    editInput.select();
}

// 關閉模態框
function closeModal() {
    modal.hidden = true;
    editingTaskId = null;
    editInput.value = '';
}

// 提交編輯
function handleEditSubmit(e) {
    e.preventDefault();
    
    const newText = editInput.value.trim();
    
    // 驗證：檢查是否有正在編輯的任務
    if (editingTaskId === null) return;
    
    // 驗證：檢查輸入是否為空
    if (!newText) {
        showNotification('⚠️ 請輸入任務內容！');
        editInput.focus();
        return;
    }
    
    // 驗證：檢查長度
    if (newText.length > 200) {
        showNotification('⚠️ 任務內容不能超過 200 個字元！');
        editInput.focus();
        return;
    }

    const task = tasks.find(t => t.id === editingTaskId);
    if (task) {
        task.text = newText;
        saveTasks();
        renderTasks();
        closeModal();
        showNotification('✅ 任務已更新！');
    }
}

// 刪除任務
function deleteTask(id) {
    // 使用原生 confirm 對話框確認刪除
    if (confirm('確定要刪除此任務嗎？')) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        // renderTasks() 會自動根據 currentFilter 重新渲染，保持篩選狀態
        renderTasks();
        updateStats();
        showNotification('🗑️ 任務已刪除！');
    }
}

// ==================== 篩選功能 ====================
function handleFilterChange(e) {
    const filter = e.target.dataset.filter;
    
    // 防止重複點擊同一個篩選器
    if (currentFilter === filter) return;
    
    currentFilter = filter;

    // 更新按鈕狀態
    filterButtons.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');

    // 重新渲染任務列表（保持當前篩選狀態）
    renderTasks();
    
    // 提供視覺反饋
    const filterNames = {
        all: '📋 全部任務',
        pending: '⏳ 待辦任務',
        completed: '✅ 已完成任務'
    };
    showNotification(`正在顯示：${filterNames[filter]}`);
}

function getFilteredTasks() {
    switch (currentFilter) {
        case 'completed':
            return tasks.filter(t => t.completed);
        case 'pending':
            return tasks.filter(t => !t.completed);
        default:
            return tasks;
    }
}

// ==================== 渲染功能 ====================
function renderTasks() {
    const filteredTasks = getFilteredTasks();
    
    // 清空列表
    taskList.innerHTML = '';

    // 顯示/隱藏空狀態
    if (filteredTasks.length === 0) {
        emptyState.classList.remove('hidden');
        const messages = {
            all: '尚無任務，請新增一個吧！',
            pending: '太棒了！沒有待辦任務！',
            completed: '尚無已完成的任務'
        };
        emptyState.querySelector('p').textContent = messages[currentFilter];
        return;
    } else {
        emptyState.classList.add('hidden');
    }

    // 渲染任務列表
    filteredTasks.forEach(task => {
        const li = createTaskElement(task);
        taskList.appendChild(li);
    });
}

function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.setAttribute('role', 'listitem');

    // 核取方塊
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', `標記任務「${task.text}」為${task.completed ? '待辦' : '完成'}`);
    checkbox.addEventListener('change', () => toggleTask(task.id));

    // 任務文字
    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = task.text;

    // 動作按鈕容器
    const actions = document.createElement('div');
    actions.className = 'task-actions';

    // 編輯按鈕
    const editBtn = document.createElement('button');
    editBtn.className = 'task-btn btn-edit';
    editBtn.innerHTML = '✏️';
    editBtn.setAttribute('aria-label', `編輯任務「${task.text}」`);
    editBtn.addEventListener('click', () => openEditModal(task.id));

    // 刪除按鈕
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'task-btn btn-delete';
    deleteBtn.innerHTML = '🗑️';
    deleteBtn.setAttribute('aria-label', `刪除任務「${task.text}」`);
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(actions);

    return li;
}

// ==================== 統計更新 ====================
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    totalTasksEl.textContent = total;
    completedTasksEl.textContent = completed;
    pendingTasksEl.textContent = pending;
}

// ==================== 本地儲存 ====================
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ==================== 通知系統 ====================
function showNotification(message) {
    // 使用 ARIA live region 來通知螢幕閱讀器
    const notification = document.createElement('div');
    notification.setAttribute('role', 'status');
    notification.setAttribute('aria-live', 'polite');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        background: #1f2937;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        animation: slideUp 0.3s ease-out;
        z-index: 2000;
    `;

    // 新增動畫樣式
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideUp {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
    `;
    
    if (!document.querySelector('style[data-notification]')) {
        style.setAttribute('data-notification', '');
        document.head.appendChild(style);
    }

    document.body.appendChild(notification);

    // 3 秒後自動移除
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(20px)';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// ==================== 主題切換 ====================
function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    
    // 提供視覺反饋
    const message = isDarkMode ? '🌙 已切換至深色模式' : '☀️ 已切換至淺色模式';
    showNotification(message);
}

// ==================== 鍵盤快捷鍵 ====================
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K 聚焦輸入框
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        taskInput.focus();
    }
});
