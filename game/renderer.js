// High-contrast Thanksgiving Arcade Canvas Renderer (Gameplay, Mini-Map, Title Showcase)

export const GROUND_Y = 442;

export function drawTurkey(ctx, x, y, opts = {}) {
  const {
    runPhase = 0,
    sliding = false,
    jumping = false,
    dashing = false,
    invuln = 0,
    shield = false,
    turbo = false,
    magnet = false,
    scale = 1,
    facing = 1,
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);

  if (invuln > 0 && Math.floor(invuln * 16) % 2 === 0) {
    ctx.globalAlpha = 0.55;
  }

  // Ground shadow
  if (!jumping) {
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 2, sliding ? 30 : 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dash / Turbo flames behind turkey
  if (dashing || turbo) {
    const grad = ctx.createLinearGradient(-56, -24, 10, -24);
    grad.addColorStop(0, 'rgba(255, 210, 80, 0)');
    grad.addColorStop(0.6, 'rgba(247, 130, 28, 0.72)');
    grad.addColorStop(1, 'rgba(255, 238, 130, 0.95)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-58 - Math.sin(runPhase * 2) * 8, -22);
    ctx.lineTo(-10, -44);
    ctx.lineTo(-10, -4);
    ctx.closePath();
    ctx.fill();
  }

  const bodyY = sliding ? -15 : -28 + Math.abs(Math.sin(runPhase)) * -4;

  // Fanned Thanksgiving tail feathers
  const featherColors = ['#b5281c', '#e86a17', '#f7c244', '#d94d1a', '#9c2317'];
  ctx.save();
  ctx.translate(-14, bodyY + (sliding ? 3 : -2));
  ctx.rotate(sliding ? -0.45 : -0.18 + Math.sin(runPhase) * 0.08);
  for (let i = 0; i < 5; i++) {
    const angle = -1.25 + i * 0.34;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = featherColors[i];
    ctx.strokeStyle = '#3b1506';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, -18, 6.2, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Golden tip
    ctx.fillStyle = '#ffe184';
    ctx.beginPath();
    ctx.ellipse(0, -31, 3.3, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Legs
  ctx.strokeStyle = '#f2a922';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  if (sliding) {
    ctx.beginPath();
    ctx.moveTo(-6, -10);
    ctx.lineTo(14, -4);
    ctx.moveTo(4, -10);
    ctx.lineTo(24, -4);
    ctx.stroke();
  } else {
    const leg1 = Math.sin(runPhase) * 11;
    const leg2 = -leg1;
    ctx.beginPath();
    ctx.moveTo(-5, bodyY + 14);
    ctx.lineTo(-5 + leg1, -2);
    ctx.lineTo(1 + leg1, -2);
    ctx.moveTo(6, bodyY + 14);
    ctx.lineTo(6 + leg2, -2);
    ctx.lineTo(12 + leg2, -2);
    ctx.stroke();
  }

  // Plump body
  ctx.fillStyle = '#753918';
  ctx.strokeStyle = '#2d1205';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, bodyY, sliding ? 23 : 20, sliding ? 12 : 16, sliding ? 0.12 : -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Breast highlight
  ctx.fillStyle = '#994f24';
  ctx.beginPath();
  ctx.ellipse(6, bodyY + 1, sliding ? 12 : 10, sliding ? 7 : 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flapping Wing
  ctx.save();
  ctx.translate(-2, bodyY);
  const flap = jumping ? Math.sin(runPhase * 2.5) * 0.65 - 0.3 : Math.sin(runPhase) * 0.25;
  ctx.rotate(sliding ? -0.3 : flap);
  ctx.fillStyle = '#5c2b10';
  ctx.strokeStyle = '#291005';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(-2, 1, 12, 7.5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Neck & Head
  const headX = sliding ? 22 : 16;
  const headY = sliding ? -20 : bodyY - 16;

  ctx.strokeStyle = '#8c441c';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(10, bodyY - 6);
  ctx.lineTo(headX - 2, headY + 4);
  ctx.stroke();

  ctx.fillStyle = '#8f471e';
  ctx.strokeStyle = '#2d1205';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(headX, headY, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Pilgrim-bandana / headband for arcade hero flair
  ctx.fillStyle = '#d93829';
  ctx.fillRect(headX - 9, headY - 6, 18, 3.6);
  ctx.fillStyle = '#f7c244';
  ctx.fillRect(headX - 2, headY - 6, 4, 3.6);

  // Expressive eye
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(headX + 3.5, headY - 1.5, 3.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#140804';
  ctx.beginPath();
  ctx.arc(headX + 4.5, headY - 1.5, 1.7, 0, Math.PI * 2);
  ctx.fill();

  // Beak
  ctx.fillStyle = '#f7c948';
  ctx.strokeStyle = '#5c3305';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(headX + 8.5, headY - 2);
  ctx.lineTo(headX + 18, headY + 1);
  ctx.lineTo(headX + 8.5, headY + 4.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red wattle / snood
  ctx.fillStyle = '#e03526';
  ctx.beginPath();
  ctx.ellipse(headX + 9.5, headY + 6.5, 3.2, 5.2, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Shield bubble
  if (shield) {
    ctx.strokeStyle = '#6df2ff';
    ctx.fillStyle = 'rgba(76, 212, 224, 0.16)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(2, bodyY - 4, 38, sliding ? 24 : 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Magnet ring
  if (magnet) {
    ctx.strokeStyle = 'rgba(247, 194, 68, 0.75)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(2, bodyY - 4, 46 + Math.sin(runPhase * 2) * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}

export function drawFarmer(ctx, x, y, phase, dangerRatio) {
  ctx.save();
  ctx.translate(x, y);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = Math.abs(Math.sin(phase)) * -5;
  const stride = Math.sin(phase) * 14;

  // Boots & Legs
  ctx.strokeStyle = '#253954';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -26 + bob);
  ctx.lineTo(-8 + stride, -4);
  ctx.moveTo(6, -26 + bob);
  ctx.lineTo(8 - stride, -4);
  ctx.stroke();

  ctx.fillStyle = '#3d210f';
  ctx.fillRect(-14 + stride, -7, 14, 7);
  ctx.fillRect(2 - stride, -7, 14, 7);

  // Torso (red plaid shirt + blue overalls)
  ctx.fillStyle = '#b8291d';
  ctx.strokeStyle = '#260b06';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-16, -64 + bob, 32, 40, 8);
  ctx.fill();
  ctx.stroke();

  // Overalls
  ctx.fillStyle = '#2a466b';
  ctx.fillRect(-14, -44 + bob, 28, 22);
  ctx.fillRect(-11, -60 + bob, 6, 18);
  ctx.fillRect(5, -60 + bob, 6, 18);
  ctx.fillStyle = '#f7c244';
  ctx.fillRect(-9, -45 + bob, 3, 3);
  ctx.fillRect(6, -45 + bob, 3, 3);

  // Head
  ctx.fillStyle = '#f0be96';
  ctx.strokeStyle = '#4a2614';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(2, -77 + bob, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bushy beard
  ctx.fillStyle = '#5c3419';
  ctx.beginPath();
  ctx.arc(5, -71 + bob, 9.5, 0, Math.PI);
  ctx.fill();

  // Angry eyebrow & eye
  ctx.fillStyle = '#1a0c06';
  ctx.beginPath();
  ctx.arc(8, -79 + bob, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3b1d0a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(3, -84 + bob);
  ctx.lineTo(13, -81 + bob);
  ctx.stroke();

  // Straw hat
  ctx.fillStyle = '#e6b84c';
  ctx.strokeStyle = '#5c3c0c';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(2, -88 + bob, 22, 5, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-10, -101 + bob, 24, 14, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c42b1c';
  ctx.fillRect(-10, -92 + bob, 24, 3.5);

  // Waving Pitchfork / Carving Cleaver arm
  ctx.save();
  ctx.translate(10, -56 + bob);
  ctx.rotate(-0.35 + Math.sin(phase * 1.4) * 0.25);
  ctx.strokeStyle = '#b8291d';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(20, -6);
  ctx.stroke();

  // Pitchfork shaft + prongs
  ctx.strokeStyle = '#734019';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(8, 12);
  ctx.lineTo(36, -18);
  ctx.stroke();

  ctx.strokeStyle = '#d4dbe0';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(32, -22);
  ctx.lineTo(42, -12);
  ctx.moveTo(32, -22);
  ctx.lineTo(45, -34);
  ctx.moveTo(37, -17);
  ctx.lineTo(49, -29);
  ctx.moveTo(42, -12);
  ctx.lineTo(54, -24);
  ctx.stroke();
  ctx.restore();

  // Proximity alert aura when close
  if (dangerRatio > 0.65) {
    ctx.fillStyle = 'rgba(224, 60, 43, 0.9)';
    ctx.font = '900 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('! FARMER !', 4, -112 + bob);
  }

  ctx.restore();
}

export function drawObstacle(ctx, ob, time) {
  ctx.save();
  const cx = ob.x + ob.w / 2;
  const cy = ob.y + ob.h / 2;

  if (ob.type === 'oven') {
    // Rolling cast-iron roast oven
    ctx.fillStyle = '#2d2420';
    ctx.strokeStyle = '#f5b841';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(ob.x, ob.y, ob.w, ob.h - 10, 6);
    ctx.fill();
    ctx.stroke();

    // Glowing oven window
    const glow = 0.72 + Math.sin(time * 10) * 0.22;
    ctx.fillStyle = `rgba(255, 118, 24, ${glow})`;
    ctx.fillRect(ob.x + 8, ob.y + 14, ob.w - 16, ob.h - 34);
    ctx.strokeStyle = '#4f382e';
    ctx.lineWidth = 2;
    ctx.strokeRect(ob.x + 8, ob.y + 14, ob.w - 16, ob.h - 34);

    // Handle & knobs
    ctx.fillStyle = '#d9d9d9';
    ctx.fillRect(ob.x + 12, ob.y + 6, ob.w - 24, 4);
    // Wheels
    ctx.fillStyle = '#140c08';
    ctx.beginPath();
    ctx.arc(ob.x + 14, ob.y + ob.h - 6, 8, 0, Math.PI * 2);
    ctx.arc(ob.x + ob.w - 14, ob.y + ob.h - 6, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e86a17';
    ctx.stroke();
  } else if (ob.type === 'knife_fly') {
    // Flying carving knife (horizontal at head height -> SLIDE!)
    ctx.translate(cx, cy);
    // Motion streak
    ctx.fillStyle = 'rgba(255, 224, 140, 0.35)';
    ctx.fillRect(10, -4, 42, 8);
    // Blade
    ctx.fillStyle = '#e2e9ef';
    ctx.strokeStyle = '#2e3a42';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-ob.w / 2, 0);
    ctx.lineTo(ob.w / 2 - 14, -9);
    ctx.lineTo(ob.w / 2 - 14, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Wooden handle
    ctx.fillStyle = '#7a3b14';
    ctx.fillRect(ob.w / 2 - 15, -6, 16, 12);
    ctx.strokeRect(ob.w / 2 - 15, -6, 16, 12);
  } else if (ob.type === 'knife_swing') {
    // Swinging butcher cleaver suspended from above
    const pivotX = cx;
    const pivotY = ob.y - 90;
    ctx.strokeStyle = '#8b99a3';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pivotX, Math.max(0, pivotY));
    ctx.lineTo(cx, cy);
    ctx.stroke();

    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(time * 5 + ob.phase) * 0.25);
    ctx.fillStyle = '#dce4eb';
    ctx.strokeStyle = '#222b33';
    ctx.lineWidth = 2;
    ctx.fillRect(-ob.w / 2, -ob.h / 2, ob.w, ob.h);
    ctx.strokeRect(-ob.w / 2, -ob.h / 2, ob.w, ob.h);
    // Cleaver hole
    ctx.fillStyle = '#1f0f07';
    ctx.beginPath();
    ctx.arc(-ob.w / 2 + 10, -ob.h / 2 + 10, 4, 0, Math.PI * 2);
    ctx.fill();
    // Red warning stripe
    ctx.fillStyle = '#e03c2b';
    ctx.fillRect(-ob.w / 2, ob.h / 2 - 6, ob.w, 6);
  } else if (ob.type === 'trap') {
    // Bear trap on ground
    ctx.fillStyle = '#4e5961';
    ctx.strokeStyle = '#171c20';
    ctx.lineWidth = 2;
    ctx.fillRect(ob.x, ob.y + ob.h - 10, ob.w, 10);
    // Jagged teeth
    ctx.fillStyle = '#cfd9e0';
    for (let tx = ob.x + 3; tx < ob.x + ob.w - 4; tx += 9) {
      ctx.beginPath();
      ctx.moveTo(tx, ob.y + ob.h - 10);
      ctx.lineTo(tx + 4, ob.y + 2);
      ctx.lineTo(tx + 8, ob.y + ob.h - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Red trigger plate
    ctx.fillStyle = '#e03c2b';
    ctx.fillRect(ob.x + ob.w / 2 - 8, ob.y + ob.h - 13, 16, 5);
  } else if (ob.type === 'tractor') {
    // Farm tractor
    ctx.fillStyle = '#c42b1c';
    ctx.strokeStyle = '#290a06';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(ob.x + 8, ob.y + 18, ob.w - 14, ob.h - 34, 6);
    ctx.fill();
    ctx.stroke();
    // Cab
    ctx.fillStyle = '#9e1f14';
    ctx.fillRect(ob.x + ob.w - 36, ob.y, 28, 24);
    ctx.fillStyle = '#89d4e8';
    ctx.fillRect(ob.x + ob.w - 32, ob.y + 4, 20, 14);
    // Exhaust pipe
    ctx.fillStyle = '#333';
    ctx.fillRect(ob.x + 14, ob.y + 2, 6, 18);
    // Big rear wheel + front wheel
    ctx.fillStyle = '#1b1410';
    ctx.beginPath();
    ctx.arc(ob.x + ob.w - 20, ob.y + ob.h - 16, 16, 0, Math.PI * 2);
    ctx.arc(ob.x + 18, ob.y + ob.h - 11, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5b841';
    ctx.beginPath();
    ctx.arc(ob.x + ob.w - 20, ob.y + ob.h - 16, 6, 0, Math.PI * 2);
    ctx.arc(ob.x + 18, ob.y + ob.h - 11, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (ob.type === 'hay') {
    // Stacked hay bale
    ctx.fillStyle = '#d99b26';
    ctx.strokeStyle = '#6b440a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#8a5210';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ob.x + 12, ob.y);
    ctx.lineTo(ob.x + 12, ob.y + ob.h);
    ctx.moveTo(ob.x + ob.w - 12, ob.y);
    ctx.lineTo(ob.x + ob.w - 12, ob.y + ob.h);
    ctx.stroke();
  } else if (ob.type === 'gravy') {
    // Boiling hot gravy hazard puddle
    ctx.fillStyle = '#6b3310';
    ctx.strokeStyle = '#f5b841';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, ob.y + ob.h - 4, ob.w / 2, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Bubbles
    ctx.fillStyle = '#f7c244';
    for (let i = 0; i < 3; i++) {
      const bx = ob.x + 16 + i * (ob.w / 3);
      const br = 3 + Math.abs(Math.sin(time * 6 + i * 2)) * 3;
      ctx.beginPath();
      ctx.arc(bx, ob.y + ob.h - 8, br, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Contextual action tag above upcoming obstacle when close
  if (ob.x > 210 && ob.x < 880) {
    ctx.fillStyle = 'rgba(20, 10, 5, 0.8)';
    ctx.fillRect(cx - 26, ob.y - 20, 52, 15);
    ctx.strokeStyle = ob.action === 'SLIDE' ? '#4cd4e0' : '#f7c244';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 26, ob.y - 20, 52, 15);
    ctx.fillStyle = ob.action === 'SLIDE' ? '#4cd4e0' : '#f7c244';
    ctx.font = '800 9px "SF Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(ob.action, cx, ob.y - 9);
  }

  ctx.restore();
}

export function drawCollectible(ctx, item, time) {
  ctx.save();
  const bob = Math.sin(time * 5 + item.x * 0.04) * 5;
  const cx = item.x;
  const cy = item.y + bob;

  // Aura ring
  const isFeather = item.type === 'feather';
  const isPower = item.type.startsWith('pw_');
  if (isFeather || isPower) {
    ctx.fillStyle = isFeather ? 'rgba(247, 194, 68, 0.25)' : 'rgba(76, 212, 224, 0.24)';
    ctx.beginPath();
    ctx.arc(cx, cy, isFeather ? 22 : 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isFeather ? '#ffd166' : '#6df2ff';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  ctx.font = isFeather ? '24px sans-serif' : '20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const glyphMap = {
    corn: '🌽',
    berry: '🍒',
    pumpkin: '🎃',
    feather: '🪶',
    pw_shield: '🛡️',
    pw_turbo: '🔥',
    pw_magnet: '🧲',
  };
  ctx.fillText(glyphMap[item.type] || '⭐', cx, cy);

  if (isFeather) {
    ctx.font = '800 8px "SF Mono", monospace';
    ctx.fillStyle = '#ffe285';
    ctx.fillText('GOLD', cx, cy + 20);
  } else if (isPower) {
    ctx.font = '800 8px "SF Mono", monospace';
    ctx.fillStyle = '#6df2ff';
    ctx.fillText(item.type.replace('pw_', '').toUpperCase(), cx, cy + 19);
  }

  ctx.restore();
}

export function drawWorldBackground(ctx, w, h, scrollX, zone, progressPct, time) {
  // Sky gradient by zone
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  if (zone === 1) {
    sky.addColorStop(0, '#2a120a');
    sky.addColorStop(0.45, '#7a2d12');
    sky.addColorStop(1, '#e88b2e');
  } else if (zone === 2) {
    sky.addColorStop(0, '#210e08');
    sky.addColorStop(0.5, '#59200e');
    sky.addColorStop(1, '#c45218');
  } else {
    sky.addColorStop(0, '#161024');
    sky.addColorStop(0.5, '#542318');
    sky.addColorStop(1, '#d97824');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Harvest Moon
  ctx.save();
  ctx.fillStyle = 'rgba(255, 224, 130, 0.92)';
  ctx.shadowColor = '#f7c244';
  ctx.shadowBlur = 36;
  ctx.beginPath();
  ctx.arc(w * 0.78, 98, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Far parallax hills
  ctx.fillStyle = zone === 2 ? '#3b170b' : '#4a1d0d';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= w + 40; x += 40) {
    const hillY = 285 + Math.sin((x + scrollX * 0.12) * 0.006) * 32 + Math.cos((x + scrollX * 0.12) * 0.013) * 14;
    ctx.lineTo(x, hillY);
  }
  ctx.lineTo(w, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Midground silhouettes (Barns & Silos / Kitchen Arches / Pine Forest)
  const midScroll = scrollX * 0.35;
  const tileW = 260;
  const startIdx = Math.floor(midScroll / tileW) - 1;
  for (let i = startIdx; i < startIdx + 6; i++) {
    const bx = i * tileW - midScroll;
    if (zone === 1) {
      // Red Barn & Silo
      ctx.fillStyle = '#6b1c12';
      ctx.fillRect(bx + 30, 290, 96, 90);
      ctx.beginPath();
      ctx.moveTo(bx + 22, 290);
      ctx.lineTo(bx + 78, 248);
      ctx.lineTo(bx + 134, 290);
      ctx.closePath();
      ctx.fill();
      // Barn X door
      ctx.strokeStyle = '#f5d7a1';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + 62, 336, 32, 44);
      // Silo
      ctx.fillStyle = '#4f2715';
      ctx.fillRect(bx + 132, 260, 34, 120);
      ctx.beginPath();
      ctx.arc(bx + 149, 260, 17, Math.PI, 0);
      ctx.fill();
    } else if (zone === 2) {
      // Kitchen brick arches & hanging copper pots
      ctx.fillStyle = '#471a0e';
      ctx.fillRect(bx + 15, 220, 210, 165);
      ctx.fillStyle = '#752b12';
      ctx.beginPath();
      ctx.arc(bx + 120, 320, 52, Math.PI, 0);
      ctx.lineTo(bx + 172, 385);
      ctx.lineTo(bx + 68, 385);
      ctx.closePath();
      ctx.fill();
      // Hanging pot
      ctx.strokeStyle = '#c9863a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx + 120, 220);
      ctx.lineTo(bx + 120, 264);
      ctx.stroke();
      ctx.fillStyle = '#d98a32';
      ctx.beginPath();
      ctx.arc(bx + 120, 272, 13, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Autumn forest pines & maples
      ctx.fillStyle = '#38190d';
      ctx.fillRect(bx + 62, 315, 16, 70);
      ctx.fillStyle = i % 2 === 0 ? '#a83c14' : '#c96f16';
      ctx.beginPath();
      ctx.arc(bx + 70, 290, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#263820';
      ctx.beginPath();
      ctx.moveTo(bx + 180, 235);
      ctx.lineTo(bx + 145, 380);
      ctx.lineTo(bx + 215, 380);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Wooden fence rail parallax
  const fenceScroll = scrollX * 0.72;
  ctx.fillStyle = '#5c3116';
  ctx.fillRect(0, GROUND_Y - 38, w, 6);
  ctx.fillRect(0, GROUND_Y - 20, w, 6);
  const postStep = 64;
  const pOffset = -(fenceScroll % postStep);
  for (let px = pOffset; px < w + postStep; px += postStep) {
    ctx.fillStyle = '#47240f';
    ctx.fillRect(px, GROUND_Y - 48, 9, 48);
  }

  // Ground road & grass strip
  ctx.fillStyle = zone === 2 ? '#59331d' : '#42220f';
  ctx.fillRect(0, GROUND_Y, w, h - GROUND_Y);

  // Top grass/trim edge
  ctx.fillStyle = zone === 2 ? '#b8762c' : '#8a5216';
  ctx.fillRect(0, GROUND_Y, w, 9);

  // Scrolling ground stones / speed markers
  const gStep = 72;
  const gOff = -(scrollX % gStep);
  ctx.fillStyle = 'rgba(247, 194, 68, 0.22)';
  for (let gx = gOff; gx < w + gStep; gx += gStep) {
    ctx.fillRect(gx, GROUND_Y + 26, 28, 5);
    ctx.fillStyle = 'rgba(20, 9, 4, 0.35)';
    ctx.fillRect(gx + 34, GROUND_Y + 48, 22, 6);
    ctx.fillStyle = 'rgba(247, 194, 68, 0.22)';
  }

  // Floating autumn leaves
  ctx.fillStyle = '#f28c28';
  for (let i = 0; i < 12; i++) {
    const lx = ((i * 137 - scrollX * 0.55 - time * 40) % (w + 60) + (w + 60)) % (w + 60) - 30;
    const ly = 70 + ((i * 53 + Math.sin(time * 2 + i) * 24) % 310);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(time * 2 + i);
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Final Escape Gate visible near 94%+
  if (progressPct >= 90) {
    const gateX = w - ((progressPct - 90) / 10) * (w - 260);
    ctx.save();
    ctx.fillStyle = '#38b764';
    ctx.fillRect(gateX, GROUND_Y - 190, 14, 190);
    ctx.fillRect(gateX + 86, GROUND_Y - 190, 14, 190);
    ctx.fillStyle = '#f7c244';
    ctx.fillRect(gateX - 10, GROUND_Y - 208, 120, 28);
    ctx.fillStyle = '#1b0e06';
    ctx.font = '900 13px "Impact", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ESCAPE GATE', gateX + 50, GROUND_Y - 189);
    ctx.restore();
  }
}

export function drawMinimap(ctx, w, h, state) {
  ctx.clearRect(0, 0, w, h);

  // Radar grid background
  ctx.fillStyle = '#140a05';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(184, 118, 44, 0.22)';
  ctx.lineWidth = 1;
  for (let x = 26; x < w; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();

  // Zone dividers (33% and 66%)
  const pad = 12;
  const trackW = w - pad * 2;
  ctx.strokeStyle = 'rgba(247, 194, 68, 0.35)';
  ctx.setLineDash([3, 3]);
  [0.33, 0.66].forEach((z) => {
    const zx = pad + trackW * z;
    ctx.beginPath();
    ctx.moveTo(zx, 10);
    ctx.lineTo(zx, h - 10);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Route track line
  const midY = h * 0.56;
  ctx.strokeStyle = '#5c3318';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pad, midY);
  ctx.lineTo(w - pad, midY);
  ctx.stroke();

  // Completed progress line
  const prog = Math.min(1, state.distance / state.targetDistance);
  const turkeyX = pad + trackW * prog;
  ctx.strokeStyle = '#f5b841';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(pad, midY);
  ctx.lineTo(turkeyX, midY);
  ctx.stroke();

  // Escape Gate marker at right end
  ctx.fillStyle = '#3cc46c';
  ctx.fillRect(w - pad - 4, midY - 14, 8, 28);
  ctx.font = '800 8px "SF Mono", monospace';
  ctx.fillStyle = '#9ef7b8';
  ctx.textAlign = 'right';
  ctx.fillText('GATE', w - 6, 14);

  // Upcoming obstacles mapped ahead of turkey
  state.obstacles.forEach((ob) => {
    if (ob.x > 160) {
      const aheadM = (ob.x - 220) / 14;
      const ox = pad + trackW * Math.min(0.98, (state.distance + aheadM) / state.targetDistance);
      ctx.fillStyle = '#eb6b1c';
      ctx.beginPath();
      ctx.arc(ox, midY - 9, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Farmer marker behind turkey
  const farmerDistRatio = Math.max(0, (state.distance - state.farmerDist) / state.targetDistance);
  const farmerX = Math.max(pad, Math.min(turkeyX - 6, pad + trackW * farmerDistRatio));
  ctx.fillStyle = '#e03c2b';
  ctx.beginPath();
  ctx.arc(farmerX, midY, 5, 0, Math.PI * 2);
  ctx.fill();

  // Turkey marker
  ctx.fillStyle = '#ffd166';
  ctx.strokeStyle = '#1b0d06';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(turkeyX, midY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Distance labels
  ctx.fillStyle = '#bfa382';
  ctx.font = '700 8px "SF Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('BARN', 6, 14);
  ctx.textAlign = 'center';
  ctx.fillText('KITCHEN', w * 0.5, 14);
  ctx.fillText(`${Math.floor(state.distance)}m / ${state.targetDistance}m`, w * 0.5, h - 7);
}

export function drawTitleScene(bgCtx, bgW, bgH, heroCtx, heroW, heroH, t) {
  // Fullscreen sunset farm backdrop
  drawWorldBackground(bgCtx, bgW, bgH, t * 75, 1, 20, t);
  // Animated farmer silhouette chasing in background
  drawFarmer(bgCtx, 130 + Math.sin(t * 1.5) * 14, GROUND_Y + 80, t * 8, 0.3);

  // Hero Turkey showcase canvas
  heroCtx.clearRect(0, 0, heroW, heroH);
  const grad = heroCtx.createRadialGradient(heroW / 2, heroH / 2, 18, heroW / 2, heroH / 2, 200);
  grad.addColorStop(0, '#5c260e');
  grad.addColorStop(1, '#1b0c06');
  heroCtx.fillStyle = grad;
  heroCtx.fillRect(0, 0, heroW, heroH);

  // Subtle HUD targeting reticle behind turkey
  heroCtx.strokeStyle = 'rgba(247, 194, 68, 0.25)';
  heroCtx.lineWidth = 1.5;
  heroCtx.beginPath();
  heroCtx.arc(heroW / 2, heroH / 2 + 8, 86, 0, Math.PI * 2);
  heroCtx.stroke();
  heroCtx.beginPath();
  heroCtx.moveTo(heroW / 2 - 108, heroH / 2 + 8);
  heroCtx.lineTo(heroW / 2 + 108, heroH / 2 + 8);
  heroCtx.moveTo(heroW / 2, heroH / 2 - 90);
  heroCtx.lineTo(heroW / 2, heroH / 2 + 100);
  heroCtx.stroke();

  // Floor strip
  heroCtx.fillStyle = '#3d1f0e';
  heroCtx.fillRect(0, heroH - 40, heroW, 40);
  heroCtx.fillStyle = '#b8762c';
  heroCtx.fillRect(0, heroH - 40, heroW, 4);

  // Large animated hero turkey
  drawTurkey(heroCtx, heroW / 2 - 12, heroH - 40, {
    runPhase: t * 11,
    dashing: Math.sin(t * 2.2) > 0.65,
    scale: 2.15,
  });

  // Floating golden feathers around hero
  heroCtx.font = '22px sans-serif';
  heroCtx.fillText('🪶', 58, 56 + Math.sin(t * 3) * 8);
  heroCtx.fillText('🌽', heroW - 64, 68 + Math.cos(t * 2.6) * 7);
  heroCtx.fillText('🔥', heroW - 60, heroH - 64 + Math.sin(t * 4) * 5);
}
