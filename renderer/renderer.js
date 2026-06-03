const fs = require('fs');
const path = require('path');
const os = require('os');
const home = os.homedir();
const storageDir = path.join(home, '.jarvis-ascend');
const storageFile = path.join(storageDir, 'state.json');
const defaultState = {
  goals: [],
  habits: [],
  journal: '',
  journalEntries: [],
  theme: 'dark',
  xp: 0,
  level: 1,
  energy: 100,
  badges: [],
  quests: [
    { id: 'focus', title: 'Focus Sprint', description: 'Complete a 25-minute focus session with no distractions.', reward: 15, completed: false },
    { id: 'meditate', title: 'Morning Meditation', description: 'Do a short meditation ritual to calm and center your mind.', reward: 12, completed: false },
    { id: 'read', title: 'Knowledge Boost', description: 'Read or watch a learning session for 20 minutes.', reward: 10, completed: false }
  ]
};
let state = { ...defaultState };

// theme/settings persisted
state.themeSettings = state.themeSettings || { accent: '#38bdf8', uiScale: 1.3, cardRadius: 22, bgPreset: 'dark' };

// allow the customizer UI to apply settings into the running state
window.applyCustomizerState = function(settings){
  if(!settings) return;
  state.themeSettings = Object.assign({}, state.themeSettings, settings);
  // apply to DOM
  if(settings.accent) document.documentElement.style.setProperty('--accent', settings.accent);
  if(settings.uiScale) document.documentElement.style.setProperty('--ui-scale', settings.uiScale);
  if(settings.cardRadius) document.documentElement.style.setProperty('--radius', settings.cardRadius + 'px');
  if(settings.bgPreset){
    switch(settings.bgPreset){
      case 'light': document.documentElement.dataset.theme='light'; break;
      case 'organic': document.documentElement.style.setProperty('--bg','#f3efe6'); document.documentElement.style.setProperty('--fg','#08203a'); break;
      default: document.documentElement.dataset.theme='focus';
    }
  }
  saveState();
};

// Avatar defaults
state.avatar = state.avatar || { x: 40, y: 40, scale: 4, color: '#38bdf8', outfit: 0 };

function ensureStorage() {
  if (!fs.existsSync(storageDir)) {
    fs.mkdirSync(storageDir, { recursive: true });
  }
}

function loadState() {
  try {
    if (fs.existsSync(storageFile)) {
      const data = fs.readFileSync(storageFile, 'utf8');
      state = Object.assign({}, defaultState, JSON.parse(data));
      return;
    }
  } catch (error) {
    console.error('State load failed:', error);
  }
  const saved = localStorage.getItem('jarvis_state');
  if (saved) {
    try {
      state = Object.assign({}, defaultState, JSON.parse(saved));
    } catch (error) {
      console.error('Legacy state parse failed:', error);
    }
  }
}

