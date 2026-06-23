/* =============================================
   SKILLPATH AI — dashboard.js
   ============================================= */

'use strict';

const storage = {
  get: (k) => JSON.parse(localStorage.getItem(k) || 'null'),
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};

const user = storage.get('skillpath_user');
const token = storage.get('skillpath_token');

// ---- Redirect if not logged in ----
if (!user) window.location.href = 'login.html';

// ---- Mock data (fallback when backend unavailable) ----
const mockData = {
  stats: { xp: 1240, streak: 7, tasks_done: 34, level: 'Builder' },
  tasks: [
    { id: 1, name: 'Python: NumPy basics', meta: 'Coursera · 30 min', xp: 50, done: false },
    { id: 2, name: 'Linear Algebra — Chapter 3', meta: 'MIT OCW · 45 min', xp: 80, done: true },
    { id: 3, name: 'Build a data pipeline project', meta: 'Project · 2h', xp: 150, done: false },
    { id: 4, name: 'Complete Kaggle micro-course', meta: 'Kaggle · 1h', xp: 100, done: false },
  ],
  goals: [
    { name: 'Python Mastery', pct: 72 },
    { name: 'Math & Statistics', pct: 48 },
    { name: 'ML Fundamentals', pct: 25 },
  ],
};

// ---- Populate user info ----
function populateUser() {
  const nameEls = document.querySelectorAll('.user-name-display, .user-name');
  const avatarEls = document.querySelectorAll('.user-avatar');
  const levelEls = document.querySelectorAll('.user-level');
  const displayName = user?.name || 'User';
  const initials = displayName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  nameEls.forEach(el => el.textContent = displayName);
  avatarEls.forEach(el => el.textContent = initials);
  levelEls.forEach(el => el.textContent = '🔨 ' + (mockData.stats.level || 'Builder'));
}

// ---- Render stat cards ----
function renderStats() {
  const stats = mockData.stats;
  const map = {
    'stat-xp': `⚡ ${stats.xp} XP`,
    'stat-streak': `🔥 ${stats.streak} Days`,
    'stat-tasks': `✅ ${stats.tasks_done} Tasks`,
    'stat-level': `🏆 ${stats.level}`,
  };
  Object.entries(map).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  });
}

// ---- Render daily tasks ----
function renderTasks() {
  const list = document.getElementById('taskList');
  if (!list) return;
  const tasks = mockData.tasks;
  list.innerHTML = tasks.map(t => `
    <div class="task-item" data-id="${t.id}">
      <div class="task-check ${t.done ? 'done' : ''}" onclick="toggleTask(${t.id})">
        ${t.done ? '✓' : ''}
      </div>
      <div class="task-content">
        <div class="task-name ${t.done ? 'done' : ''}">${t.name}</div>
        <div class="task-meta">${t.meta}</div>
      </div>
      <div class="task-xp">+${t.xp} XP</div>
    </div>
  `).join('');
}

window.toggleTask = function(id) {
  const task = mockData.tasks.find(t => t.id === id);
  if (task) {
    task.done = !task.done;
    if (task.done) {
      mockData.stats.xp += task.xp;
      mockData.stats.tasks_done += 1;
      showToastDB(`+${task.xp} XP earned! 🎉`, 'success');
    } else {
      mockData.stats.xp = Math.max(0, mockData.stats.xp - task.xp);
    }
    renderTasks();
    renderStats();
    updateXPBar();
  }
};

// ---- Weekly Goals ----
function renderGoals() {
  const list = document.getElementById('goalList');
  if (!list) return;
  list.innerHTML = mockData.goals.map(g => `
    <div class="goal-item">
      <div class="goal-header">
        <span class="goal-name">${g.name}</span>
        <span class="goal-pct">${g.pct}%</span>
      </div>
      <div class="goal-bar">
        <div class="goal-fill" style="width:${g.pct}%"></div>
      </div>
    </div>
  `).join('');
}

// ---- XP Bar ----
function updateXPBar() {
  const xp = mockData.stats.xp;
  const levels = [0, 500, 1500, 3000, 5000];
  let levelIdx = 0;
  for (let i = 0; i < levels.length - 1; i++) {
    if (xp >= levels[i]) levelIdx = i;
  }
  const currentLevel = levels[levelIdx];
  const nextLevel = levels[levelIdx + 1] || 5000;
  const pct = Math.min(100, ((xp - currentLevel) / (nextLevel - currentLevel)) * 100);
  const fill = document.getElementById('xpFill');
  const label = document.getElementById('xpLabel');
  const next = document.getElementById('xpNext');
  if (fill) fill.style.width = `${pct}%`;
  if (label) label.textContent = `⚡ ${xp} XP`;
  if (next) next.textContent = `Next level: ${nextLevel} XP`;
}

// ---- Tab navigation (dashboard sections) ----
function initTabs() {
  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.addEventListener('click', function(e) {
      const section = this.dataset.section;
      if (!section) return;
      e.preventDefault();
      document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
      this.classList.add('active');
      document.querySelectorAll('.dash-section').forEach(s => {
        s.style.display = s.id === section ? 'block' : 'none';
      });
      const titleEl = document.querySelector('.topbar-title');
      if (titleEl) titleEl.textContent = this.querySelector('.label')?.textContent || 'Dashboard';
    });
  });
}

// ---- Mobile sidebar toggle ----
function initSidebar() {
  const toggle = document.getElementById('sidebarToggle');
  const sidebar = document.querySelector('.sidebar');
  if (toggle && sidebar) {
    toggle.addEventListener('click', () => sidebar.classList.toggle('open'));
    document.addEventListener('click', (e) => {
      if (!sidebar.contains(e.target) && !toggle.contains(e.target)) {
        sidebar.classList.remove('open');
      }
    });
  }
}

// ---- Progress ring chart ----
function drawProgressRing(canvasId, pct, color = '#4F46E5') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const cx = canvas.width / 2, cy = canvas.height / 2;
  const r = cx - 12;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // BG ring
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, 2 * Math.PI);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 10;
  ctx.stroke();
  // Progress
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, (-Math.PI / 2) + (2 * Math.PI * pct / 100));
  ctx.strokeStyle = color;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// ---- Toast for dashboard ----
function showToastDB(msg, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:9999;display:flex;flex-direction:column;gap:10px;pointer-events:none;';
    document.body.appendChild(container);
  }
  const colors = { info: '#4F46E5', error: '#ef4444', success: '#22c55e' };
  const toast = document.createElement('div');
  toast.style.cssText = `padding:12px 20px;background:#1a2540;border:1px solid ${colors[type]||colors.info};border-radius:10px;color:#f9fafb;font-size:14px;box-shadow:0 4px 16px rgba(0,0,0,0.4);transition:opacity 0.3s;`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ---- Fetch from API (with fallback to mock) ----
async function fetchDashboardData() {
  if (!token) return;
  try {
    const res = await fetch('/api/dashboard', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('API unavailable');
    const data = await res.json();
    Object.assign(mockData.stats, data.stats || {});
    if (data.tasks) mockData.tasks = data.tasks;
    if (data.goals) mockData.goals = data.goals;
  } catch (_) {
    // Use mockData
  }
}

// ---- Init ----
document.addEventListener('DOMContentLoaded', async () => {
  await fetchDashboardData();
  populateUser();
  renderStats();
  renderTasks();
  renderGoals();
  updateXPBar();
  initTabs();
  initSidebar();
  drawProgressRing('overallProgress', 62, '#4F46E5');
  drawProgressRing('weeklyProgress', 80, '#06B6D4');
});