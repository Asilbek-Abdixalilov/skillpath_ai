/* =============================================
   SKILLPATH AI — ai-chat.js
   ============================================= */

'use strict';

const token = JSON.parse(localStorage.getItem('skillpath_token') || 'null');
const user = JSON.parse(localStorage.getItem('skillpath_user') || 'null');

let chatHistory = [];

// ---- Suggested prompts ----
const suggestions = [
  "Men AI Engineer bo'lmoqchiman",
  "Python dasturlashni qanday o'rganaman?",
  "O'zbekistondan Evropaga stipendiya toping",
  "CV yozishda yordam bering",
  "MIT universitetiga qanday kirish mumkin?",
];

function renderSuggestions() {
  const container = document.getElementById('chatSuggestions');
  if (!container) return;
  container.innerHTML = suggestions.map(s => `
    <button class="suggestion-chip" onclick="sendSuggestion('${s}')">${s}</button>
  `).join('');
}

window.sendSuggestion = function(text) {
  const input = document.getElementById('chatInput');
  if (input) { input.value = text; sendMessage(); }
};

// ---- Render message ----
function appendMessage(role, content, isTyping = false) {
  const container = document.getElementById('chatMessages');
  if (!container) return null;
  const time = new Date().toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' });
  const initials = user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'U';
  const msgEl = document.createElement('div');
  msgEl.className = `message ${role}`;
  msgEl.innerHTML = `
    <div class="message-avatar">${role === 'ai' ? '🤖' : initials}</div>
    <div>
      <div class="message-bubble">${isTyping ? '<div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>' : formatMessage(content)}</div>
      <div class="message-time">${time}</div>
    </div>
  `;
  container.appendChild(msgEl);
  container.scrollTop = container.scrollHeight;
  return msgEl;
}

// ---- Format AI markdown-lite ----
function formatMessage(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code style="background:rgba(255,255,255,0.1);padding:2px 6px;border-radius:4px;font-size:13px;">$1</code>')
    .replace(/\n/g, '<br>')
    .replace(/^• (.*)/gm, '<li style="margin-left:16px;">$1</li>');
}

// ---- Send message ----
async function sendMessage() {
  const input = document.getElementById('chatInput');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  input.value = '';

  // Hide suggestions
  const sugg = document.getElementById('chatSuggestions');
  if (sugg) sugg.style.display = 'none';

  appendMessage('user', text);
  chatHistory.push({ role: 'user', content: text });

  const typingEl = appendMessage('ai', '', true);

  try {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        message: text,
        history: chatHistory.slice(-10),
        user: user,
      }),
    });

    if (!res.ok) throw new Error('AI server unavailable');
    const data = await res.json();
    const reply = data.reply || 'Uzr, hozir javob bera olmayapman.';

    if (typingEl) {
      const bubble = typingEl.querySelector('.message-bubble');
      if (bubble) bubble.innerHTML = formatMessage(reply);
    }
    chatHistory.push({ role: 'assistant', content: reply });

  } catch (err) {
    // Fallback offline response
    const fallback = getFallbackResponse(text);
    if (typingEl) {
      const bubble = typingEl.querySelector('.message-bubble');
      if (bubble) bubble.innerHTML = formatMessage(fallback);
    }
    chatHistory.push({ role: 'assistant', content: fallback });
  }
}