function saveState() {
  try {
    ensureStorage();
    fs.writeFileSync(storageFile, JSON.stringify(state, null, 2), 'utf8');
  } catch (error) {
    console.error('State save failed:', error);
    localStorage.setItem('jarvis_state', JSON.stringify(state));
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  state.theme = theme;
  saveState();
}

function renderGoals() {
  const container = document.getElementById('goalsList');
  container.innerHTML = '';
  state.goals.forEach((goal, index) => {
    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.textContent = goal;
    const remove = document.createElement('button');
    remove.textContent = '×';
    remove.onclick = () => {
      state.goals.splice(index, 1);
      saveState();
      renderGoals();
    };
    chip.appendChild(remove);
    container.appendChild(chip);
  });
}

function renderHabits() {
  const container = document.getElementById('habitsList');
  container.innerHTML = '';
  state.habits.forEach((habit, index) => {
    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.textContent = habit;
    const remove = document.createElement('button');
    remove.textContent = '×';
    remove.onclick = () => {
      state.habits.splice(index, 1);
      saveState();
      renderHabits();
    };
    chip.appendChild(remove);
    container.appendChild(chip);
  });
}

function renderJournal() {
  document.getElementById('journalInput').value = state.journal;
}

function renderJournalEntries() {
  const container = document.getElementById('journalEntriesList');
  container.innerHTML = '';
  if (!state.journalEntries.length) {
    container.innerHTML = '<p style="color:#94a3b8;">No journal entries yet. Save one to build your ascension archive.</p>';
    return;
  }
  state.journalEntries.slice().reverse().forEach((entry) => {
    const card = document.createElement('div');
    card.style.marginBottom = '12px';
    card.style.padding = '14px';
    card.style.borderRadius = '18px';
    card.style.background = 'rgba(148, 163, 184, 0.08)';
    card.innerHTML = `<strong>${new Date(entry.createdAt).toLocaleString()}</strong><p style="margin:8px 0 0 0;">${entry.text}</p>`;
    container.appendChild(card);
  });
}

function renderTheme() {
  const select = document.getElementById('themeSelect');
  select.value = state.theme || 'dark';
  applyTheme(select.value);
}

function setStatus(message) {
  const statusEl = document.getElementById('statusBar');
  if (statusEl) statusEl.textContent = message;
}

function buildAssistantPrompt(userMessage) {
  const summary = [];
  if (state.goals.length) summary.push(`Goals: ${state.goals.join(', ')}`);
  if (state.habits.length) summary.push(`Habits: ${state.habits.join(', ')}`);
  if (state.journal) summary.push(`Latest journal note: ${state.journal.slice(0, 140)}${state.journal.length > 140 ? '...' : ''}`);

  return [
    {
      role: 'system',
      content: `You are Jarvis, a powerful assistant helping the user ascend across mind, body, and soul. Provide clear, creative, action-oriented advice inspired by the user's goals, habits, and journaling. Keep recommendations practical, with daily rituals and routines.`
    },
    {
      role: 'user',
      content: `${summary.join('\n')}

${userMessage}`
    }
  ];
}

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}

function getNextLevelXP(level) {
  return 100 + (level - 1) * 50;
}

function awardXP(amount) {
  state.xp += amount;
  let leveled = false;
  state.xp += 0; // ensure numeric
  while (state.xp >= getNextLevelXP(state.level)) {
    state.xp -= getNextLevelXP(state.level);
    state.level += 1;
    leveled = true;
  }
  if (leveled) {
    setStatus(`Level up! You are now level ${state.level}. Keep ascending.`);
  }
  // persist and update visuals
  saveState();
  renderBadges();
}

function renderRPG() {
  document.getElementById('levelValue').textContent = state.level;
  document.getElementById('xpValue').textContent = state.xp;
  document.getElementById('energyValue').textContent = state.energy;

  const questList = document.getElementById('questList');
  questList.innerHTML = '';
  state.quests.forEach((quest) => {
    const questCard = document.createElement('div');
    questCard.className = 'quest-card';
    questCard.style.marginBottom = '12px';
    questCard.style.padding = '10px';
    questCard.style.border = '1px solid rgba(148,163,184,0.06)';
    questCard.style.display = 'flex';
    questCard.style.justifyContent = 'space-between';
    questCard.style.alignItems = 'center';
    if (quest.completed) questCard.classList.add('completed');

    const left = document.createElement('div');
    left.innerHTML = `<strong>${quest.title}</strong><p style="margin:8px 0 0 0; color:#cbd5e1;">${quest.description}</p>`;
    const btn = document.createElement('button');
    btn.textContent = quest.completed ? 'Done' : 'Complete';
    if (quest.completed) btn.disabled = true;
    btn.addEventListener('click', () => completeQuest(quest.id, questCard));

    questCard.appendChild(left);
    questCard.appendChild(btn);
    questList.appendChild(questCard);
  });
}

