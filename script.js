/* ============================================================
   Monster Battle English — Game Logic
   Pure vanilla JS, no external dependencies
   ============================================================ */

// ==================== VOCABULARY DATA ====================
const VOCABULARY = {
  animals: [
    { word: 'Dog', emoji: '🐕' },
    { word: 'Cat', emoji: '🐈' },
    { word: 'Lion', emoji: '🦁' },
    { word: 'Monkey', emoji: '🐒' },
    { word: 'Elephant', emoji: '🐘' },
    { word: 'Bird', emoji: '🐦' }
  ],
  food: [
    { word: 'Apple', emoji: '🍎' },
    { word: 'Banana', emoji: '🍌' },
    { word: 'Milk', emoji: '🥛' },
    { word: 'Bread', emoji: '🍞' },
    { word: 'Cake', emoji: '🎂' },
    { word: 'Orange', emoji: '🍊' }
  ],
  colors: [
    { word: 'Red', emoji: '🔴' },
    { word: 'Blue', emoji: '🔵' },
    { word: 'Green', emoji: '🟢' },
    { word: 'Yellow', emoji: '🟡' },
    { word: 'Black', emoji: '⚫' },
    { word: 'White', emoji: '⚪' }
  ],
  numbers: [
    { word: 'One', emoji: '1️⃣' },
    { word: 'Two', emoji: '2️⃣' },
    { word: 'Three', emoji: '3️⃣' },
    { word: 'Four', emoji: '4️⃣' },
    { word: 'Five', emoji: '5️⃣' },
    { word: 'Six', emoji: '6️⃣' }
  ],
  objects: [
    { word: 'Car', emoji: '🚗' },
    { word: 'House', emoji: '🏠' },
    { word: 'Book', emoji: '📖' },
    { word: 'Chair', emoji: '🪑' },
    { word: 'Ball', emoji: '⚽' },
    { word: 'Phone', emoji: '📱' }
  ]
};

const LEVELS = [
  { id: 1, name: 'Animals', category: 'animals' },
  { id: 2, name: 'Food', category: 'food' },
  { id: 3, name: 'Colors', category: 'colors' },
  { id: 4, name: 'Numbers', category: 'numbers' },
  { id: 5, name: 'Objects', category: 'objects' }
];

// ==================== ENEMY MONSTERS ====================
const ENEMY_MONSTERS = [
  { name: 'Slime',       emoji: '🟢', baseHp: 30,  attack: 8,  minLevel: 1 },
  { name: 'Mushroom',    emoji: '🍄', baseHp: 35,  attack: 9,  minLevel: 1 },
  { name: 'Fire Dragon', emoji: '🐉', baseHp: 50,  attack: 12, minLevel: 2 },
  { name: 'Rock Turtle', emoji: '🐢', baseHp: 60,  attack: 10, minLevel: 2 },
  { name: 'Ghost Bat',   emoji: '🦇', baseHp: 45,  attack: 14, minLevel: 3 },
  { name: 'Ice Wolf',    emoji: '🐺', baseHp: 55,  attack: 15, minLevel: 3 },
  { name: 'Thunder Cat', emoji: '🐱', baseHp: 50,  attack: 16, minLevel: 3 },
  { name: 'Shadow Fox',  emoji: '🦊', baseHp: 65,  attack: 18, minLevel: 4 },
  { name: 'Crystal Golem', emoji: '💎', baseHp: 75, attack: 17, minLevel: 4 },
  { name: 'Storm Phoenix', emoji: '🔥', baseHp: 80, attack: 20, minLevel: 5 },
  { name: 'Dark Knight', emoji: '🛡️', baseHp: 90,  attack: 22, minLevel: 5 },
  { name: 'Cosmic Serpent', emoji: '🐍', baseHp: 100, attack: 25, minLevel: 5 }
];

// ==================== PLAYER MONSTERS (unlockable) ====================
const PLAYER_MONSTERS = [
  { id: 'buddy',  name: 'Buddy',  emoji: '🐶', unlockXP: 0 },
  { id: 'sparky', name: 'Sparky', emoji: '⚡', unlockXP: 80 },
  { id: 'fluffy', name: 'Fluffy', emoji: '🐰', unlockXP: 160 },
  { id: 'rocco',  name: 'Rocco',  emoji: '🦖', unlockXP: 280 },
  { id: 'luna',   name: 'Luna',   emoji: '🦄', unlockXP: 420 },
  { id: 'blaze',  name: 'Blaze',  emoji: '🐲', unlockXP: 600 }
];

