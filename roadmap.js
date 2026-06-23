/* =============================================
   SKILLPATH AI — roadmap.js
   ============================================= */

'use strict';

const token = JSON.parse(localStorage.getItem('skillpath_token') || 'null');

const roadmapData = {
  career: 'AI Engineer',
  years: [
    {
      year: 2025,
      items: [
        { id: 1, name: 'Python Fundamentals', detail: 'freeCodeCamp · 3 oy', type: 'skill', status: 'done', pct: 100, emoji: '🐍' },
        { id: 2, name: 'Mathematics & Statistics', detail: 'Khan Academy · 2 oy', type: 'skill', status: 'done', pct: 100, emoji: '📐' },
        { id: 3, name: 'NumPy & Pandas', detail: 'Kaggle Learn · 1 oy', type: 'skill', status: 'active', pct: 72, emoji: '📊' },
        { id: 4, name: 'Data Analysis Project', detail: 'Personal Project · 2 oy', type: 'project', status: 'pending', pct: 0, emoji: '📋' },
      ]
    },
    {
      year: 2026,
      items: [
        { id: 5, name: 'Machine Learning Basics', detail: 'Coursera Andrew Ng · 3 oy', type: 'cert', status: 'pending', pct: 0, emoji: '🤖' },
        { id: 6, name: 'Deep Learning Specialization', detail: 'DeepLearning.AI · 4 oy', type: 'cert', status: 'pending', pct: 0, emoji: '🧠' },
        { id: 7, name: 'Kaggle Competition', detail: 'Top 30% · 2 oy', type: 'milestone', status: 'pending', pct: 0, emoji: '🏆' },
      ]
    },
    {
      year: 2027,
      items: [
        { id: 8, name: 'NLP Specialization', detail: 'Hugging Face Course · 3 oy', type: 'skill', status: 'pending', pct: 0, emoji: '💬' },
        { id: 9, name: 'ML Portfolio (3 projects)', detail: 'GitHub · 3 oy', type: 'project', status: 'pending', pct: 0, emoji: '💼' },
        { id: 10, name: 'Open Source Contribution', detail: 'PyTorch/TF · 2 oy', type: 'milestone', status: 'pending', pct: 0, emoji: '🌐' },
      ]
    },
    {
      year: 2028,
      items: [
        { id: 11, name: 'Internship Applications', detail: 'Google/Meta/OpenAI · 3 oy', type: 'milestone', status: 'pending', pct: 0, emoji: '🎯' },
        { id: 12, name: 'English IELTS 7.0+', detail: 'British Council · 6 oy', type: 'cert', status: 'pending', pct: 0, emoji: '🗣️' },
      ]
    },
    {
      year: 2029,
      items: [
        { id: 13, name: 'University Applications', detail: 'MIT / Stanford / ETH · 6 oy', type: 'milestone', status: 'pending', pct: 0, emoji: '🎓' },
        { id: 14, name: 'Scholarship Applications', detail: 'DAAD / Chevening · 3 oy', type: 'milestone', status: 'pending', pct: 0, emoji: '💰' },
      ]
    },
  ]
};

const tagClass = { skill: 'tag-skill', cert: 'tag-cert', project: 'tag-project', milestone: 'tag-milestone' };
const tagLabel = { skill: 'Skill', cert: 'Certificate', project: 'Project', milestone: 'Milestone' };
const statusEmoji = { done: '✅', active: '🔄', pending: '⏳' };

// ---- Render timeline ----
function renderTimeline() {
  const container = document.getElementById('timelineContainer');
  if (!container) return;
  container.innerHTML = roadmapData.years.map(y => `
    <div class="timeline-year-block">
      <div class="timeline-year">
        <div class="year-label">${y.year}</div>
        <div class="year-dot"></div>
      </div>
      <div class="timeline-items">
        ${y.items.map(item => `
          <div class="timeline-item ${item.status}" onclick="openItemDetail(${item.id})">
            <div class="item-status ${item.status}">${statusEmoji[item.status]}</div>
            <div class="item-info">
              <div class="item-name">${item.emoji} ${item.name}</div>
              <div class="item-detail">
                <span>${item.detail}</span>
              </div>
            </div>
            <span class="item-tag ${tagClass[item.type]}">${tagLabel[item.type]}</span>
            ${item.status !== 'pending' ? `
              <div class="item-progress">
                <span class="item-pct">${item.pct}%</span>
                <div class="progress-bar" style="width:80px;height:5px;background:rgba(255,255,255,0.1);border-radius:3px;overflow:hidden;">
                  <div style="width:${item.pct}%;height:100%;background:linear-gradient(90deg,#4F46E5,#06B6D4);"></div>
                </div>
              </div>` : ''}
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}

// ---- Item detail modal ----
window.openItemDetail = function(id) {
  const item = roadmapData.years.flatMap(y => y.items).find(i => i.id === id);
  if (!item) return;
  const modal = document.getElementById('itemModal');
  if (!modal) return;

  document.getElementById('modal-title').textContent = `${item.emoji} ${item.name}`;
  document.getElementById('modal-status').textContent = `Status: ${item.status.toUpperCase()}`;
  document.getElementById('modal-detail').textContent = item.detail;
  document.getElementById('modal-pct').textContent = `${item.pct}% complete`;
  document.getElementById('modal-pct-bar').style.width = `${item.pct}%`;
  modal.classList.add('active');
};

document.addEventListener('click', (e) => {
  const modal = document.getElementById('itemModal');
  if (modal && (e.target === modal || e.target.classList.contains('modal-close'))) {
    modal.classList.remove('active');
  }
});

// ---- Filter buttons ----
function initFilters() {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      const filter = this.dataset.filter;
      document.querySelectorAll('.timeline-item').forEach(el => {
        el.style.display = (filter === 'all' || el.classList.contains(filter)) ? 'flex' : 'none';
      });
    });
  });
}

// ---- Overall progress calculation ----
function renderOverallProgress() {
  const all = roadmapData.years.flatMap(y => y.items);
  const done = all.filter(i => i.status === 'done').length;
  const pct = Math.round((done / all.length) * 100);
  const el = document.getElementById('overallPct');
  if (el) el.textContent = `${pct}% Complete`;
}

// ---- Fetch from API (fallback to mock) ----
async function fetchRoadmap() {
  if (!token) return;
  try {
    const res = await fetch('/api/roadmap', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('API unavailable');
    const data = await res.json();
    if (data.years) roadmapData.years = data.years;
    if (data.career) roadmapData.career = data.career;
  } catch (_) { /* use mockData */ }
}

document.addEventListener('DOMContentLoaded', async () => {
  await fetchRoadmap();
  renderTimeline();
  initFilters();
  renderOverallProgress();
  const careerEl = document.getElementById('careerTitle');
  if (careerEl) careerEl.textContent = `Roadmap: ${roadmapData.career}`;
});