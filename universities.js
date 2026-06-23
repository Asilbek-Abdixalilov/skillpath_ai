/* =============================================
   SKILLPATH AI — universities.js
   ============================================= */

'use strict';

const universities = [
  { id: 1, name: 'MIT', fullName: 'Massachusetts Institute of Technology', country: '🇺🇸 USA', ranking: 1, acceptance: 4, tuition: '$57,590/year', scholarship: true, schDetails: 'Need-based aid up to 100%', field: 'STEM', logo: '⚙️', desc: 'World\'s #1 engineering and technology university. Strong AI and CS programs.' },
  { id: 2, name: 'Stanford', fullName: 'Stanford University', country: '🇺🇸 USA', ranking: 2, acceptance: 4, tuition: '$56,169/year', scholarship: true, schDetails: 'Full scholarship for families <$75k income', field: 'STEM', logo: '🌲', desc: 'Silicon Valley\'s powerhouse. Home to Google, Yahoo, HP founders.' },
  { id: 3, name: 'Cambridge', fullName: 'University of Cambridge', country: '🇬🇧 UK', ranking: 3, acceptance: 21, tuition: '£22,227/year', scholarship: true, schDetails: 'Gates Cambridge Scholarship', field: 'All fields', logo: '📚', desc: 'One of the world\'s oldest and most prestigious universities.' },
  { id: 4, name: 'ETH Zurich', fullName: 'ETH Zürich', country: '🇨🇭 Switzerland', ranking: 7, acceptance: 27, tuition: 'CHF 730/semester', scholarship: true, schDetails: 'Excellence Scholarship & Fellowship', field: 'STEM', logo: '🏔️', desc: 'Europe\'s top technical university. Low tuition, world-class education.' },
  { id: 5, name: 'NUS', fullName: 'National University of Singapore', country: '🇸🇬 Singapore', ranking: 11, acceptance: 8, tuition: 'SGD 17,550/year', scholarship: true, schDetails: 'Research Scholarship available', field: 'STEM', logo: '🦁', desc: 'Asia\'s top university. Strong industry connections.' },
  { id: 6, name: 'TU Munich', fullName: 'Technical University of Munich', country: '🇩🇪 Germany', ranking: 37, acceptance: 15, tuition: '€0 (public)', scholarship: true, schDetails: 'DAAD, DeutschlandStipendium', field: 'STEM', logo: '🍺', desc: 'Germany\'s top technical university. Free tuition for all students.' },
  { id: 7, name: 'KAIST', fullName: 'Korea Advanced Institute of Science', country: '🇰🇷 South Korea', ranking: 42, acceptance: 25, tuition: '₩2M/semester', scholarship: true, schDetails: 'Full scholarship for PhD students', field: 'STEM', logo: '🔬', desc: 'South Korea\'s MIT. Excellent research opportunities in AI and robotics.' },
  { id: 8, name: 'Politecnico di Milano', fullName: 'Politecnico di Milano', country: '🇮🇹 Italy', ranking: 139, acceptance: 55, tuition: '€1,000-3,000/year', scholarship: true, schDetails: 'EU/National merit scholarships', field: 'Engineering', logo: '🏛️', desc: 'Italy\'s top technical university. Low cost, European quality.' },
  { id: 9, name: 'POSTECH', fullName: 'Pohang University of Science & Technology', country: '🇰🇷 South Korea', ranking: 83, acceptance: 20, tuition: '₩3M/semester', scholarship: true, schDetails: 'Full scholarship + monthly stipend', field: 'STEM', logo: '⚗️', desc: 'Research-focused university in South Korea. Top STEM programs.' },
  { id: 10, name: 'HEC Paris', fullName: 'HEC Paris', country: '🇫🇷 France', ranking: 1, acceptance: 14, tuition: '€44,000 MBA', scholarship: true, schDetails: 'Merit-based scholarships', field: 'Business', logo: '🗼', desc: '#1 Business school in Europe. Strong alumni network.' },
];

let filteredUnis = [...universities];
let uniFilters = { field: 'all', schOnly: false, country: 'all' };