// ==================== ACHIEVEMENTS ====================
const ACHIEVEMENTS = [
  { id: 'first_win',    title: 'First Victory!',        check: (s) => s.totalWins >= 1 },
  { id: 'combo_3',      title: '3x Combo Master!',      check: (s) => s.maxCombo >= 3 },
  { id: 'combo_5',      title: '5x Combo Legend!',      check: (s) => s.maxCombo >= 5 },
  { id: 'level_2',      title: 'Food Explorer!',        check: (s) => s.highestLevel >= 2 },
  { id: 'level_5',      title: 'English Champion!',     check: (s) => s.highestLevel >= 5 },
  { id: 'wins_10',      title: 'Monster Hunter!',       check: (s) => s.totalWins >= 10 },
  { id: 'score_500',    title: 'Score Star!',           check: (s) => s.highScore >= 500 },
  { id: 'coins_100',    title: 'Coin Collector!',       check: (s) => s.totalCoins >= 100 }
];

// ==================== AUDIO ENGINE (Web Audio API) ====================
const AudioEngine = (() => {
  let ctx = null;

  function getCtx() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', volume = 0.3, ramp = true) {
    try {
      const ac = getCtx();
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      gain.gain.setValueAtTime(volume, ac.currentTime);
      if (ramp) {
        gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
      }
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(ac.currentTime);
      osc.stop(ac.currentTime + duration);
    } catch (_) { /* audio unavailable */ }
  }

  return {
    correct() {
      playTone(523, 0.12, 'sine', 0.25);
      setTimeout(() => playTone(659, 0.12, 'sine', 0.25), 80);
      setTimeout(() => playTone(784, 0.2, 'sine', 0.3), 160);
    },
    wrong() {
      playTone(200, 0.15, 'sawtooth', 0.2);
      setTimeout(() => playTone(150, 0.25, 'sawtooth', 0.2), 100);
    },
    attack() {
      playTone(300, 0.08, 'square', 0.15);
      setTimeout(() => playTone(180, 0.1, 'square', 0.12), 60);
    },
    victory() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((n, i) => setTimeout(() => playTone(n, 0.25, 'sine', 0.3), i * 120));
    },
    defeat() {
      playTone(400, 0.2, 'sine', 0.2);
      setTimeout(() => playTone(300, 0.3, 'sine', 0.2), 150);
      setTimeout(() => playTone(200, 0.4, 'sine', 0.15), 300);
    },
    unlock() {
      playTone(440, 0.1, 'sine', 0.25);
      setTimeout(() => playTone(554, 0.1, 'sine', 0.25), 100);
      setTimeout(() => playTone(659, 0.1, 'sine', 0.25), 200);
      setTimeout(() => playTone(880, 0.3, 'sine', 0.3), 300);
    },
    menuSelect() {
      playTone(440, 0.1, 'sine', 0.2);
      setTimeout(() => playTone(550, 0.15, 'sine', 0.2), 80);
    }
  };
})();

// ==================== SAVE SYSTEM ====================
const SAVE_KEY = 'monsterBattleEnglish_save';

function defaultSave() {
  return {
    xp: 0,
    coins: 0,
    highScore: 0,
    highestLevel: 1,
    totalWins: 0,
    totalCoins: 0,
    maxCombo: 0,
    unlockedMonsters: ['buddy'],
    achievements: [],
    activeMonster: 'buddy'
  };
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return { ...defaultSave(), ...JSON.parse(raw) };
  } catch (_) { /* corrupt save */ }
  return defaultSave();
}

function writeSave(data) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (_) { /* storage full */ }
}

// ==================== GAME STATE ====================
const save = loadSave();

const game = {
  screen: 'start',
  level: 1,
  round: 1,
  score: 0,
  combo: 0,
  playerHp: 100,
  playerMaxHp: 100,
  enemy: null,
  enemyHp: 0,
  enemyMaxHp: 0,
  currentQuestion: null,
  isAnimating: false,
  sessionWins: 0
};

// ==================== DOM REFERENCES ====================
const $ = (sel) => document.querySelector(sel);