// --- Avatar rendering ---
const avatarPalettes = [
  { name: 'Base', pixels: [
    // 8x8 simple body: 0 empty, 1 body, 2 skin
    0,0,1,1,1,1,0,0,
    0,1,1,1,1,1,1,0,
    0,1,2,2,2,2,1,0,
    0,1,2,2,2,2,1,0,
    0,1,1,1,1,1,1,0,
    0,1,1,1,1,1,1,0,
    0,0,1,1,1,1,0,0,
    0,0,0,1,1,0,0,0
  ]},
  { name: 'Hood', pixels: [
    0,0,1,1,1,1,0,0,
    0,1,3,3,3,3,1,0,
    0,1,2,2,2,2,1,0,
    0,1,2,2,2,2,1,0,
    0,1,1,1,1,1,1,0,
    0,1,1,1,1,1,1,0,
    0,0,1,1,1,1,0,0,
    0,0,0,1,1,0,0,0
  ]},
  { name: 'Cape', pixels: [
    0,0,1,1,1,1,0,0,
    0,1,1,1,1,1,1,0,
    0,1,2,2,2,2,1,0,
    0,1,4,1,1,4,1,0,
    0,1,4,1,1,4,1,0,
    0,1,1,1,1,1,1,0,
    0,0,1,1,1,1,0,0,
    0,0,0,1,1,0,0,0
  ]}
];

