// Live Arcade Telemetry HUD Controller — binds 100% real game state to DOM panels.

const $ = (id) => document.getElementById(id);

export class HudController {
  constructor() {
    this.el = {
      // Top Header
      stage: $('hudStage'),
      objective: $('hudObjective'),
      timer: $('hudTimer'),
      score: $('hudScore'),
      best: $('hudBest'),
      progressPct: $('hudProgressPct'),
      progressBar: $('hudProgressBar'),
      threatPill: $('hudThreatPill'),
      threatText: $('hudThreatText'),
      topCombo: $('hudTopCombo'),

      // Left Panel
      missionCount: $('hudMissionCount'),
      missionList: $('missionList'),
      totalItems: $('hudTotalItems'),
      corn: $('hudCorn'),
      berry: $('hudBerry'),
      pumpkin: $('hudPumpkin'),
      featherLeft: $('hudFeatherLeft'),
      zoneShort: $('hudZoneShort'),
      diffBadge: $('hudDiffBadge'),
      perfectDodges: $('hudPerfectDodges'),
      maxCombo: $('hudMaxCombo'),
      hazardsCleared: $('hudHazardsCleared'),
      closeCalls: $('hudCloseCalls'),

      // Center Viewport Overlay
      vpZoneTag: $('vpZoneTag'),
      vpDistTag: $('vpDistTag'),
      alertBanner: $('alertBanner'),
      alertText: $('alertText'),
      vpActionHint: $('vpActionHint'),
      vpComboPop: $('vpComboPop'),

      // Right Panel
      conditionBadge: $('hudConditionBadge'),
      bpm: $('hudBpm'),
      stateTxt: $('hudStateTxt'),
      farmerDist: $('hudFarmerDist'),
      farmerBar: $('hudFarmerBar'),
      farmerTrend: $('hudFarmerTrend'),
      dangerPct: $('hudDangerPct'),
      dangerLeds: $('hudDangerLeds'),
      remainDist: $('hudRemainDist'),
      eta: $('hudEta'),
      gateStatus: $('hudGateStatus'),
      featherCount: $('hudFeatherCount'),
      featherSlots: $('hudFeatherSlots'),
      powerTimer: $('hudPowerTimer'),
      powerIco: $('hudPowerIco'),
      powerName: $('hudPowerName'),
      powerBar: $('hudPowerBar'),
      nextDist: $('hudNextDist'),
      nextIco: $('hudNextIco'),
      nextName: $('hudNextName'),
      nextAction: $('hudNextAction'),
      rightCombo: $('hudRightCombo'),
      comboBar: $('hudComboBar'),
      foodStock: $('hudFoodStock'),
      comboBonus: $('hudComboBonus'),

      // Bottom Dashboard
      healthBar: $('hudHealthBar'),
      healthVal: $('hudHealthVal'),
      staminaBar: $('hudStaminaBar'),
      staminaVal: $('hudStaminaVal'),
      speedNum: $('hudSpeedNum'),
      speedBar: $('hudSpeedBar'),
      lampJump: $('lampJump'),
      jumpState: $('hudJumpState'),
      lampSlide: $('lampSlide'),
      slideState: $('hudSlideState'),
      lampDash: $('lampDash'),
      dashState: $('hudDashState'),
      slotShield: $('slotShield'),
      slotTurbo: $('slotTurbo'),
      slotMagnet: $('slotMagnet'),
      cntShield: $('cntShield'),
      cntTurbo: $('cntTurbo'),
      cntMagnet: $('cntMagnet'),
      bottomMult: $('hudBottomMult'),
      bottomFood: $('hudBottomFood'),
      bottomFeathers: $('hudBottomFeathers'),
      bottomStreak: $('hudBottomStreak'),

      // Modals & Title
      titleScreen: $('titleScreen'),
      titleBestScore: $('titleBestScore'),
      pauseOverlay: $('pauseOverlay'),
      endOverlay: $('endOverlay'),
      endTitle: $('endTitle'),
      endSubtitle: $('endSubtitle'),
      endGrade: $('endGrade'),
      endScore: $('endScore'),
      endDistance: $('endDistance'),
      endTime: $('endTime'),
      endItems: $('endItems'),
      endFeathers: $('endFeathers'),
      endComboDodges: $('endComboDodges'),
      endObjCount: $('endObjCount'),
      endObjGrid: $('endObjGrid'),
    };
  }

  fmtTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const d = Math.floor((sec % 1) * 10);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${d}`;
  }

  fmtScore(n) {
    return Math.floor(n).toLocaleString('en-US').padStart(7, '0');
  }

  update(s) {
    const e = this.el;
    const progressPct = Math.min(100, (s.distance / s.targetDistance) * 100);
    const remainM = Math.max(0, Math.ceil(s.targetDistance - s.distance));

    // --- TOP HEADER ---
    const stageMap = {
      1: ['W1-S1 BARN YARD', 'SECTOR 01 // AUTUMN BARNYARD', 'ZONE 1'],
      2: ['W2-S2 KITCHEN RUN', 'SECTOR 02 // KITCHEN GAUNTLET', 'ZONE 2'],
      3: ['W3-S3 FOREST GATE', 'SECTOR 03 // FINAL ESCAPE ZONE', 'ZONE 3'],
    };
    const [stageTxt, sectorTxt, zoneShort] = stageMap[s.zone];
    e.stage.textContent = stageTxt;
    e.vpZoneTag.textContent = sectorTxt;
    e.zoneShort.textContent = zoneShort;
    e.vpDistTag.textContent = `DIST: ${String(Math.floor(s.distance)).padStart(4, '0')}m`;

    // Active objective headline
    const nextObj = s.objectives.find((o) => !o.done);
    e.objective.textContent = nextObj ? nextObj.title.toUpperCase() : 'ALL OBJECTIVES COMPLETE!';

    e.timer.textContent = this.fmtTime(s.elapsed);
    e.score.textContent = this.fmtScore(s.score);
    e.best.textContent = this.fmtScore(Math.max(s.bestScore, s.score));
    e.titleBestScore.textContent = this.fmtScore(Math.max(s.bestScore, s.score));

    e.progressPct.textContent = `${Math.floor(progressPct)}%`;
    e.progressBar.style.width = `${progressPct.toFixed(1)}%`;

    // Threat status
    const danger = Math.round(s.dangerLevel);
    let threatClass = '';
    let threatLabel = 'LOW';
    if (danger >= 78) {
      threatClass = 'critical';
      threatLabel = 'CRITICAL';
    } else if (danger >= 55) {
      threatClass = 'danger';
      threatLabel = 'DANGER';
    } else if (danger >= 30) {
      threatClass = 'caution';
      threatLabel = 'CAUTION';
    }
    e.threatPill.className = `status-pill ${threatClass}`;
    e.threatText.textContent = threatLabel;

    e.topCombo.textContent = `x${s.multiplier.toFixed(1)}`;
    e.bottomMult.textContent = `x${s.multiplier.toFixed(1)}`;

    // --- LEFT PANEL: MISSIONS ---
    let doneCount = 0;
    s.objectives.forEach((obj) => {
      if (obj.done) doneCount++;
      const li = e.missionList.querySelector(`li[data-id="${obj.id}"]`);
      if (!li) return;
      li.classList.toggle('done', obj.done);
      li.querySelector('.chk').textContent = obj.done ? '☑' : '☐';
      li.querySelector('.m-prog').textContent = obj.done ? 'DONE' : obj.progressText;
    });
    e.missionCount.textContent = `${doneCount}/6`;

    // Ledger
    const totalFood = s.items.corn + s.items.berry + s.items.pumpkin;
    e.corn.textContent = s.items.corn;
    e.berry.textContent = s.items.berry;
    e.pumpkin.textContent = s.items.pumpkin;
    e.featherLeft.textContent = `${s.items.feathers}/5`;
    e.totalItems.textContent = `${totalFood + s.items.feathers} ITEMS`;

    // Challenge stats
    e.diffBadge.textContent = s.difficulty.toUpperCase();
    e.perfectDodges.textContent = s.perfectDodges;
    e.maxCombo.textContent = `x${s.maxMultiplier.toFixed(1)}`;
    e.hazardsCleared.textContent = s.hazardsCleared;
    e.closeCalls.textContent = s.closeCalls;

    // --- VIEWPORT DYNAMIC ALERT ---
    if (s.alert.timer > 0) {
      e.alertBanner.classList.remove('hidden', 'good', 'gold');
      if (s.alert.tone === 'good') e.alertBanner.classList.add('good');
      if (s.alert.tone === 'gold') e.alertBanner.classList.add('gold');
      e.alertText.textContent = s.alert.text;
    } else {
      e.alertBanner.classList.add('hidden');
    }

    if (s.combo >= 3) {
      e.vpComboPop.classList.remove('hidden');
      e.vpComboPop.textContent = `COMBO x${s.combo} (${s.multiplier.toFixed(1)}x)`;
    } else {
      e.vpComboPop.classList.add('hidden');
    }

    // --- RIGHT PANEL: TELEMETRY ---
    let condTxt = 'PRIME';
    let condCls = 'good';
    if (s.activePower.type === 'turbo') {
      condTxt = 'TURBO';
      condCls = 'warn';
    } else if (s.health <= 35 || danger >= 78) {
      condTxt = 'CRITICAL';
      condCls = 'crit';
    } else if (s.stamina < 25) {
      condTxt = 'WINDED';
      condCls = 'warn';
    } else if (danger >= 50) {
      condTxt = 'ALERT';
      condCls = 'warn';
    }
    e.conditionBadge.textContent = condTxt;
    e.conditionBadge.className = `badge ${condCls}`;

    const bpm = Math.round(108 + danger * 0.82 + (s.turkey.dashing ? 22 : 0));
    e.bpm.textContent = `${bpm} BPM`;

    let moveState = 'SPRINTING';
    if (s.turkey.dashing) moveState = 'DASHING!';
    else if (s.turkey.sliding) moveState = 'SLIDING';
    else if (!s.turkey.onGround) moveState = 'AIRBORNE';
    e.stateTxt.textContent = moveState;

    // Farmer distance
    e.farmerDist.textContent = `${s.farmerDist.toFixed(1)}m`;
    const farmerProximityPct = Math.max(5, Math.min(100, (1 - s.farmerDist / 32) * 100));
    e.farmerBar.style.width = `${farmerProximityPct.toFixed(0)}%`;
    e.farmerTrend.textContent = s.farmerClosing ? 'CLOSING IN!' : 'HOLDING';
    e.farmerTrend.style.color = s.farmerClosing ? '#ff6959' : '#3cc46c';

    // Danger LEDs
    e.dangerPct.textContent = `${danger}%`;
    const litCount = Math.round(danger / 10);
    const leds = e.dangerLeds.children;
    for (let i = 0; i < leds.length; i++) {
      leds[i].className = '';
      if (i < litCount) {
        if (i < 3) leds[i].className = 'on-low';
        else if (i < 6) leds[i].className = 'on-mid';
        else if (i < 8) leds[i].className = 'on-high';
        else leds[i].className = 'on-crit';
      }
    }

    // Distance to escape & ETA
    e.remainDist.textContent = `${remainM}m`;
    const speedMps = Math.max(10, s.speed / 14);
    e.eta.textContent = `${Math.ceil(remainM / speedMps)}s`;
    e.gateStatus.textContent = progressPct >= 88 ? 'IN SIGHT!' : 'AHEAD';
    e.gateStatus.style.color = progressPct >= 88 ? '#3cc46c' : '#f7c244';

    // Feathers
    e.featherCount.textContent = `${s.items.feathers} / 5`;
    const fSlots = e.featherSlots.children;
    for (let i = 0; i < fSlots.length; i++) {
      fSlots[i].classList.toggle('got', i < s.items.feathers);
    }

    // Active Power-Up
    if (s.activePower.type) {
      const pwMeta = {
        shield: ['🛡️', 'GRAVY SHIELD'],
        turbo: ['🔥', 'TURBO GOBBLE'],
        magnet: ['🧲', 'FEATHER MAGNET'],
      }[s.activePower.type];
      e.powerIco.textContent = pwMeta[0];
      e.powerName.textContent = pwMeta[1];
      e.powerTimer.textContent = `${s.activePower.timer.toFixed(1)}s`;
      e.powerBar.style.width = `${(s.activePower.timer / s.activePower.duration) * 100}%`;
    } else {
      e.powerIco.textContent = '✦';
      e.powerName.textContent = 'NO ACTIVE BOOST';
      e.powerTimer.textContent = '--';
      e.powerBar.style.width = '0%';
    }

    // Next Obstacle Radar
    if (s.nextObstacle) {
      const ob = s.nextObstacle;
      const distM = Math.max(1, Math.round((ob.x - s.turkey.x) / 14));
      e.nextDist.textContent = `${distM}m`;
      e.nextIco.textContent = ob.icon;
      e.nextName.textContent = ob.label;
      e.nextAction.textContent = `ACTION: ${ob.action}`;
      e.vpActionHint.textContent = `INCOMING ${ob.label} (${distM}m) — ${ob.action}!`;
    } else {
      e.nextDist.textContent = '--m';
      e.nextIco.textContent = '✓';
      e.nextName.textContent = 'PATH CLEAR';
      e.nextAction.textContent = 'FULL SPRINT';
      e.vpActionHint.textContent = 'KEEP SPRINTING — COLLECT FEATHERS & SUPPLIES!';
    }

    // Combo meter
    e.rightCombo.textContent = `${s.combo} HITS`;
    e.comboBar.style.width = `${Math.min(100, (s.comboTimer / 4.0) * 100)}%`;
    e.foodStock.textContent = totalFood;
    e.comboBonus.textContent = `+${Math.round((s.multiplier - 1) * 100)}%`;

    // --- BOTTOM DASHBOARD ---
    e.healthBar.style.width = `${Math.max(0, s.health)}%`;
    e.healthVal.textContent = `${Math.ceil(s.health)}/100`;
    e.staminaBar.style.width = `${Math.max(0, s.stamina)}%`;
    e.staminaVal.textContent = `${Math.ceil(s.stamina)}/100`;

    const kmh = Math.round((s.speed / 360) * 44);
    e.speedNum.textContent = kmh;
    e.speedBar.style.width = `${Math.min(100, (kmh / 75) * 100)}%`;

    // Jump / Slide / Dash lamps
    const jumpsLeft = 2 - s.turkey.jumpsUsed;
    e.lampJump.className = `move-lamp ${!s.turkey.onGround ? 'active' : 'ready'}`;
    e.jumpState.textContent = !s.turkey.onGround ? `AIR (${jumpsLeft})` : `READY x${jumpsLeft}`;

    e.lampSlide.className = `move-lamp ${s.turkey.sliding ? 'active' : 'ready'}`;
    e.slideState.textContent = s.turkey.sliding ? 'SLIDING' : 'READY';

    if (s.turkey.dashing) {
      e.lampDash.className = 'move-lamp active';
      e.dashState.textContent = 'ACTIVE!';
    } else if (s.turkey.dashCooldown > 0 || s.stamina < 28) {
      e.lampDash.className = 'move-lamp cooldown';
      e.dashState.textContent = s.turkey.dashCooldown > 0 ? `${s.turkey.dashCooldown.toFixed(1)}s` : 'LOW STM';
    } else {
      e.lampDash.className = 'move-lamp ready';
      e.dashState.textContent = 'READY';
    }

    // Power-Up inventory slots
    const syncSlot = (btn, cntEl, key) => {
      const count = s.powerStock[key];
      cntEl.textContent = count;
      btn.classList.toggle('has-stock', count > 0);
      btn.classList.toggle('is-active', s.activePower.type === key);
    };
    syncSlot(e.slotShield, e.cntShield, 'shield');
    syncSlot(e.slotTurbo, e.cntTurbo, 'turbo');
    syncSlot(e.slotMagnet, e.cntMagnet, 'magnet');

    e.bottomFood.textContent = totalFood;
    e.bottomFeathers.textContent = `${s.items.feathers}/5`;
    e.bottomStreak.textContent = s.combo;
  }

  showEndScreen(s, escaped) {
    const e = this.el;
    e.endOverlay.classList.remove('hidden');
    e.endTitle.textContent = escaped ? 'ESCAPED!' : 'CAUGHT!';
    e.endTitle.className = `end-title ${escaped ? 'escaped' : 'caught'}`;
    e.endSubtitle.textContent = escaped
      ? 'Freedom achieved! Barnaby outran Farmer Jeb and survived Thanksgiving.'
      : s.health <= 0
        ? 'Too many kitchen hazards! Rest up and try another breakout.'
        : 'Farmer Jeb caught up! Use Feather Dash and Slide to keep your lead.';

    const doneCount = s.objectives.filter((o) => o.done).length;
    let grade = 'C';
    if (escaped && doneCount >= 6 && s.score >= 12000) grade = 'S';
    else if (escaped && doneCount >= 4) grade = 'A';
    else if (escaped || s.distance / s.targetDistance >= 0.7) grade = 'B';
    else if (s.distance / s.targetDistance >= 0.35) grade = 'C';
    else grade = 'D';

    e.endGrade.textContent = grade;
    e.endScore.textContent = this.fmtScore(s.score);
    e.endDistance.textContent = `${Math.floor(s.distance).toLocaleString()}m / ${s.targetDistance}m`;
    e.endTime.textContent = this.fmtTime(s.elapsed);
    const totalFood = s.items.corn + s.items.berry + s.items.pumpkin;
    e.endItems.textContent = `${totalFood + s.items.feathers} (${totalFood} Food)`;
    e.endFeathers.textContent = `${s.items.feathers} / 5`;
    e.endComboDodges.textContent = `x${s.maxMultiplier.toFixed(1)} / ${s.perfectDodges}`;
    e.endObjCount.textContent = `${doneCount} / 6`;

    e.endObjGrid.innerHTML = s.objectives
      .map(
        (o) =>
          `<div class="eo-item ${o.done ? 'done' : ''}"><span>${o.done ? '☑' : '☐'}</span><span>${o.title}</span></div>`
      )
      .join('');
  }
}