const dom = {
  startScreen: $('#start-screen'),
  battleScreen: $('#battle-screen'),
  playBtn: $('#play-btn'),
  savedLevel: $('#saved-level'),
  savedCoins: $('#saved-coins'),
  savedXp: $('#saved-xp'),
  roundNum: $('#round-num'),
  scoreNum: $('#score-num'),
  levelBadge: $('#level-badge'),
  xpText: $('#xp-text'),
  xpBarFill: $('#xp-bar-fill'),
  comboDisplay: $('#combo-display'),
  comboCount: $('#combo-count'),
  playerMonsterName: $('#player-monster-name'),
  playerHpText: $('#player-hp-text'),
  playerHpFill: $('#player-hp-fill'),
  playerMonster: $('#player-monster'),
  enemyName: $('#enemy-name'),
  enemyHpText: $('#enemy-hp-text'),
  enemyHpFill: $('#enemy-hp-fill'),
  enemyMonster: $('#enemy-monster'),
  arena: document.querySelector('.arena'),
  damageLayer: $('#damage-layer'),
  questionEmoji: $('#question-emoji'),
  optionsGrid: $('#options-grid'),
  victoryOverlay: $('#victory-overlay'),
  victoryEnemyName: $('#victory-enemy-name'),
  victoryCoins: $('#victory-coins'),
  victoryXp: $('#victory-xp'),
  nextMonsterBtn: $('#next-monster-btn'),
  defeatOverlay: $('#defeat-overlay'),
  defeatScore: $('#defeat-score'),
  playAgainBtn: $('#play-again-btn'),
  achievementPopup: $('#achievement-popup'),
  achievementText: $('#achievement-text'),
  unlockPopup: $('#unlock-popup'),
  unlockEmoji: $('#unlock-emoji'),
  unlockName: $('#unlock-name')
};

// ==================== UTILITY ====================
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function xpForNextLevel() {
  return 100 + (save.highestLevel - 1) * 50;
}

function getActivePlayerMonster() {
  return PLAYER_MONSTERS.find((m) => m.id === save.activeMonster) || PLAYER_MONSTERS[0];
}

function getEnemiesForLevel(level) {
  return ENEMY_MONSTERS.filter((m) => m.minLevel <= level);
}

function scaleEnemyHp(baseHp, level) {
  return Math.round(baseHp * (1 + (level - 1) * 0.25));
}

function scaleEnemyAttack(attack, level) {
  return Math.round(attack * (1 + (level - 1) * 0.15));
}

// ==================== UI UPDATES ====================
function showScreen(name) {
  dom.startScreen.classList.toggle('active', name === 'start');
  dom.battleScreen.classList.toggle('active', name === 'battle');
  game.screen = name;
}

function updateStartStats() {
  dom.savedLevel.textContent = save.highestLevel;
  dom.savedCoins.textContent = save.coins;
  dom.savedXp.textContent = save.xp;
}

function updateHud() {
  const lvl = LEVELS[game.level - 1];
  dom.roundNum.textContent = game.round;
  dom.scoreNum.textContent = game.score;
  dom.levelBadge.textContent = `Level ${game.level} — ${lvl.name}`;

  const xpNeeded = xpForNextLevel();
  const xpInLevel = save.xp % xpNeeded;
  dom.xpText.textContent = `${xpInLevel} / ${xpNeeded}`;
  dom.xpBarFill.style.width = `${(xpInLevel / xpNeeded) * 100}%`;

  const pm = getActivePlayerMonster();
  dom.playerMonsterName.textContent = pm.name;
  dom.playerMonster.textContent = pm.emoji;

  updateHpBars();
  updateCombo();
}

function updateHpBars() {
  const playerPct = Math.max(0, (game.playerHp / game.playerMaxHp) * 100);
  const enemyPct = Math.max(0, (game.enemyHp / game.enemyMaxHp) * 100);

  dom.playerHpFill.style.width = `${playerPct}%`;
  dom.enemyHpFill.style.width = `${enemyPct}%`;
  dom.playerHpText.textContent = `${Math.max(0, game.playerHp)}/${game.playerMaxHp}`;
  dom.enemyHpText.textContent = `${Math.max(0, game.enemyHp)}/${game.enemyMaxHp}`;
}

function updateCombo() {
  if (game.combo >= 2) {
    dom.comboDisplay.classList.remove('hidden');
    dom.comboCount.textContent = game.combo;
    dom.comboDisplay.style.animation = 'none';
    void dom.comboDisplay.offsetWidth;
    dom.comboDisplay.style.animation = '';
  } else {
    dom.comboDisplay.classList.add('hidden');
  }
}

// ==================== FLOATING NUMBERS ====================
function showFloatingDamage(text, type, parentEl) {
  const el = document.createElement('div');
  el.className = `floating-damage damage-${type}`;
  el.textContent = text;
  const rect = parentEl.getBoundingClientRect();
  const layerRect = dom.damageLayer.getBoundingClientRect();
  el.style.left = `${rect.left - layerRect.left + rect.width / 2 - 20}px`;
  el.style.top = `${rect.top - layerRect.top}px`;
  dom.damageLayer.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}

