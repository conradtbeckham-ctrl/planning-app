'use strict';

// Task management
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Function to render tasks
function renderTasks() {
    const taskList = document.getElementById('task-list');
    taskList.innerHTML = '';
    tasks.forEach(task => {
        const li = document.createElement('li');
        li.textContent = task.name;
        taskList.appendChild(li);
    });
}

// Add task
function addTask(taskName) {
    const task = { name: taskName };
    tasks.push(task);
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
}

// Real-time clock
function updateClock() {
    const clock = document.getElementById('clock');
    const now = new Date();
    clock.textContent = now.toUTCString();
}
setInterval(updateClock, 1000);

// Calendar functionality
function initCalendar() {
    // Simple calendar setup
    const calendar = document.getElementById('calendar');
    // Calendar functionalities here
}

// Modal handling
function openModal() {
    const modal = document.getElementById('modal');
    modal.style.display = 'block';
}

function closeModal() {
    const modal = document.getElementById('modal');
    modal.style.display = 'none';
}

// Event listeners
document.getElementById('add-task-btn').addEventListener('click', () => {
    const taskName = document.getElementById('task-input').value;
    addTask(taskName);
    document.getElementById('task-input').value = '';
});

document.getElementById('close-modal-btn').addEventListener('click', closeModal);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderTasks();
    updateClock();
    initCalendar();
});