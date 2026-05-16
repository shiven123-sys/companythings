const $ = (sel, el=document) => el.querySelector(sel);
const $$ = (sel, el=document) => Array.from(el.querySelectorAll(sel));

const xpFill = $('#xpFill');
const xpValue = $('#xpValue');
const consoleBody = $('#consoleBody');
const mapGrid = $('#mapGrid');

let questStarted = false;
let xp = 120;
const XP_MAX = 1000;

const skillData = [
  { name: 'Artificial Intelligence', level: 95 },
  { name: 'Machine Learning', level: 88 },
  { name: 'NLP / Transformers', level: 90 },
  { name: 'Python', level: 92 },
  { name: 'Full Stack Development', level: 86 },
  { name: 'React.js', level: 84 },
  { name: 'TensorFlow', level: 82 },
  { name: 'SQL + DBMS', level: 80 },
  { name: 'Data Science Basics', level: 86 },
  { name: 'DSA', level: 78 },
  { name: 'Docker', level: 70 },
  { name: 'Kubernetes + AWS basics', level: 68 }
];

const projectTimeline = [
  {
    when: 'AI / NLP Chat Systems',
    title: 'BeyondChats — Company Chatbot',
    desc: 'Built AI/NLP chat systems for an internal company use-case with practical conversational flows.'
  },
  {
    when: 'College Project',
    title: 'Signature Verification (Python)',
    desc: 'Implemented signature verification using Python libraries; focused on reliability and performance.'
  },
  {
    when: 'Hackathon / Real use',
    title: 'Smart AI Resume Scanner',
    desc: 'Created a smart resume scanning experience to extract and summarize relevant information from resumes.'
  },
  {
    when: 'AI Assistants',
    title: 'Virtual Assistant',
    desc: 'Developed virtual assistant components to support intelligent responses and workflow automation.'
  }
];

const expTimeline = [
  {
    when: 'Jan 2023 — Mar 2024',
    title: 'Web Developer Intern — Pantech AI Solutions',
    desc: 'Developed responsive full-stack applications using React.js, Node.js, MongoDB, and Python.'
  },
  {
    when: 'May 2023 — Aug 2023',
    title: 'Frontend Developer Intern — Accenture Forage (Forage)',
    desc: 'Designed dashboards using React.js and Figma; focused on UI clarity, speed, and user experience.'
  }
];

function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }

function setXp(nextXp){
  xp = clamp(nextXp, 0, XP_MAX);
  const pct = Math.round((xp / XP_MAX) * 100);

  // XP pulse hook
  xpFill.classList.remove('xpPulse');
  // Trigger reflow so animation reliably restarts
  void xpFill.offsetWidth;
  xpFill.style.width = `${pct}%`;
  xpValue.textContent = String(xp);
  xpFill.classList.add('xpPulse');
}


function logLine(text, tone='info'){
  const line = document.createElement('div');
  const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Clear and rebuild with typing effect
  const toneEl = document.createElement('span');
  toneEl.className = `tone tone--${tone}`;
  toneEl.textContent = '';

  line.appendChild(document.createElement('span')).style.opacity = '.55';
  line.children[0].textContent = `[${stamp}]`;
  line.appendChild(document.createTextNode(' '));
  line.appendChild(toneEl);

  consoleBody.appendChild(line);
  consoleBody.scrollTop = consoleBody.scrollHeight;

  const fullText = String(text);
  let idx = 0;

  // Reduce CPU: cap max characters typed per log if needed
  const maxChars = Math.max(280, fullText.length);
  const target = fullText.slice(0, maxChars);

  const interval = setInterval(() => {
    idx++;
    toneEl.textContent = target.slice(0, idx);
    consoleBody.scrollTop = consoleBody.scrollHeight;

    if (idx >= target.length) clearInterval(interval);
  }, 12);
}


function escapeHtml(str){
  return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'<','>':'>','"':'"',"'":'&#039;'}[c]));
}

function renderSkills(){
  const grid = $('#skillsGrid');
  grid.innerHTML = '';
  skillData.forEach((s, i) => {
    const el = document.createElement('div');
    el.className = 'skill';
    // Used by CSS for staggered entrance animations
    el.style.setProperty('--i', String(i));

    el.innerHTML = `
      <div class="skill__top">
        <div class="skill__name">${s.name}</div>
        <div class="skill__lvl">LVL ${s.level}</div>
      </div>
      <div class="skill__bar"><div class="skill__fill" style="width:${s.level}%;"></div></div>
    `;
    grid.appendChild(el);
  });
}


function renderTimeline(containerId, items){
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  items.forEach((item, i) => {
    const el = document.createElement('div');
    el.className = 't-item';
    // Used by CSS for staggered entrance animations
    el.style.setProperty('--i', String(i));

    el.innerHTML = `
      <div class="t-item__when">${escapeHtml(item.when)}</div>
      <div class="t-item__title">${escapeHtml(item.title)}</div>
      <div class="t-item__desc">${escapeHtml(item.desc)}</div>
    `;
    container.appendChild(el);
  });
}