function showXpFloat(amount) {
  const el = document.createElement('div');
  el.className = 'floating-damage xp-float';
  el.textContent = `+${amount} XP`;
  dom.damageLayer.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}

// ==================== QUESTION SYSTEM ====================
function buildQuestion() {
  const category = LEVELS[game.level - 1].category;
  const pool = VOCABULARY[category];
  const correct = randomItem(pool);

  // Gather wrong answers from same category
  const wrongPool = pool.filter((w) => w.word !== correct.word);
  const wrongs = shuffle(wrongPool).slice(0, 3);

  const options = shuffle([correct, ...wrongs]);

  game.currentQuestion = { correct, options };
  renderQuestion();
}

function renderQuestion() {
  const { correct, options } = game.currentQuestion;
  dom.questionEmoji.textContent = correct.emoji;
  dom.questionEmoji.style.animation = 'none';
  void dom.questionEmoji.offsetWidth;
  dom.questionEmoji.style.animation = '';

  dom.optionsGrid.innerHTML = '';
  options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.type = 'button';
    btn.textContent = opt.word;
    btn.dataset.word = opt.word;
    btn.addEventListener('click', () => handleAnswer(opt.word, btn));
    dom.optionsGrid.appendChild(btn);
  });
}

// ==================== COMBAT ====================
function calcPlayerDamage() {
  const base = 12 + game.level * 2;
  const comboBonus = Math.min(game.combo, 5) * 3;
  return base + comboBonus;
}

function calcEnemyDamage() {
  if (!game.enemy) return 10;
  return scaleEnemyAttack(game.enemy.attack, game.level);
}

function calcXpReward() {
  const base = 10 + game.level * 3;
  const comboBonus = game.combo >= 2 ? game.combo * 2 : 0;
  return base + comboBonus;
}

function calcCoinReward() {
  return 5 + game.level * 3 + Math.floor(game.combo / 2) * 2;
}

async function handleAnswer(selectedWord, btn) {
  if (game.isAnimating) return;
  game.isAnimating = true;

  const buttons = dom.optionsGrid.querySelectorAll('.option-btn');
  buttons.forEach((b) => (b.disabled = true));

  const isCorrect = selectedWord === game.currentQuestion.correct.word;

  if (isCorrect) {
    btn.classList.add('correct');
    game.combo++;
    if (game.combo > save.maxCombo) save.maxCombo = game.combo;

    AudioEngine.correct();
    await playerAttack();
  } else {
    btn.classList.add('wrong');
    // Highlight correct answer
    buttons.forEach((b) => {
      if (b.dataset.word === game.currentQuestion.correct.word) b.classList.add('correct');
    });
    game.combo = 0;

    AudioEngine.wrong();
    await enemyAttack();
  }

  game.round++;
  updateHud();
  checkBattleEnd();
}

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function playerAttack() {
  const damage = calcPlayerDamage();
  dom.playerMonster.classList.add('attacking');
  AudioEngine.attack();
  await delay(200);

  game.enemyHp = Math.max(0, game.enemyHp - damage);
  updateHpBars();

  dom.enemyMonster.classList.add('hit');
  showFloatingDamage(`-${damage}`, 'enemy', dom.enemyMonster);

  const xpGain = calcXpReward();
  showXpFloat(xpGain);
  addXp(xpGain);

  const baseScore = 10 + game.level * 5;
  const comboScore = game.combo >= 2 ? game.combo * 5 : 0;
  game.score += baseScore + comboScore;

  await delay(400);
  dom.playerMonster.classList.remove('attacking');
  dom.enemyMonster.classList.remove('hit');
}

async function enemyAttack() {
  const damage = calcEnemyDamage();
  dom.enemyMonster.classList.add('attacking');
  AudioEngine.attack();
  await delay(200);

  game.playerHp = Math.max(0, game.playerHp - damage);
  updateHpBars();

  dom.playerMonster.classList.add('hit');
  dom.arena.classList.add('shaking');
  showFloatingDamage(`-${damage}`, 'player', dom.playerMonster);

  await delay(500);
  dom.enemyMonster.classList.remove('attacking');
  dom.playerMonster.classList.remove('hit');
  dom.arena.classList.remove('shaking');
}

function checkBattleEnd() {
  if (game.enemyHp <= 0) {
    setTimeout(() => showVictory(), 600);
    return;
  }
  if (game.playerHp <= 0) {
    setTimeout(() => showDefeat(), 600);
    return;
  }

  game.isAnimating = false;
  buildQuestion();
}

