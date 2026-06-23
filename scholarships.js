/* =============================================
   SKILLPATH AI — scholarships.js
   ============================================= */

'use strict';

const scholarships = [
  { id: 1, name: 'DAAD Scholarship', country: '🇩🇪 Germany', type: 'full', amount: '€1,200/month + tuition', deadline: '2025-10-31', field: 'STEM', rating: 5, logo: '🎓', desc: 'Germany\'s most prestigious scholarship for international students. Covers full tuition, monthly stipend, travel, and health insurance.' },
  { id: 2, name: 'Chevening Scholarship', country: '🇬🇧 UK', type: 'full', amount: '£2,600/month', deadline: '2025-11-05', field: 'All fields', rating: 5, logo: '👑', desc: 'UK government\'s global scholarship programme. Full funding for one-year Master\'s in the UK.' },
  { id: 3, name: 'KGSP (Korean Gov.)', country: '🇰🇷 South Korea', type: 'full', amount: '₩900,000/month', deadline: '2025-09-30', field: 'All fields', rating: 4, logo: '🏆', desc: 'Korean Government Scholarship Program. Full tuition, living expenses, Korean language course included.' },
  { id: 4, name: 'MEXT Scholarship', country: '🇯🇵 Japan', type: 'full', amount: '¥143,000/month', deadline: '2025-12-01', field: 'STEM', rating: 5, logo: '🌸', desc: 'Japanese government scholarship for undergraduate and graduate students. Strong focus on research.' },
  { id: 5, name: 'Türkiye Bursları', country: '🇹🇷 Turkey', type: 'full', amount: '₺7,000/month', deadline: '2025-02-28', field: 'All fields', rating: 4, logo: '🌙', desc: 'Turkish government scholarship. Turkish language course included. Accommodation provided.' },
  { id: 6, name: 'CSC Scholarship', country: '🇨🇳 China', type: 'full', amount: '¥3,000/month', deadline: '2025-05-15', field: 'STEM', rating: 4, logo: '🐉', desc: 'Chinese Government Scholarship for STEM fields. Full tuition, accommodation, monthly stipend.' },
  { id: 7, name: 'Fulbright Program', country: '🇺🇸 USA', type: 'full', amount: '$2,000/month', deadline: '2025-08-15', field: 'All fields', rating: 5, logo: '🗽', desc: 'The Fulbright Program is the U.S. government\'s flagship international exchange program.' },
  { id: 8, name: 'Erasmus Mundus', country: '🇪🇺 Europe', type: 'full', amount: '€1,400/month', deadline: '2025-01-15', field: 'All fields', rating: 5, logo: '⭐', desc: 'Study in multiple European countries. Full scholarship with travel and installation allowances.' },
  { id: 9, name: 'ADB-JSP Scholarship', country: '🌏 Asia', type: 'full', amount: 'Full funding', deadline: '2025-03-31', field: 'Development', rating: 4, logo: '🌏', desc: 'Asian Development Bank scholarship for development-related studies at Asian universities.' },
  { id: 10, name: 'QS Academic Excellence', country: '🌍 Various', type: 'partial', amount: '50% tuition', deadline: '2025-06-30', field: 'All fields', rating: 3, logo: '📚', desc: 'Partial scholarship for outstanding academic achievers applying to QS-ranked universities.' },
  { id: 11, name: 'Bologna University Grant', country: '🇮🇹 Italy', type: 'partial', amount: '€2,500/year', deadline: '2025-08-01', field: 'All fields', rating: 3, logo: '🍕', desc: 'Partial scholarship from one of Europe\'s oldest universities. Merit-based selection.' },
  { id: 12, name: 'Gates Cambridge', country: '🇬🇧 UK', type: 'full', amount: '£18,000+/year', deadline: '2025-10-12', field: 'All fields', rating: 5, logo: '🔬', desc: 'Highly competitive scholarship at the University of Cambridge. Full cost of studying.' },
];

let filtered = [...scholarships];
let activeFilters = { country: 'all', type: 'all', field: 'all' };
let sortBy = 'rating';
let searchQuery = '';