function activateTab(tabKey){
  const tabs = $$('.tab');
  const panels = $$('.tab-panel');

  tabs.forEach(t => {
    const active = t.dataset.tab === tabKey;
    t.classList.toggle('tab--active', active);
    t.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  panels.forEach(p => {
    const active = p.id === `tab-${tabKey}`;
    p.classList.toggle('tab-panel--active', active);

    if (active) {
      // replay tab entrance animation
      p.classList.remove('tab-panel--animate');
      void p.offsetWidth;
      p.classList.add('tab-panel--animate');

      // stagger animations for inner cards/timeline
      const innerCards = p.querySelectorAll('.card, .skill, .t-item');
      innerCards.forEach((el) => {
        el.classList.remove('card--animateOnce');
        void el.offsetWidth;
        el.classList.add('card--animateOnce');
      });
    } else {
      p.classList.remove('tab-panel--animate');
    }
  });

  if(tabKey) logLine(`Switched to: ${tabKey.toUpperCase()}`, 'good');
}



function collectXp(){
  const bonus = questStarted ? 85 : 35;
  setXp(xp + bonus);
  logLine(questStarted ? `XP collected (+${bonus}) — quest progressing!` : `You found a small item (+${bonus}). Start the quest for bigger XP.`, questStarted ? 'good' : 'warn');

  const glow = $('#avatarGlow');
  glow.style.opacity = '1';
  glow.style.transition = 'opacity .2s ease';
  glow.style.opacity = '0.95';
  setTimeout(() => { glow.style.opacity = '0.8'; }, 350);

  // Avatar ring extra pulse hook
  const ring = document.querySelector('.avatar__ring');
  if (ring) {
    ring.classList.remove('avatar__ring--pulse');
    void ring.offsetWidth;
    ring.classList.add('avatar__ring--pulse');
  }
}


function startQuest(){
  if(questStarted) {
    logLine('Quest already started. Keep collecting XP!', 'info');
    return;
  }
  questStarted = true;
  setXp(xp + 60);
  logLine('Quest started ✅ Objective: Explore, learn, and collect skills XP!', 'good');
  $('#btnStart').textContent = '🎮 Quest Started';
}

function setMapNodeActive(label){
  $$('.node').forEach(n => {
    const active = n.dataset.quest === label;
    n.classList.toggle('node--active', active);

    if (active) {
      n.classList.remove('node--lockOn');
      void n.offsetWidth;
      n.classList.add('node--lockOn');
    } else {
      n.classList.remove('node--lockOn');
    }
  });
}


function handleMapNode(label){
  setMapNodeActive(label);

  const mapMessages = {
    'AI & NLP': 'Target acquired: Recommendation engines, AI assistants, and NLP pipelines.',
    'Full Stack': 'Stack synced: React • Node.js • MongoDB • Python.',
    'Cloud': 'Cloud path unlocked: AWS basics & production-ready mindset.',
    'DSA & DBMS': 'Core strength trained: DSA, DBMS, and OOP fundamentals.',
    'React': 'UI system engaged: dashboards, responsive apps, and clean components.',
    'Python': 'Back-end engines online: automation, data handling, and AI workflows.'
  };

  const msg = mapMessages[label] || 'Exploring...';
  logLine(msg, 'info');
  if(questStarted) setXp(xp + 20);
}

function initConsole(){
  consoleBody.innerHTML = '';
  logLine('Booting gaming portfolio...', 'info');
  logLine('Tip: Press Q to start quest, X to collect XP.', 'warn');
  logLine('Switch tabs to read About, Skills, Projects, Experience, and Certifications.', 'info');
}

function init(){
  renderSkills();
  renderTimeline('projectsTimeline', projectTimeline);
  renderTimeline('experienceTimeline', expTimeline);
  setXp(xp);
  initConsole();

  $('#btnStart').addEventListener('click', startQuest);
  $('#btnCollect').addEventListener('click', collectXp);

  $$('.tab').forEach(tab => {
    tab.addEventListener('click', () => activateTab(tab.dataset.tab));
  });

  $$('.node').forEach(node => {
    node.addEventListener('click', () => handleMapNode(node.dataset.quest));
  });

  document.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if(k === 'q') startQuest();
    if(k === 'x') collectXp();

    if(k === '1') activateTab('about');
    if(k === '2') activateTab('skills');
    if(k === '3') activateTab('projects');
    if(k === '4') activateTab('experience');
    if(k === '5') activateTab('achievements');
  });
}

init();

// Tone styling (added via inline classes to avoid touching CSS file too much)
const style = document.createElement('style');
style.textContent = `
  .tone{font-weight:700}
  .tone--good{color:rgba(40,240,165,.95)}
  .tone--warn{color:rgba(255,204,102,.95)}
`;
document.head.appendChild(style);

