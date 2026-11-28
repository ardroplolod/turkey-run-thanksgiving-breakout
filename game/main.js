// TURKEY RUN: THANKSGIVING BREAKOUT — Main 60fps Game Engine & State Machine
import { SoundEngine } from './audio.js';
import {
  GROUND_Y,
  drawCollectible,
  drawFarmer,
  drawMinimap,
  drawObstacle,
  drawTitleScene,
  drawTurkey,
  drawWorldBackground,
} from './renderer.js';
import { HudController } from './hud.js';

const DIFFICULTY = {
  easy: { targetDistance: 1200, baseSpeed: 315, maxSpeed: 470, farmerBaseGain: 1.5, spawnRate: 1.48, startShield: 1 },
  normal: { targetDistance: 1500, baseSpeed: 350, maxSpeed: 530, farmerBaseGain: 2.0, spawnRate: 1.24, startShield: 1 },
  hard: { targetDistance: 1800, baseSpeed: 385, maxSpeed: 600, farmerBaseGain: 2.55, spawnRate: 1.02, startShield: 0 },
};

const OBSTACLE_DEFS = [
  { type: 'oven', label: 'MOVING OVEN', icon: '🔥', w: 66, h: 66, yOff: 0, action: 'JUMP', speedBonus: 35, kitchen: true },
  { type: 'knife_fly', label: 'CARVING KNIFE', icon: '🔪', w: 62, h: 20, yOff: 56, action: 'SLIDE', speedBonus: 115, kitchen: true },
  { type: 'knife_swing', label: 'SWING CLEAVER', icon: '🪓', w: 46, h: 48, yOff: 58, action: 'SLIDE', speedBonus: 0, kitchen: true },
  { type: 'trap', label: 'BEAR TRAP', icon: '⚙️', w: 54, h: 24, yOff: 0, action: 'JUMP', speedBonus: 0, kitchen: false },
  { type: 'tractor', label: 'FARM TRACTOR', icon: '🚜', w: 94, h: 74, yOff: 0, action: '2x JUMP', speedBonus: 45, kitchen: false },
  { type: 'hay', label: 'HAY BALE', icon: '🌾', w: 58, h: 52, yOff: 0, action: 'JUMP', speedBonus: 0, kitchen: false },
  { type: 'gravy', label: 'BOILING GRAVY', icon: '🍲', w: 86, h: 18, yOff: 0, action: 'JUMP', speedBonus: 0, kitchen: true },
];

class TurkeyRunGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.miniCanvas = document.getElementById('minimapCanvas');
    this.miniCtx = this.miniCanvas.getContext('2d');
    this.titleBgCanvas = document.getElementById('titleBgCanvas');
    this.titleBgCtx = this.titleBgCanvas.getContext('2d');
    this.titleTurkeyCanvas = document.getElementById('titleTurkeyCanvas');
    this.titleTurkeyCtx = this.titleTurkeyCanvas.getContext('2d');

    this.sound = new SoundEngine();
    this.hud = new HudController();

    this.mode = 'title'; // 'title' | 'playing' | 'paused' | 'ended'
    this.difficulty = 'normal';
    this.bestScore = Number(localStorage.getItem('turkey_run_best_v1') || 0);
    this.keys = new Set();
    this.titleTime = 0;

    this.resetState();
    this.bindEvents();
    this.hud.update(this.state);

    this.lastTs = performance.now();
    requestAnimationFrame((ts) => this.loop(ts));
  }

  resetState() {
    const cfg = DIFFICULTY[this.difficulty];
    this.state = {
      difficulty: this.difficulty,
      targetDistance: cfg.targetDistance,
      distance: 0,
      scrollX: 0,
      elapsed: 0,
      zone: 1,
      score: 0,
      bestScore: this.bestScore,
      speed: cfg.baseSpeed,
      baseSpeed: cfg.baseSpeed,
      maxSpeed: cfg.maxSpeed,
      health: 100,
      stamina: 100,
      farmerDist: 22.0,
      farmerClosing: false,
      farmerPhase: 0,
      dangerLevel: 18,
      combo: 0,
      comboTimer: 0,
      multiplier: 1.0,
      maxMultiplier: 1.0,
      perfectDodges: 0,
      hazardsCleared: 0,
      kitchenDodged: 0,
      closeCalls: 0,
      items: { corn: 0, berry: 0, pumpkin: 0, feathers: 0 },
      powerStock: { shield: cfg.startShield, turbo: 1, magnet: 0 },
      activePower: { type: null, timer: 0, duration: 1 },
      turkey: {
        x: 240,
        y: GROUND_Y,
        vy: 0,
        w: 44,
        h: 52,
        onGround: true,
        jumpsUsed: 0,
        sliding: false,
        slideTimer: 0,
        dashing: false,
        dashTimer: 0,
        dashCooldown: 0,
        invuln: 0,
        runPhase: 0,
      },
      obstacles: [],
      collectibles: [],
      particles: [],
      popups: [],
      nextObstacle: null,
      spawnTimer: 1.1,
      collectTimer: 0.7,
      feathersSpawned: 0,
      alert: { text: '', timer: 0, tone: 'danger' },
      screenShake: 0,
      objectives: [
        { id: 'farm', title: 'Escape the Farmyard', done: false, progressText: '0%' },
        { id: 'food', title: 'Collect Food Supplies', done: false, progressText: '0/10' },
        { id: 'farmer', title: 'Evade the Farmer', done: false, progressText: 'SAFE' },
        { id: 'kitchen', title: 'Dodge Kitchen Hazards', done: false, progressText: '0/6' },
        { id: 'feathers', title: 'Collect Golden Feathers', done: false, progressText: '0/5' },
        { id: 'gate', title: 'Reach Final Escape Gate', done: false, progressText: '0%' },
      ],
    };
  }

  bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      this.keys.add(e.code);
      this.sound.unlock();

      if (this.mode === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        this.startRun();
        return;
      }
      if (this.mode === 'ended' && e.code === 'Enter') {
        this.startRun();
        return;
      }
      if (e.code === 'KeyP' || e.code === 'Escape') {
        if (this.mode === 'playing') this.setPaused(true);
        else if (this.mode === 'paused') this.setPaused(false);
        return;
      }
      if (e.code === 'KeyM') {
        this.toggleMute();
        return;
      }
      if (this.mode !== 'playing') return;

      if (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'Space') {
        this.triggerJump();
      } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
        this.triggerSlide();
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyD' || e.code === 'ArrowRight') {
        this.triggerDash();
      } else if (e.code === 'Digit1') {
        this.activatePower('shield');
      } else if (e.code === 'Digit2') {
        this.activatePower('turbo');
      } else if (e.code === 'Digit3') {
        this.activatePower('magnet');
      } else if (e.code === 'KeyE') {
        const avail = ['shield', 'turbo', 'magnet'].find((k) => this.state.powerStock[k] > 0);
        if (avail) this.activatePower(avail);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    // Difficulty buttons
    document.querySelectorAll('.diff-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.diff-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.difficulty = btn.dataset.diff;
      });
    });

    // Main UI buttons
    document.getElementById('btnStartGame').addEventListener('click', () => this.startRun());
    document.getElementById('btnPause').addEventListener('click', () => {
      if (this.mode === 'playing') this.setPaused(true);
      else if (this.mode === 'paused') this.setPaused(false);
    });
    document.getElementById('btnMute').addEventListener('click', () => this.toggleMute());
    document.getElementById('btnResume').addEventListener('click', () => this.setPaused(false));
    document.getElementById('btnRestartPause').addEventListener('click', () => this.startRun());
    document.getElementById('btnQuitTitle').addEventListener('click', () => this.returnToTitle());
    document.getElementById('btnPlayAgain').addEventListener('click', () => this.startRun());
    document.getElementById('btnEndTitle').addEventListener('click', () => this.returnToTitle());

    // Clickable bottom dashboard controls
    document.getElementById('lampJump').addEventListener('click', () => this.mode === 'playing' && this.triggerJump());
    document.getElementById('lampSlide').addEventListener('click', () => this.mode === 'playing' && this.triggerSlide());
    document.getElementById('lampDash').addEventListener('click', () => this.mode === 'playing' && this.triggerDash());
    document.querySelectorAll('.pw-slot').forEach((slot) => {
      slot.addEventListener('click', () => {
        if (this.mode === 'playing') this.activatePower(slot.dataset.pw);
      });
    });
  }

  toggleMute() {
    const muted = this.sound.toggleMute();
    document.getElementById('btnMute').textContent = muted ? '[M] SFX OFF' : '[M] SFX ON';
  }

  startRun() {
    this.sound.unlock();
    this.resetState();
    this.mode = 'playing';
    this.hud.el.titleScreen.classList.add('hidden');
    this.hud.el.pauseOverlay.classList.add('hidden');
    this.hud.el.endOverlay.classList.add('hidden');
    this.triggerAlert('BREAKOUT INITIATED — OUTRUN FARMER JEB!', 'gold', 2.4);
    this.hud.update(this.state);
  }

  setPaused(p) {
    this.mode = p ? 'paused' : 'playing';
    this.hud.el.pauseOverlay.classList.toggle('hidden', !p);
  }

  returnToTitle() {
    this.mode = 'title';
    this.hud.el.pauseOverlay.classList.add('hidden');
    this.hud.el.endOverlay.classList.add('hidden');
    this.hud.el.titleScreen.classList.remove('hidden');
  }

  triggerAlert(text, tone = 'danger', duration = 2.0) {
    this.state.alert.text = text;
    this.state.alert.tone = tone;
    this.state.alert.timer = duration;
  }

  addPopup(x, y, text, color = '#ffd166') {
    this.state.popups.push({ x, y, text, color, life: 1.0 });
  }

  spawnParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      this.state.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 260,
        vy: -Math.random() * 200 - 40,
        size: 3 + Math.random() * 4,
        color,
        life: 0.45 + Math.random() * 0.35,
      });
    }
  }

  triggerJump() {
    const t = this.state.turkey;
    if (t.jumpsUsed < 2) {
      const isDouble = t.jumpsUsed === 1;
      t.vy = isDouble ? -600 : -670;
      t.onGround = false;
      t.sliding = false;
      t.jumpsUsed++;
      this.sound.jump(isDouble);
      this.spawnParticles(t.x, t.y, '#f7c244', 7);
    }
  }

  triggerSlide() {
    const t = this.state.turkey;
    if (!t.onGround) {
      t.vy = Math.max(t.vy, 540); // Fast dive!
    }
    t.sliding = true;
    t.slideTimer = 0.58;
    this.sound.slide();
  }

  triggerDash() {
    const s = this.state;
    const t = s.turkey;
    if (t.dashing || t.dashCooldown > 0 || s.stamina < 28) {
      if (s.stamina < 28) this.triggerAlert('LOW STAMINA! COLLECT FOOD!', 'danger', 1.4);
      return;
    }
    s.stamina = Math.max(0, s.stamina - 28);
    t.dashing = true;
    t.dashTimer = 0.42;
    t.dashCooldown = 1.6;
    t.invuln = Math.max(t.invuln, 0.48);
    s.farmerDist = Math.min(32, s.farmerDist + 4.2);
    this.sound.dash();
    this.spawnParticles(t.x - 16, t.y - 24, '#eb6b1c', 16);
    this.addPopup(t.x + 12, t.y - 58, 'FEATHER DASH!', '#ffd166');
  }

  activatePower(type) {
    const s = this.state;
    if (s.powerStock[type] <= 0) return;
    s.powerStock[type]--;
    const durations = { shield: 7.0, turbo: 5.5, magnet: 8.0 };
    s.activePower = { type, timer: durations[type], duration: durations[type] };
    this.sound.powerup();
    if (type === 'shield') this.triggerAlert('GRAVY SHIELD ACTIVATED!', 'good', 2.0);
    if (type === 'turbo') {
      this.triggerAlert('TURBO GOBBLE ENGAGED!', 'gold', 2.0);
      s.farmerDist = Math.min(32, s.farmerDist + 5.5);
    }
    if (type === 'magnet') this.triggerAlert('FEATHER MAGNET ONLINE!', 'gold', 2.0);
  }

  bumpCombo(points, label = null, x = null, y = null) {
    const s = this.state;
    s.combo++;
    s.comboTimer = 4.0;
    s.multiplier = Math.min(8.0, 1.0 + Math.floor(s.combo / 2) * 0.5);
    s.maxMultiplier = Math.max(s.maxMultiplier, s.multiplier);
    const gained = Math.round(points * s.multiplier);
    s.score += gained;
    if (x !== null && y !== null) {
      this.addPopup(x, y, label ? `${label} +${gained}` : `+${gained}`, '#ffd166');
    }
    if (s.combo > 0 && s.combo % 5 === 0) {
      this.triggerAlert(`COMBO x${s.combo}! (${s.multiplier.toFixed(1)}x SCORE)`, 'gold', 1.8);
    }
  }

  spawnObstacle() {
    const s = this.state;
    const pool =
      s.zone === 1
        ? [0, 1, 3, 4, 5]
        : s.zone === 2
          ? [0, 1, 2, 6, 3]
          : [0, 1, 2, 3, 4, 6];
    const def = OBSTACLE_DEFS[pool[Math.floor(Math.random() * pool.length)]];
    const ob = {
      ...def,
      x: this.canvas.width + 60,
      y: GROUND_Y - def.h - def.yOff,
      passed: false,
      hit: false,
      phase: Math.random() * Math.PI * 2,
    };
    s.obstacles.push(ob);

    if (ob.type === 'knife_fly' || ob.type === 'knife_swing') {
      this.triggerAlert('KNIFE HAZARD DETECTED — SLIDE!', 'danger', 1.35);
      this.sound.warning();
    } else if (ob.type === 'oven') {
      this.triggerAlert('ROAST OVEN AHEAD — JUMP!', 'danger', 1.35);
    }
  }

  spawnCollectible() {
    const s = this.state;
    // Guarantee 5 Golden Feathers spaced along the escape route
    const featherThreshold = ((s.feathersSpawned + 1) / 6) * s.targetDistance;
    let type = 'corn';
    if (s.feathersSpawned < 5 && s.distance >= featherThreshold * 0.85) {
      type = 'feather';
      s.feathersSpawned++;
    } else {
      const r = Math.random();
      if (r < 0.08) type = 'pw_shield';
      else if (r < 0.15) type = 'pw_turbo';
      else if (r < 0.22) type = 'pw_magnet';
      else if (r < 0.48) type = 'corn';
      else if (r < 0.74) type = 'berry';
      else type = 'pumpkin';
    }
    const yOptions = [GROUND_Y - 34, GROUND_Y - 96, GROUND_Y - 135];
    const y = type === 'feather' ? GROUND_Y - 115 : yOptions[Math.floor(Math.random() * yOptions.length)];
    s.collectibles.push({
      type,
      x: this.canvas.width + 45,
      y,
      collected: false,
    });
  }

  update(dt) {
    const s = this.state;
    const t = s.turkey;
    const cfg = DIFFICULTY[this.difficulty];

    s.elapsed += dt;
    if (s.alert.timer > 0) s.alert.timer -= dt;
    if (s.screenShake > 0) s.screenShake = Math.max(0, s.screenShake - dt * 18);

    // Active power-up countdown
    if (s.activePower.type) {
      s.activePower.timer -= dt;
      if (s.activePower.timer <= 0) {
        s.activePower.type = null;
        s.activePower.timer = 0;
      }
    }

    // Combo decay
    if (s.combo > 0) {
      s.comboTimer -= dt;
      if (s.comboTimer <= 0) {
        s.combo = 0;
        s.multiplier = 1.0;
      }
    }

    // Progressive speed + zone transitions
    const progress = Math.min(1, s.distance / s.targetDistance);
    let targetSpeed = s.baseSpeed + (s.maxSpeed - s.baseSpeed) * progress;
    if (t.dashing) targetSpeed *= 1.48;
    if (s.activePower.type === 'turbo') targetSpeed *= 1.32;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) targetSpeed *= 0.82;
    s.speed += (targetSpeed - s.speed) * Math.min(1, dt * 8);

    const dx = s.speed * dt;
    s.scrollX += dx;
    s.distance += dx / 14;
    s.score += (dx / 14) * 1.4 * s.multiplier;

    // Zone progression
    const newZone = progress < 0.34 ? 1 : progress < 0.68 ? 2 : 3;
    if (newZone !== s.zone) {
      s.zone = newZone;
      if (newZone === 2) this.triggerAlert('ENTERING KITCHEN GAUNTLET!', 'gold', 2.4);
      if (newZone === 3) this.triggerAlert('FINAL ESCAPE ZONE — GATE AHEAD!', 'good', 2.6);
    }

    // Turkey horizontal subtle dodge control
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) {
      t.x = Math.max(175, t.x - 160 * dt);
    } else if (t.x < 240) {
      t.x = Math.min(240, t.x + 120 * dt);
    }

    // Turkey vertical physics
    t.runPhase += dt * (s.speed / 28);
    if (!t.onGround) {
      t.vy += 1750 * dt;
      t.y += t.vy * dt;
      if (t.y >= GROUND_Y) {
        t.y = GROUND_Y;
        t.vy = 0;
        t.onGround = true;
        t.jumpsUsed = 0;
      }
    }

    // Slide & Dash timers
    if (t.sliding) {
      t.slideTimer -= dt;
      if (t.slideTimer <= 0 && !this.keys.has('KeyS') && !this.keys.has('ArrowDown')) {
        t.sliding = false;
      }
    }
    if (t.dashing) {
      t.dashTimer -= dt;
      if (t.dashTimer <= 0) t.dashing = false;
    }
    if (t.dashCooldown > 0) t.dashCooldown = Math.max(0, t.dashCooldown - dt);
    if (t.invuln > 0) t.invuln = Math.max(0, t.invuln - dt);

    // Stamina regen
    s.stamina = Math.min(100, s.stamina + (t.dashing ? 0 : 12.5) * dt);

    // Farmer chase dynamics
    s.farmerPhase += dt * 11;
    const farmerRate = (cfg.farmerBaseGain + progress * 0.7) - (t.dashing ? 8 : 0) - (s.activePower.type === 'turbo' ? 5 : 0);
    const prevFarmerDist = s.farmerDist;
    s.farmerDist = Math.max(0, Math.min(32, s.farmerDist - farmerRate * 0.35 * dt));
    s.farmerClosing = s.farmerDist < prevFarmerDist;
    if (s.farmerDist < 7.5 && s.alert.timer <= 0) {
      this.triggerAlert('FARMER TOO CLOSE — USE DASH!', 'danger', 1.4);
    }

    // Danger Level computation (real formula: farmer proximity + low HP + close obstacles)
    const farmerThreat = Math.max(0, (1 - s.farmerDist / 28) * 65);
    const hpThreat = Math.max(0, (1 - s.health / 100) * 25);
    const nearOb = s.obstacles.some((o) => o.x > t.x && o.x - t.x < 240) ? 15 : 0;
    s.dangerLevel = Math.max(8, Math.min(100, farmerThreat + hpThreat + nearOb));

    // Spawners
    s.spawnTimer -= dt;
    if (s.spawnTimer <= 0 && progress < 0.94) {
      this.spawnObstacle();
      const speedScale = Math.max(0.62, 1 - progress * 0.32);
      s.spawnTimer = cfg.spawnRate * speedScale * (0.85 + Math.random() * 0.35);
    }

    s.collectTimer -= dt;
    if (s.collectTimer <= 0 && progress < 0.96) {
      this.spawnCollectible();
      s.collectTimer = 0.72 + Math.random() * 0.55;
    }

    // Turkey hitbox
    const hitH = t.sliding ? 26 : 48;
    const hitW = t.sliding ? 46 : 36;
    const tx1 = t.x - hitW / 2;
    const ty1 = t.y - hitH;
    const tx2 = t.x + hitW / 2;
    const ty2 = t.y - 2;

    // Update obstacles
    let closestAhead = null;
    for (let i = s.obstacles.length - 1; i >= 0; i--) {
      const ob = s.obstacles[i];
      ob.x -= (s.speed + ob.speedBonus) * dt;

      if (ob.x + ob.w > t.x && (!closestAhead || ob.x < closestAhead.x)) {
        closestAhead = ob;
      }

      // Collision check
      const pad = 6;
      const overlap =
        tx1 < ob.x + ob.w - pad &&
        tx2 > ob.x + pad &&
        ty1 < ob.y + ob.h - pad &&
        ty2 > ob.y + pad;

      if (overlap && !ob.hit) {
        ob.hit = true;
        if (t.dashing || s.activePower.type === 'turbo') {
          // Smash through!
          s.hazardsCleared++;
          if (ob.kitchen) s.kitchenDodged++;
          this.bumpCombo(180, 'SMASHED!', ob.x, ob.y);
          this.spawnParticles(ob.x + ob.w / 2, ob.y + ob.h / 2, '#f7c244', 14);
          s.obstacles.splice(i, 1);
          continue;
        } else if (s.activePower.type === 'shield') {
          s.activePower.type = null;
          s.activePower.timer = 0;
          t.invuln = 1.0;
          this.sound.perfectDodge();
          this.triggerAlert('GRAVY SHIELD ABSORBED HIT!', 'good', 1.6);
          this.spawnParticles(t.x, t.y - 26, '#6df2ff', 14);
        } else if (t.invuln <= 0) {
          s.health = Math.max(0, s.health - (ob.type === 'gravy' ? 14 : 22));
          s.farmerDist = Math.max(0, s.farmerDist - 5.2);
          s.combo = 0;
          s.multiplier = 1.0;
          t.invuln = 1.15;
          s.screenShake = 8;
          this.sound.hit();
          this.triggerAlert(`HIT BY ${ob.label}! FARMER CLOSING IN!`, 'danger', 1.8);
          this.spawnParticles(t.x, t.y - 24, '#e03c2b', 16);
          this.addPopup(t.x, t.y - 54, '-22 HP', '#ff6959');
        }
      }

      // Cleared / Perfect dodge detection
      if (!ob.passed && ob.x + ob.w < tx1) {
        ob.passed = true;
        if (!ob.hit) {
          s.hazardsCleared++;
          if (ob.kitchen) s.kitchenDodged++;
          const wasClose = Math.abs(t.y - GROUND_Y) > 10 || t.sliding;
          if (wasClose) {
            s.perfectDodges++;
            s.closeCalls++;
            s.farmerDist = Math.min(32, s.farmerDist + 1.1);
            this.sound.perfectDodge();
            this.bumpCombo(120, 'PERFECT DODGE!', t.x, t.y - 62);
          } else {
            this.bumpCombo(60, 'CLEARED', t.x, t.y - 52);
          }
        }
      }

      if (ob.x + ob.w < -100) s.obstacles.splice(i, 1);
    }
    s.nextObstacle = closestAhead;

    // Update collectibles
    for (let i = s.collectibles.length - 1; i >= 0; i--) {
      const it = s.collectibles[i];
      it.x -= s.speed * dt;

      // Magnet pull
      if (s.activePower.type === 'magnet') {
        const dxM = t.x - it.x;
        const dyM = t.y - 28 - it.y;
        const distM = Math.hypot(dxM, dyM);
        if (distM < 230) {
          it.x += (dxM / Math.max(1, distM)) * 460 * dt;
          it.y += (dyM / Math.max(1, distM)) * 460 * dt;
        }
      }

      const dist = Math.hypot(it.x - t.x, it.y - (t.y - 26));
      if (dist < 42 && !it.collected) {
        it.collected = true;
        if (it.type === 'feather') {
          s.items.feathers = Math.min(5, s.items.feathers + 1);
          s.farmerDist = Math.min(32, s.farmerDist + 2.5);
          this.sound.collect(true);
          this.bumpCombo(450, 'GOLDEN FEATHER!', it.x, it.y);
          this.triggerAlert(`GOLDEN FEATHER COLLECTED (${s.items.feathers}/5)!`, 'gold', 2.0);
          this.spawnParticles(it.x, it.y, '#ffd166', 18);
        } else if (it.type.startsWith('pw_')) {
          const key = it.type.replace('pw_', '');
          s.powerStock[key] = Math.min(3, s.powerStock[key] + 1);
          this.sound.powerup();
          this.bumpCombo(200, `${key.toUpperCase()} READY!`, it.x, it.y);
          this.spawnParticles(it.x, it.y, '#6df2ff', 14);
        } else {
          s.items[it.type]++;
          s.stamina = Math.min(100, s.stamina + 14);
          s.health = Math.min(100, s.health + 4);
          this.sound.collect(false);
          this.bumpCombo(90, null, it.x, it.y);
          this.spawnParticles(it.x, it.y, '#f5b841', 8);
        }
        s.collectibles.splice(i, 1);
        continue;
      }

      if (it.x < -60) s.collectibles.splice(i, 1);
    }

    // Update particles & popups
    for (let i = s.particles.length - 1; i >= 0; i--) {
      const p = s.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 640 * dt;
      p.life -= dt;
      if (p.life <= 0) s.particles.splice(i, 1);
    }
    for (let i = s.popups.length - 1; i >= 0; i--) {
      const pop = s.popups[i];
      pop.y -= 48 * dt;
      pop.life -= dt;
      if (pop.life <= 0) s.popups.splice(i, 1);
    }

    // Update 6 live objectives
    const totalFood = s.items.corn + s.items.berry + s.items.pumpkin;
    const setObj = (id, done, progressText) => {
      const o = s.objectives.find((x) => x.id === id);
      if (o) {
        o.done = o.done || done;
        o.progressText = progressText;
      }
    };
    const farmTarget = Math.round(s.targetDistance * 0.34);
    setObj('farm', s.distance >= farmTarget, `${Math.min(100, Math.floor((s.distance / farmTarget) * 100))}%`);
    setObj('food', totalFood >= 10, `${Math.min(10, totalFood)}/10`);
    setObj('farmer', s.distance >= s.targetDistance * 0.7 && s.farmerDist > 6, `${s.farmerDist.toFixed(0)}m`);
    setObj('kitchen', s.kitchenDodged >= 6, `${Math.min(6, s.kitchenDodged)}/6`);
    setObj('feathers', s.items.feathers >= 5, `${s.items.feathers}/5`);
    setObj('gate', s.distance >= s.targetDistance, `${Math.min(100, Math.floor(progress * 100))}%`);

    // Win / Lose checks
    if (s.distance >= s.targetDistance) {
      s.distance = s.targetDistance;
      this.finishRun(true);
    } else if (s.health <= 0 || s.farmerDist <= 0.5) {
      this.finishRun(false);
    }
  }

  finishRun(escaped) {
    const s = this.state;
    this.mode = 'ended';
    if (escaped) {
      s.score += 2500 + Math.round(s.health * 15);
      this.sound.win();
    } else {
      this.sound.lose();
    }
    if (s.score > this.bestScore) {
      this.bestScore = Math.floor(s.score);
      localStorage.setItem('turkey_run_best_v1', String(this.bestScore));
    }
    s.bestScore = this.bestScore;
    this.hud.update(s);
    this.hud.showEndScreen(s, escaped);
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const s = this.state;

    ctx.save();
    if (s.screenShake > 0) {
      ctx.translate((Math.random() - 0.5) * s.screenShake, (Math.random() - 0.5) * s.screenShake);
    }

    const progressPct = (s.distance / s.targetDistance) * 100;
    drawWorldBackground(ctx, w, h, s.scrollX, s.zone, progressPct, s.elapsed);

    // Speed lines during Dash or Turbo
    if (s.turkey.dashing || s.activePower.type === 'turbo') {
      ctx.strokeStyle = 'rgba(255, 224, 130, 0.35)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const sy = 80 + i * 52;
        const sx = ((s.elapsed * 900 + i * 170) % w);
        ctx.beginPath();
        ctx.moveTo(w - sx, sy);
        ctx.lineTo(w - sx + 85, sy);
        ctx.stroke();
      }
    }

    // Collectibles
    s.collectibles.forEach((it) => drawCollectible(ctx, it, s.elapsed));

    // Obstacles
    s.obstacles.forEach((ob) => drawObstacle(ctx, ob, s.elapsed));

    // Pursuing Farmer (X position directly maps to farmerDist!)
    const farmerX = Math.max(36, s.turkey.x - 52 - s.farmerDist * 6.4);
    drawFarmer(ctx, farmerX, GROUND_Y, s.farmerPhase, s.dangerLevel / 100);

    // Hero Turkey
    drawTurkey(ctx, s.turkey.x, s.turkey.y, {
      runPhase: s.turkey.runPhase,
      sliding: s.turkey.sliding,
      jumping: !s.turkey.onGround,
      dashing: s.turkey.dashing,
      invuln: s.turkey.invuln,
      shield: s.activePower.type === 'shield',
      turbo: s.activePower.type === 'turbo',
      magnet: s.activePower.type === 'magnet',
    });

    // Particles
    s.particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life * 1.4);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    });
    ctx.globalAlpha = 1;

    // Floating score popups
    s.popups.forEach((pop) => {
      ctx.globalAlpha = Math.max(0, pop.life);
      ctx.font = '900 15px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1a0a04';
      ctx.fillText(pop.text, pop.x + 1.5, pop.y + 1.5);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    });
    ctx.globalAlpha = 1;

    // Right-edge incoming hazard directional chevron
    if (s.nextObstacle && s.nextObstacle.x > w - 40) {
      ctx.fillStyle = 'rgba(224, 60, 43, 0.9)';
      ctx.fillRect(w - 94, s.nextObstacle.y, 84, 24);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(w - 94, s.nextObstacle.y, 84, 24);
      ctx.fillStyle = '#fff';
      ctx.font = '900 10px "SF Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`⚠ ${s.nextObstacle.action}`, w - 52, s.nextObstacle.y + 15);
    }

    ctx.restore();

    // Update Tactical Route Mini-Map
    drawMinimap(this.miniCtx, this.miniCanvas.width, this.miniCanvas.height, s);
  }

  loop(ts) {
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;

    if (this.mode === 'title') {
      this.titleTime += dt;
      drawTitleScene(
        this.titleBgCtx,
        this.titleBgCanvas.width,
        this.titleBgCanvas.height,
        this.titleTurkeyCtx,
        this.titleTurkeyCanvas.width,
        this.titleTurkeyCanvas.height,
        this.titleTime
      );
    } else if (this.mode === 'playing') {
      this.update(dt);
      this.render();
      this.hud.update(this.state);
    } else {
      this.render();
    }

    requestAnimationFrame((nextTs) => this.loop(nextTs));
  }
}

window.turkeyGame = new TurkeyRunGame();
