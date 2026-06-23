/* =============================================
   SKILLPATH AI — auth.js
   ============================================= */

'use strict';

// ---- Storage helpers ----
const storage = {
  get: (key) => JSON.parse(localStorage.getItem(key) || 'null'),
  set: (key, val) => localStorage.setItem(key, JSON.stringify(val)),
  remove: (key) => localStorage.removeItem(key),
};

// ---- Redirect if already logged in ----
function guardAuth() {
  const user = storage.get('skillpath_user');
  if (user && (window.location.pathname.includes('login') || window.location.pathname.includes('register'))) {
    window.location.href = 'dashboard.html';
  }
}
guardAuth();

// ---- Require auth for protected pages ----
function requireAuth() {
  const user = storage.get('skillpath_user');
  if (!user) window.location.href = 'login.html';
  return user;
}

// ---- Validation helpers ----
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function validatePassword(password) {
  return password.length >= 8;
}
function showError(inputEl, msg) {
  inputEl.classList.add('invalid');
  inputEl.classList.remove('valid');
  let err = inputEl.parentElement.querySelector('.form-error');
  if (!err) {
    err = document.createElement('div');
    err.className = 'form-error';
    inputEl.parentElement.appendChild(err);
  }
  err.textContent = msg;
  err.style.display = 'block';
}
function clearError(inputEl) {
  inputEl.classList.remove('invalid');
  inputEl.classList.add('valid');
  const err = inputEl.parentElement.querySelector('.form-error');
  if (err) err.style.display = 'none';
}

// ---- REGISTER ----
function initRegisterForm() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  let currentStep = 1;
  let formData = {};
  let selectedInterests = [];

  // Step navigation
  function showStep(step) {
    document.querySelectorAll('.register-step').forEach(s => s.style.display = 'none');
    const current = document.getElementById(`step-${step}`);
    if (current) current.style.display = 'block';

    // Update step indicator
    document.querySelectorAll('.step-dot').forEach((dot, idx) => {
      dot.classList.remove('active', 'done');
      if (idx + 1 < step) dot.classList.add('done'), dot.textContent = '✓';
      else if (idx + 1 === step) dot.classList.add('active');
      else dot.textContent = idx + 1;
    });
    document.querySelectorAll('.step-line').forEach((line, idx) => {
      line.classList.toggle('done', idx + 1 < step);
    });
  }

  // Interest tags
  document.querySelectorAll('.tag-option').forEach(tag => {
    tag.addEventListener('click', () => {
      tag.classList.toggle('selected');
      const val = tag.dataset.value;
      if (selectedInterests.includes(val)) {
        selectedInterests = selectedInterests.filter(i => i !== val);
      } else {
        selectedInterests.push(val);
      }
    });
  });

  // Next buttons
  document.querySelectorAll('[data-next]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = parseInt(btn.dataset.next);
      if (validateStep(currentStep)) {
        collectStep(currentStep);
        currentStep = next;
        showStep(currentStep);
      }
    });
  });
  document.querySelectorAll('[data-prev]').forEach(btn => {
    btn.addEventListener('click', () => {
      currentStep = parseInt(btn.dataset.prev);
      showStep(currentStep);
    });
  });

  function validateStep(step) {
    if (step === 1) {
      const name = document.getElementById('reg-name');
      const email = document.getElementById('reg-email');
      const pass = document.getElementById('reg-password');
      let valid = true;
      if (!name || name.value.trim().length < 2) { showError(name, 'Ism kamida 2 harf bo\'lishi kerak'); valid = false; } else clearError(name);
      if (!email || !validateEmail(email.value)) { showError(email, 'To\'g\'ri email kiriting'); valid = false; } else clearError(email);
      if (!pass || !validatePassword(pass.value)) { showError(pass, 'Parol kamida 8 ta belgi bo\'lishi kerak'); valid = false; } else clearError(pass);
      return valid;
    }
    if (step === 2) return true; // interests optional
    return true;
  }

  function collectStep(step) {
    if (step === 1) {
      formData.name = document.getElementById('reg-name').value.trim();
      formData.email = document.getElementById('reg-email').value.trim();
      formData.password = document.getElementById('reg-password').value;
    }
    if (step === 2) {
      formData.age = document.getElementById('reg-age')?.value;
      formData.country = document.getElementById('reg-country')?.value;
      formData.goal = document.getElementById('reg-goal')?.value;
    }
    if (step === 3) {
      formData.interests = [...selectedInterests];
    }
  }

  // Final submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    collectStep(3);

    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.textContent = 'Creating account...';
    submitBtn.disabled = true;

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Xatolik yuz berdi');
      storage.set('skillpath_user', data.user);
      storage.set('skillpath_token', data.token);
      window.location.href = 'dashboard.html';
    } catch (err) {
      submitBtn.textContent = 'Finish Setup';
      submitBtn.disabled = false;
      showToast(err.message, 'error');
    }
  });

  showStep(1);
}

// ---- LOGIN ----
function initLoginForm() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email');
    const password = document.getElementById('login-password');
    let valid = true;
    if (!validateEmail(email.value)) { showError(email, 'To\'g\'ri email kiriting'); valid = false; } else clearError(email);
    if (!validatePassword(password.value)) { showError(password, 'Parol kiriting'); valid = false; } else clearError(password);
    if (!valid) return;

    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.textContent = 'Signing in...';
    submitBtn.disabled = true;

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.value, password: password.value }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login xatosi');
      storage.set('skillpath_user', data.user);
      storage.set('skillpath_token', data.token);
      window.location.href = 'dashboard.html';
    } catch (err) {
      submitBtn.textContent = 'Sign In';
      submitBtn.disabled = false;
      showToast(err.message, 'error');
    }
  });

  // Toggle password visibility
  const eye = document.getElementById('togglePassword');
  const passInput = document.getElementById('login-password');
  if (eye && passInput) {
    eye.addEventListener('click', () => {
      passInput.type = passInput.type === 'password' ? 'text' : 'password';
      eye.textContent = passInput.type === 'password' ? '👁️' : '🙈';
    });
  }
}

// ---- LOGOUT ----
function logout() {
  storage.remove('skillpath_user');
  storage.remove('skillpath_token');
  window.location.href = '../index.html';
}

// ---- TOAST notifications ----
function showToast(msg, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:9999;display:flex;flex-direction:column;gap:10px;';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  const colors = { info: '#4F46E5', error: '#ef4444', success: '#22c55e', warning: '#f59e0b' };
  toast.style.cssText = `padding:12px 20px;background:#1a2540;border:1px solid ${colors[type] || colors.info};border-radius:10px;color:#f9fafb;font-size:14px;max-width:320px;box-shadow:0 4px 16px rgba(0,0,0,0.4);animation:slideIn 0.3s ease;`;
  toast.textContent = msg;
  container.appendChild(toast);
  const style = document.createElement('style');
  style.textContent = '@keyframes slideIn{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:translateX(0)}}';
  document.head.appendChild(style);
  setTimeout(() => toast.remove(), 4000);
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  initLoginForm();
  initRegisterForm();

  // Logout buttons
  document.querySelectorAll('.logout-btn').forEach(btn => {
    btn.addEventListener('click', logout);
  });
});