// ---- Render cards ----
function renderScholarships() {
  const grid = document.getElementById('scholarshipsGrid');
  const count = document.getElementById('resultCount');
  if (!grid) return;

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--text-muted);">🔍 Hech narsa topilmadi. Filtrlarni o'zgartiring.</div>`;
    if (count) count.textContent = '0 ta';
    return;
  }

  if (count) count.textContent = `${filtered.length} ta`;
  grid.innerHTML = filtered.map(s => `
    <div class="scholarship-card" data-id="${s.id}">
      <div class="schol-header">
        <div class="schol-logo">${s.logo}</div>
        <div class="schol-type ${s.type}">${s.type === 'full' ? '🎯 To\'liq grant' : '📊 Qisman grant'}</div>
      </div>
      <h3 class="schol-name">${s.name}</h3>
      <div class="schol-country">${s.country}</div>
      <p class="schol-desc">${s.desc}</p>
      <div class="schol-meta">
        <div class="schol-info">
          <span class="info-item">💰 ${s.amount}</span>
          <span class="info-item">📅 ${formatDate(s.deadline)}</span>
          <span class="info-item">📚 ${s.field}</span>
        </div>
        <div class="schol-stars">${'⭐'.repeat(s.rating)}</div>
      </div>
      <div class="schol-actions">
        <button class="btn-primary" style="flex:1;justify-content:center;" onclick="applyScholarship(${s.id})">Apply Now</button>
        <button class="btn-ghost" onclick="saveScholarship(${s.id})">💾 Save</button>
      </div>
    </div>
  `).join('');
}

function formatDate(str) {
  return new Date(str).toLocaleDateString('uz', { year: 'numeric', month: 'long', day: 'numeric' });
}

// ---- Filters ----
function applyFilters() {
  filtered = scholarships.filter(s => {
    const matchSearch = !searchQuery || s.name.toLowerCase().includes(searchQuery) || s.country.toLowerCase().includes(searchQuery) || s.field.toLowerCase().includes(searchQuery);
    const matchType = activeFilters.type === 'all' || s.type === activeFilters.type;
    const matchField = activeFilters.field === 'all' || s.field.toLowerCase().includes(activeFilters.field.toLowerCase());
    const matchCountry = activeFilters.country === 'all' || s.country.toLowerCase().includes(activeFilters.country.toLowerCase());
    return matchSearch && matchType && matchField && matchCountry;
  });

  if (sortBy === 'rating') filtered.sort((a, b) => b.rating - a.rating);
  else if (sortBy === 'deadline') filtered.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  else if (sortBy === 'amount') filtered.sort((a, b) => a.name.localeCompare(b.name));

  renderScholarships();
}

function initFilters() {
  // Search
  const searchInput = document.getElementById('scholarSearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase();
      applyFilters();
    });
  }

  // Filter buttons
  document.querySelectorAll('[data-filter]').forEach(btn => {
    btn.addEventListener('click', function() {
      const group = this.dataset.group;
      const val = this.dataset.filter;
      document.querySelectorAll(`[data-group="${group}"]`).forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      activeFilters[group] = val;
      applyFilters();
    });
  });

  // Sort
  const sortSelect = document.getElementById('sortBy');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      sortBy = e.target.value;
      applyFilters();
    });
  }
}

// ---- Actions ----
window.applyScholarship = function(id) {
  const s = scholarships.find(sc => sc.id === id);
  if (s) showToastSch(`${s.name} uchun ariza sahifasiga o'tyapsiz...`, 'info');
};

window.saveScholarship = function(id) {
  const saved = JSON.parse(localStorage.getItem('saved_scholarships') || '[]');
  if (!saved.includes(id)) {
    saved.push(id);
    localStorage.setItem('saved_scholarships', JSON.stringify(saved));
    showToastSch('Saqlandi! ✅', 'success');
  } else {
    showToastSch('Allaqachon saqlangan', 'info');
  }
};

function showToastSch(msg, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:9999;display:flex;flex-direction:column;gap:10px;';
    document.body.appendChild(container);
  }
  const colors = { info: '#4F46E5', error: '#ef4444', success: '#22c55e' };
  const toast = document.createElement('div');
  toast.style.cssText = `padding:12px 20px;background:#1a2540;border:1px solid ${colors[type]};border-radius:10px;color:#f9fafb;font-size:14px;box-shadow:0 4px 16px rgba(0,0,0,0.4);`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

document.addEventListener('DOMContentLoaded', () => {
  renderScholarships();
  initFilters();
});