// ==================== XP & UNLOCKS ====================
function addXp(amount) {
  save.xp += amount;
  checkUnlocks();
  checkAchievements();
  writeSave(save);
}

function checkUnlocks() {
  PLAYER_MONSTERS.forEach((monster) => {
    if (save.xp >= monster.unlockXP && !save.unlockedMonsters.includes(monster.id)) {
      save.unlockedMonsters.push(monster.id);
      save.activeMonster = monster.id;
      showUnlockPopup(monster);
      AudioEngine.unlock();
    }
  });
}

function showUnlockPopup(monster) {
  dom.unlockEmoji.textContent = monster.emoji;
  dom.unlockName.textContent = monster.name;
  dom.unlockPopup.classList.remove('hidden');
  setTimeout(() => dom.unlockPopup.classList.add('hidden'), 3500);
}

// ==================== ACHIEVEMENTS ====================
function checkAchievements() {
  ACHIEVEMENTS.forEach((ach) => {
    if (!save.achievements.includes(ach.id) && ach.check(save)) {
      save.achievements.push(ach.id);
      showAchievement(ach.title);
    }
  });
}

function showAchievement(title) {
  dom.achievementText.textContent = title;
  dom.achievementPopup.classList.remove('hidden');
  setTimeout(() => dom.achievementPopup.classList.add('hidden'), 3500);
}

// ==================== VICTORY / DEFEAT ====================
function showVictory() {
  game.isAnimating = true;
  const coins = calcCoinReward();
  const xpBonus = 15 + game.level * 5;

  save.coins += coins;
  save.totalCoins += coins;
  save.totalWins++;
  game.sessionWins++;

  if (game.score > save.highScore) save.highScore = game.score;

  addXp(xpBonus);
  checkAchievements();
  writeSave(save);

  dom.playerMonster.classList.add('victory');
  AudioEngine.victory();

  dom.victoryEnemyName.textContent = game.enemy.name;
  dom.victoryCoins.textContent = `+${coins}`;
  dom.victoryXp.textContent = `+${xpBonus}`;
  dom.victoryOverlay.classList.remove('hidden');
}

function showDefeat() {
  game.isAnimating = true;
  if (game.score > save.highScore) save.highScore = game.score;
  checkAchievements();
  writeSave(save);

  AudioEngine.defeat();
  dom.defeatScore.textContent = game.score;
  dom.defeatOverlay.classList.remove('hidden');
}

// ==================== LEVEL PROGRESSION ====================
function advanceLevel() {
  if (game.level < 5) {
    game.level++;
    if (game.level > save.highestLevel) save.highestLevel = game.level;
    writeSave(save);
  }
}

// ==================== BATTLE SETUP ====================
function spawnEnemy() {
  const pool = getEnemiesForLevel(game.level);
  const template = randomItem(pool);
  const hp = scaleEnemyHp(template.baseHp, game.level);

  game.enemy = { ...template };
  game.enemyMaxHp = hp;
  game.enemyHp = hp;

  dom.enemyName.textContent = game.enemy.name;
  dom.enemyMonster.textContent = game.enemy.emoji;
}

function resetBattleState() {
  game.round = 1;
  game.combo = 0;
  game.playerHp = game.playerMaxHp;
  game.isAnimating = false;
  dom.playerMonster.classList.remove('victory');
  dom.victoryOverlay.classList.add('hidden');
  dom.defeatOverlay.classList.add('hidden');
  dom.damageLayer.innerHTML = '';
}

function startBattle() {
  resetBattleState();
  spawnEnemy();
  updateHud();
  buildQuestion();
  showScreen('battle');
}

function startGame() {
  game.level = 1;
  game.score = 0;
  game.sessionWins = 0;
  startBattle();
}

// ==================== EVENT HANDLERS ====================
dom.playBtn.addEventListener('click', () => {
  AudioEngine.menuSelect(); // unlocks Web Audio on first tap
  startGame();
});

dom.nextMonsterBtn.addEventListener('click', () => {
  dom.victoryOverlay.classList.add('hidden');
  dom.playerMonster.classList.remove('victory');

  // Advance level every 2 wins within a session
  if (game.sessionWins % 2 === 0) {
    advanceLevel();
  }

  resetBattleState();
  spawnEnemy();
  updateHud();
  buildQuestion();
});

dom.playAgainBtn.addEventListener('click', () => {
  dom.defeatOverlay.classList.add('hidden');
  updateStartStats();
  showScreen('start');
});

// ==================== INIT ====================
function init() {
  updateStartStats();
  showScreen('start');
}

init();