// ---- Offline fallback responses ----
function getFallbackResponse(text) {
  const t = text.toLowerCase();
  if (t.includes('ai engineer') || t.includes('sun\'iy intellekt')) {
    return `**AI Engineer bo'lish yo'l xaritasi:**\n\n**2024-2025 (Poydevor):**\n• Python dasturlash — 3 oy\n• Matematika: Linear algebra, Statistika — 2 oy\n• NumPy, Pandas, Matplotlib — 1 oy\n\n**2025-2026 (ML):**\n• Machine Learning (Coursera Andrew Ng kursi)\n• Deep Learning fundamentals\n• Birinchi Kaggle loyiha\n\n**2026-2027 (Ixtisoslashuv):**\n• NLP yoki Computer Vision tanlash\n• Portfolio: 3 ta real loyiha\n• GitHub, LinkedIn to'ldirish\n\n**Tavsiya etiladigan kurslar:**\n• fast.ai (bepul)\n• DeepLearning.AI (Coursera)\n• Kaggle Learn (bepul)\n\n*Qaysi bosqichdan boshlamoqchisiz?*`;
  }
  if (t.includes('python')) {
    return `**Python o'rganish yo'li:**\n\n1. **Boshlang'ich** (1-2 oy): Variables, loops, functions — freeCodeCamp yoki CS50P\n2. **O'rta** (2-3 oy): OOP, file handling, APIs — Automate the Boring Stuff (bepul kitob)\n3. **Ilg'or** (3+ oy): Frameworks — Django/FastAPI yoki Data Science yo'nalishi\n\n**Bepul resurslar:** python.org, realpython.com, W3Schools\n\nHar kuni 1-2 soat ajratsangiz, 6 oyda professional darajaga chiqasiz! 💪`;
  }
  if (t.includes('stipendiya') || t.includes('grant') || t.includes('scholarship')) {
    return `**O'zbekistonliklar uchun asosiy stipendiyalar:**\n\n🇩🇪 **Germaniya:** DAAD — to'liq moliyalashtirish, ingliz/nemis tilida\n🇰🇷 **Koreya:** KGSP — to'liq + oylik $900, koreys tili kerak\n🇯🇵 **Yaponiya:** MEXT — to'liq, matematika muhim\n🇹🇷 **Turkiya:** Türkiye Bursları — til kursi kiritilgan\n🇨🇳 **Xitoy:** CSC — STEM yo'nalishi uchun\n\n**Ariza muddatlari asosan:** Dekabr–Mart\n\n*Qaysi davlatga qiziqasiz? Batafsil yo'riqnoma beraman!*`;
  }
  if (t.includes('cv') || t.includes('resume')) {
    return `**Kuchli CV yozish qoidalari:**\n\n**Format:** 1 sahifa (junior uchun), ATS-friendly, PDF\n\n**Tuzilma:**\n1. Contact info (email, GitHub, LinkedIn)\n2. Summary — 2-3 qator, kimsan, nima qilasan\n3. Skills — texnik ko'nikmalar avval\n4. Projects — har biri: muammo, yechim, natija\n5. Education\n6. Tajriba (bo'lsa)\n\n**Muhim:** Har bir loyiha uchun natijalari yozing — masalan, "30% tezroq qilingan" yoki "500 foydalanuvchi"\n\nCV Builder bo'limida avtomatik yaratishingiz mumkin! 👆`;
  }
  return `Savolingiz uchun rahmat! 🤖\n\nMen SkillPath AI mentoriman. Sizga quyidagilarda yordam bera olaman:\n\n• **Kasb tanlash** — AI tahlil orqali\n• **O'quv yo'li** — bosqichma-bosqich reja\n• **Stipendiyalar** — profilingizga mos grantlar\n• **Universitetlar** — qabul imkoniyatlari\n• **CV va Portfolio** — professional yaratish\n• **Intervyu tayyorgarligi** — mock intervyu\n\n*Qaysi yo'nalishda yordam kerak?*`;
}

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  renderSuggestions();

  const sendBtn = document.getElementById('chatSend');
  if (sendBtn) sendBtn.addEventListener('click', sendMessage);

  const input = document.getElementById('chatInput');
  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
    // Auto-resize textarea
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 120) + 'px';
    });
  }

  // Welcome message
  setTimeout(() => {
    const name = user?.name?.split(' ')[0] || 'do\'stim';
    appendMessage('ai', `Salom, **${name}**! 👋 Men sizning shaxsiy AI mentoringizman.\n\nBugun nima o'rganmoqchisiz? Yoki kelajak haqida gaplashaylikmi?`);
  }, 500);
});