function drawAvatar() {
  const canvas = document.getElementById('avatarCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const s = state.avatar.scale || 4;
  const offsetX = state.avatar.x;
  const offsetY = state.avatar.y;
  const outfit = avatarPalettes[state.avatar.outfit] || avatarPalettes[0];
  for (let y=0;y<8;y++){
    for (let x=0;x<8;x++){
      const v = outfit.pixels[y*8+x];
      if (v===0) continue;
      let color = '#222';
      if (v===1) color = state.avatar.color; // body
      if (v===2) color = '#f1c27d'; // skin
      if (v===3) color = '#0f172a'; // hood dark
      if (v===4) color = '#7c3aed'; // cape accent
      ctx.fillStyle = color;
      ctx.fillRect(offsetX + x*s, offsetY + y*s, s, s);
    }
  }
}

function renderAvatarUI() {
  const select = document.getElementById('outfitSelect');
  if (select) select.value = (state.avatar.outfit||0).toString();
  const color = document.getElementById('avatarColor');
  if (color) color.value = state.avatar.color || '#38bdf8';
  drawAvatar();
}

function randomizeAvatar() {
  state.avatar.color = '#'+Math.floor(Math.random()*16777215).toString(16).padStart(6,'0');
  state.avatar.outfit = Math.floor(Math.random()*avatarPalettes.length);
  saveState();
  renderAvatarUI();
}

function wireAvatarEvents() {
  const select = document.getElementById('outfitSelect');
  const color = document.getElementById('avatarColor');
  const randomBtn = document.getElementById('randomizeAvatar');
  const saveBtn = document.getElementById('saveAvatar');
  const canvas = document.getElementById('avatarCanvas');
  if (select) select.addEventListener('change', (e)=>{ state.avatar.outfit = parseInt(e.target.value); saveState(); drawAvatar(); });
  if (color) color.addEventListener('change', (e)=>{ state.avatar.color = e.target.value; saveState(); drawAvatar(); });
  if (randomBtn) randomBtn.addEventListener('click', randomizeAvatar);
  if (saveBtn) saveBtn.addEventListener('click', ()=>{ saveState(); setStatus('Avatar saved to your ascension profile.'); renderBadges(); });
  // drag to move
  let dragging=false; let startX=0, startY=0;
  canvas.addEventListener('pointerdown',(e)=>{ dragging=true; startX=e.offsetX; startY=e.offsetY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove',(e)=>{ if(!dragging) return; const dx=e.offsetX-startX; const dy=e.offsetY-startY; state.avatar.x = Math.max(0, Math.min(canvas.width-8*state.avatar.scale, state.avatar.x+dx)); state.avatar.y = Math.max(0, Math.min(canvas.height-8*state.avatar.scale, state.avatar.y+dy)); startX=e.offsetX; startY=e.offsetY; drawAvatar(); });
  canvas.addEventListener('pointerup',(e)=>{ dragging=false; saveState(); canvas.releasePointerCapture && canvas.releasePointerCapture(e.pointerId); });
}

function completeQuest(id) {
  const quest = state.quests.find((item) => item.id === id);
  if (!quest || quest.completed) return;
  if (state.energy < 10) {
    setStatus('Low energy. Rest before completing that quest.');
    return;
  }
  quest.completed = true;
  awardXP(quest.reward);
  state.energy = Math.max(0, state.energy - 10);
  const badgeName = `Completed ${quest.title}`;
  state.badges.push(badgeName);
  saveState();
  // animate the quest card and show badge pop
  setStatus(`Quest completed: ${quest.title}. Earned ${quest.reward} XP.`);
  renderRPG();
  showBadgeAnimation(badgeName);
}

function renderBadges() {
  const container = document.getElementById('badgeList');
  if (!container) return;
  container.innerHTML = '';
  state.badges.slice().reverse().forEach((b) => {
    const el = document.createElement('div');
    el.className = 'badge';
    el.textContent = b;
    container.appendChild(el);
  });
}

function showBadgeAnimation(badgeName) {
  const container = document.getElementById('badgeList');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'badge';
  el.textContent = badgeName;
  // prepend animated badge
  container.insertBefore(el, container.firstChild);
  // remove after a while to avoid duplicates if already present
  setTimeout(() => {
    // keep persistent badges rendered via renderBadges; simply refresh
    renderBadges();
  }, 900);

function rest() {
  state.energy = Math.min(100, state.energy + 20);
  saveState();
  renderRPG();
  setStatus('Rested in the Ascension Room. Energy restored.');
}

function hasNeuralVoice() {
  return document.getElementById('neuralTts')?.checked;
}

async function playNeuralSpeech(text) {
  try {
    const response = await fetch('http://localhost:3000/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || 'TTS request failed');
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const player = document.getElementById('neuralPlayer');
    player.style.display = 'block';
    player.src = url;
    await player.play();
  } catch (error) {
    console.error('Neural TTS failed:', error);
    setStatus('Neural voice failed. Falling back to browser TTS.');
    speak(text);
  }
}

function arrayBufferToBase64(buffer) {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return window.btoa(binary);
}

// Avatar animation: simple idle bob and 2-frame swap for subtle motion
let avatarAnimInterval = null;
let avatarFrame = 0;
function startAvatarAnimation() {
  if (avatarAnimInterval) return;
  avatarAnimInterval = setInterval(() => {
    avatarFrame = (avatarFrame + 1) % 2;
    // subtle bob: shift y by +/-1 on alternate frame
    const baseY = state.avatar.y || 40;
    state.avatar.y = baseY + (avatarFrame === 0 ? -1 : 1);
    drawAvatar();
  }, 700);
}

function stopAvatarAnimation() {
  if (!avatarAnimInterval) return;
  clearInterval(avatarAnimInterval);
  avatarAnimInterval = null;
}

// Keyboard movement for avatar
window.addEventListener('keydown', (e) => {
  const step = 4;
  if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  if (e.key === 'ArrowUp') state.avatar.y = Math.max(0, state.avatar.y - step);
  if (e.key === 'ArrowDown') state.avatar.y = Math.min(160 - 8*state.avatar.scale, state.avatar.y + step);
  if (e.key === 'ArrowLeft') state.avatar.x = Math.max(0, state.avatar.x - step);
  if (e.key === 'ArrowRight') state.avatar.x = Math.min(160 - 8*state.avatar.scale, state.avatar.x + step);
  saveState();
  drawAvatar();
});

async function recordNeuralVoice() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    alert('Microphone access is not supported in this environment.');
    return;
  }
  const recordButton = document.getElementById('recordVoice');
  recordButton.disabled = true;
  setStatus('Recording voice. Speak now...');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const recorder = new MediaRecorder(stream);
  const chunks = [];
  recorder.ondataavailable = (event) => chunks.push(event.data);
  recorder.onstop = async () => {
    const blob = new Blob(chunks, { type: 'audio/webm' });
    const buffer = await blob.arrayBuffer();
    const b64 = arrayBufferToBase64(buffer);
    setStatus('Transcribing voice to text...');
    try {
      const resp = await fetch('http://localhost:3000/api/stt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioBase64: b64 })
      });
      const data = await resp.json();
      document.getElementById('message').value = data.text || data.transcription || '';
      setStatus('Voice transcribed. Edit or send your message.');
    } catch (error) {
      console.error(error);
      setStatus('Voice transcription failed.');
    }
    stream.getTracks().forEach((track) => track.stop());
    recordButton.disabled = false;
  };
  recorder.start();
  setTimeout(() => recorder.stop(), 4000);
}

function setupVoiceButtons() {
  document.getElementById('voice').addEventListener('click', enableVoice);
  document.getElementById('recordVoice').addEventListener('click', recordNeuralVoice);
}

async function executeAssistant(message) {
  const responseEl = document.getElementById('response');
  responseEl.textContent = 'Thinking...';
  setStatus('Requesting a fresh plan from Jarvis...');
  try {
    const messages = buildAssistantPrompt(message);
    const r = await fetch('http://localhost:3000/api/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages })
    });
    const data = await r.json();
    const text = data?.choices?.[0]?.message?.content || JSON.stringify(data, null, 2);
    responseEl.textContent = text;
    if (document.getElementById('tts').checked) {
      if (hasNeuralVoice()) {
        await playNeuralSpeech(text);
      } else {
        speak(text);
      }
    }
    awardXP(10);
    renderRPG();
    setStatus('Jarvis delivered a plan. Earned 10 XP for a completed session.');
  } catch (error) {
    responseEl.textContent = 'Error: ' + error.message;
    setStatus('Assistant request failed. Make sure the server is running.');
  }
}

function quickAction(action) {
  const prompts = {
    daily: 'Create a daily ascend routine that balances focus, movement, recovery, and self-reflection.',
    focus: 'Create a 60-minute focus sprint with preparation, energy management, and a follow-up ritual.',
    reset: 'Provide a mental reset ritual for calm, clarity, and emotional grounding.',
    learn: 'Design a fast skill-growth path for mastery in one subject over the next 30 days.'
  };
  document.getElementById('message').value = prompts[action] || '';
  executeAssistant(prompts[action]);
}

function wireEvents() {
  document.getElementById('addGoal').addEventListener('click', () => {
    const input = document.getElementById('goalInput');
    const value = input.value.trim();
    if (!value) return;
    state.goals.push(value);
    input.value = '';
    awardXP(5);
    saveState();
    renderGoals();
    renderRPG();
    setStatus('Goal added. Jarvis can use it for more targeted coaching.');
  });

  document.getElementById('addHabit').addEventListener('click', () => {
    const input = document.getElementById('habitInput');
    const value = input.value.trim();
    if (!value) return;
    state.habits.push(value);
    input.value = '';
    awardXP(5);
    saveState();
    renderHabits();
    renderRPG();
    setStatus('Habit added. Your Ascension Room is leveling up.');
  });

  document.getElementById('saveJournal').addEventListener('click', () => {
    const journalText = document.getElementById('journalInput').value.trim();
    state.journal = journalText;
    if (journalText) {
      state.journalEntries.push({ text: journalText, createdAt: new Date().toISOString() });
    }
    awardXP(8);
    saveState();
    renderJournalEntries();
    renderRPG();
    setStatus('Journal entry saved and archived to support broader ascension coaching.');
  });

  document.getElementById('themeSelect').addEventListener('change', (event) => {
    applyTheme(event.target.value);
    setStatus('Theme saved. The interface now reflects your preference.');
  });

  document.getElementById('send').addEventListener('click', () => {
    const message = document.getElementById('message').value.trim();
    if (!message) return;
    executeAssistant(message);
  });

  document.getElementById('restButton').addEventListener('click', rest);
  document.querySelectorAll('.quick').forEach((button) => {
    button.addEventListener('click', () => quickAction(button.dataset.action));
  });
  setupVoiceButtons();
  wireAvatarEvents();
}

function init() {
  loadState();
  // apply any saved theme/customizer settings early
  try{ if(window.applyCustomizerState) window.applyCustomizerState(state.themeSettings); }catch(e){}
  renderGoals();
  renderHabits();
  renderJournal();
  renderJournalEntries();
  renderRPG();
  renderTheme();
  wireEvents();
  setStatus('Your Jarvis board is ready. Add goals, log habits, then ask for a plan.');
  renderAvatarUI();
  // start a simple avatar idle animation loop
  startAvatarAnimation();

  // register service worker for PWA
  try{
    if('serviceWorker' in navigator){
      navigator.serviceWorker.register('sw.js').then(()=>console.log('SW registered')).catch(()=>{});
    }
  }catch(e){}
}

init();