function acceptanceLabel(pct) {
  if (pct <= 5) return { label: `${pct}% (Very Hard)`, color: '#ef4444' };
  if (pct <= 15) return { label: `${pct}% (Hard)`, color: '#f59e0b' };
  if (pct <= 30) return { label: `${pct}% (Moderate)`, color: '#4ade80' };
  return { label: `${pct}% (Accessible)`, color: '#22c55e' };
}

function renderUniversities() {
  const grid = document.getElementById('uniGrid');
  const count = document.getElementById('uniCount');
  if (!grid) return;
  if (count) count.textContent = `${filteredUnis.length} ta`;

  grid.innerHTML = filteredUnis.map(u => {
    const acc = acceptanceLabel(u.acceptance);
    return `
      <div class="uni-card">
        <div class="uni-header">
          <div class="uni-logo">${u.logo}</div>
          <div class="uni-rank">#${u.ranking} QS</div>
        </div>
        <h3 class="uni-name">${u.name}</h3>
        <div class="uni-fullname">${u.fullName}</div>
        <div class="uni-country">${u.country}</div>
        <p class="uni-desc">${u.desc}</p>
        <div class="uni-stats">
          <div class="uni-stat">
            <div class="uni-stat-label">Acceptance</div>
            <div class="uni-stat-value" style="color:${acc.color}">${acc.label}</div>
          </div>
          <div class="uni-stat">
            <div class="uni-stat-label">Tuition</div>
            <div class="uni-stat-value">${u.tuition}</div>
          </div>
          <div class="uni-stat">
            <div class="uni-stat-label">Field</div>
            <div class="uni-stat-value">${u.field}</div>
          </div>
        </div>
        ${u.scholarship ? `<div class="uni-scholarship">🎓 ${u.schDetails}</div>` : ''}
        <div class="uni-actions">
          <button class="btn-primary" style="flex:1;justify-content:center;" onclick="learnMore(${u.id})">Learn More</button>
          <button class="btn-ghost" onclick="saveUni(${u.id})">💾</button>
        </div>
      </div>
    `;
  }).join('');
}

function applyUniFilters() {
  const search = document.getElementById('uniSearch')?.value?.toLowerCase() || '';
  filteredUnis = universities.filter(u => {
    const matchSearch = !search || u.name.toLowerCase().includes(search) || u.country.toLowerCase().includes(search) || u.fullName.toLowerCase().includes(search);
    const matchField = uniFilters.field === 'all' || u.field.toLowerCase().includes(uniFilters.field.toLowerCase());
    const matchSch = !uniFilters.schOnly || u.scholarship;
    return matchSearch && matchField && matchSch;
  });

  const sort = document.getElementById('uniSort')?.value || 'ranking';
  if (sort === 'ranking') filteredUnis.sort((a, b) => a.ranking - b.ranking);
  else if (sort === 'acceptance') filteredUnis.sort((a, b) => b.acceptance - a.acceptance);
  else if (sort === 'tuition') filteredUnis.sort((a, b) => a.name.localeCompare(b.name));

  renderUniversities();
}

window.learnMore = function(id) {
  const u = universities.find(x => x.id === id);
  if (!u) return;
  alert(`${u.name}\n\n${u.fullName}\n${u.country}\nRanking: #${u.ranking}\nTuition: ${u.tuition}\nAcceptance: ${u.acceptance}%\nScholarship: ${u.schDetails}`);
};
window.saveUni = function(id) {
  const saved = JSON.parse(localStorage.getItem('saved_unis') || '[]');
  if (!saved.includes(id)) {
    saved.push(id);
    localStorage.setItem('saved_unis', JSON.stringify(saved));
  }
};

document.addEventListener('DOMContentLoaded', () => {
  renderUniversities();

  document.getElementById('uniSearch')?.addEventListener('input', applyUniFilters);
  document.getElementById('uniSort')?.addEventListener('change', applyUniFilters);
  document.getElementById('schOnly')?.addEventListener('change', (e) => {
    uniFilters.schOnly = e.target.checked;
    applyUniFilters();
  });
  document.querySelectorAll('[data-uni-filter]').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('[data-uni-filter]').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      uniFilters.field = this.dataset.uniFilter;
      applyUniFilters();
    });
  });
});