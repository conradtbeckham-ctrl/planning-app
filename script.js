'use strict';

/**
 * Neon Planner application logic.
 * The app is intentionally defensive so it can run with a partial page while
 * the rest of the planner UI is being built.
 */

const STORAGE_KEY = 'neon-planner-tasks';
let tasks = loadTasks();
let clockTimer;

function loadTasks() {
    try {
        const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        return Array.isArray(savedTasks)
            ? savedTasks.filter(task => task && typeof task.name === 'string')
            : [];
    } catch (error) {
        console.warn('Unable to load saved tasks:', error);
        return [];
    }
}

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.warn('Unable to save tasks:', error);
    }
}

function getElement(...ids) {
    return ids.map(id => document.getElementById(id)).find(Boolean) || null;
}

function renderTasks() {
    const taskList = getElement('task-list');
    if (!taskList) return;

    taskList.replaceChildren();

    if (tasks.length === 0) {
        const emptyMessage = document.createElement('li');
        emptyMessage.className = 'empty-state';
        emptyMessage.textContent = 'No tasks yet. Add one to get started.';
        taskList.appendChild(emptyMessage);
        return;
    }

    tasks.forEach((task, index) => {
        const item = document.createElement('li');
        item.dataset.taskIndex = String(index);

        const name = document.createElement('span');
        name.textContent = task.name;
        item.appendChild(name);

        const removeButton = document.createElement('button');
        removeButton.type = 'button';
        removeButton.className = 'delete-task';
        removeButton.dataset.taskIndex = String(index);
        removeButton.textContent = 'Delete';
        removeButton.setAttribute('aria-label', `Delete task: ${task.name}`);
        item.appendChild(removeButton);

        taskList.appendChild(item);
    });
}

function addTask(taskName) {
    const name = String(taskName || '').trim();
    if (!name) return false;

    tasks.push({
        id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
        name,
        createdAt: new Date().toISOString()
    });
    saveTasks();
    renderTasks();
    return true;
}

function removeTask(index) {
    if (!Number.isInteger(index) || index < 0 || index >= tasks.length) return;
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
}

function updateClock() {
    const clock = getElement('clock');
    if (!clock) return;

    clock.textContent = new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'medium'
    }).format(new Date());
}

function openModal() {
    const modal = getElement('modal', 'myModal');
    if (!modal) return;
    modal.style.display = 'block';
    modal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
    const modal = getElement('modal', 'myModal');
    if (!modal) return;
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
}

function initCalendar() {
    const calendar = getElement('calendar');
    if (calendar && !calendar.textContent.trim()) {
        calendar.textContent = 'Calendar coming soon.';
    }
}

function initTaskEvents() {
    const addButton = getElement('add-task-btn');
    const taskInput = getElement('task-input');
    const taskList = getElement('task-list');

    addButton?.addEventListener('click', () => {
        if (addTask(taskInput?.value)) {
            taskInput.value = '';
            taskInput.focus();
        }
    });

    taskInput?.addEventListener('keydown', event => {
        if (event.key === 'Enter') addButton?.click();
    });

    taskList?.addEventListener('click', event => {
        const deleteButton = event.target.closest('.delete-task');
        if (deleteButton) removeTask(Number(deleteButton.dataset.taskIndex));
    });
}

function initModalEvents() {
    const openButton = getElement('open-modal-btn', 'myBtn');
    const closeButton = getElement('close-modal-btn');
    const modalCloseIcon = document.querySelector('.close');
    const modal = getElement('modal', 'myModal');

    openButton?.addEventListener('click', openModal);
    closeButton?.addEventListener('click', closeModal);
    modalCloseIcon?.addEventListener('click', closeModal);

    modal?.addEventListener('click', event => {
        if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeModal();
    });
}

function init() {
    renderTasks();
    updateClock();
    clockTimer = window.setInterval(updateClock, 1000);
    initCalendar();
    initTaskEvents();
    initModalEvents();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
    init();
}

// Expose these functions for buttons or integrations added by other scripts.
window.planner = { addTask, closeModal, openModal, removeTask, renderTasks };
