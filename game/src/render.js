// Verdant Acres — everything on screen.
// One clear job: draw the garden, the gardener, the HUD, the shop panels and
// every screen (title, night summary, paused, game over) on the canvas.

(function () {
  'use strict';

  var CFG = window.VerdantConfig;
  var World = window.VerdantWorld;

  var L = {
    gardenX: 24, gardenY: 64, bedW: 92, bedH: 100, gapX: 6, gapY: 6,
    panelX: 1012, panelW: 244,
    bottomY: 600
  };

  var particles = [];

  function bedRect(i) {
    var col = i % CFG.cols;
    var row = Math.floor(i / CFG.cols);
    return {
      x: L.gardenX + col * (L.bedW + L.gapX),
      y: L.gardenY + row * (L.bedH + L.gapY),
      w: L.bedW, h: L.bedH
    };
  }

  function spawnParticles(x, y, kind) {
    for (var i = 0; i < 14; i++) {
      particles.push({
        x: x + (Math.random() - 0.5) * 40,
        y: y + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 60,
        vy: -40 - Math.random() * 60,
        life: 0.6 + Math.random() * 0.4,
        kind: kind
      });
    }
  }

  function updateParticles(dt) {
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 160 * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function drawParticles(ctx) {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
      ctx.fillStyle = p.kind === 'water' ? '#4da6ff' : p.kind === 'gold' ? '#ffd94d' : '#8dff7a';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCrop(ctx, crop, stage, cx, cy, s) {
    // s = scale; stage 0 sprout .. 3 mature. Every crop readable at each stage.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    if (stage === 0) {
      ctx.strokeStyle = '#2f7d32';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -10); ctx.stroke();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath(); ctx.ellipse(-5, -11, 5, 3, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5, -11, 5, 3, 0.5, 0, Math.PI * 2); ctx.fill();
    } else if (stage === 1) {
      ctx.strokeStyle = '#2f7d32';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -16); ctx.stroke();
      ctx.fillStyle = crop.leaf;
      for (var a = 0; a < 4; a++) {
        var ang = (a / 4) * Math.PI * 2 + 0.4;
        ctx.beginPath();
        ctx.ellipse(Math.cos(ang) * 7, -14 + Math.sin(ang) * 5, 6, 3.5, ang, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (stage === 2) {
      ctx.strokeStyle = '#2f7d32';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -22); ctx.stroke();
      ctx.fillStyle = crop.leaf;
      for (var b = 0; b < 5; b++) {
        var ang2 = (b / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(ang2) * 10, -18 + Math.sin(ang2) * 7, 8, 4.5, ang2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(0, -24, 4, 0, Math.PI * 2); ctx.fill();
    } else {
      drawMatureCrop(ctx, crop);
    }
    ctx.restore();
  }

  function drawMatureCrop(ctx, crop) {
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 3;
    if (crop.id === 'radish') {
      ctx.fillStyle = '#3f9e4d';
      ctx.beginPath(); ctx.ellipse(-6, -20, 6, 10, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(6, -20, 6, 10, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(0, -6, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-4, -9, 3, 0, Math.PI * 2); ctx.fill();
    } else if (crop.id === 'lettuce') {
      ctx.fillStyle = crop.leaf;
      for (var i = 0; i < 6; i++) {
        var ang = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(ang) * 9, -12 + Math.sin(ang) * 8, 10, 7, ang, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#c8f169';
      ctx.beginPath(); ctx.arc(0, -12, 8, 0, Math.PI * 2); ctx.fill();
    } else if (crop.id === 'sunflower') {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30); ctx.stroke();
      ctx.fillStyle = '#4c9a3f';
      ctx.beginPath(); ctx.ellipse(-8, -14, 7, 4, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7a4a21';
      ctx.beginPath(); ctx.arc(0, -34, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.fruit;
      for (var p = 0; p < 10; p++) {
        var pa = (p / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(pa) * 13, -34 + Math.sin(pa) * 13, 5, 3, pa, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#8d5a2b';
      ctx.beginPath(); ctx.arc(0, -34, 6, 0, Math.PI * 2); ctx.fill();
    } else if (crop.id === 'tomato') {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -24); ctx.stroke();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath(); ctx.ellipse(-9, -16, 8, 5, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(9, -18, 8, 5, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(-7, -8, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(7, -10, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -22, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-9, -10, 2, 0, Math.PI * 2); ctx.fill();
    } else if (crop.id === 'strawberry') {
      ctx.fillStyle = crop.leaf;
      for (var q = 0; q < 5; q++) {
        var qa = (q / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(qa) * 10, -12 + Math.sin(qa) * 7, 8, 5, qa, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(-8, -4, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(8, -6, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -14, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(8, -16, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-8, -13, 3, 0, Math.PI * 2); ctx.fill();
    } else if (crop.id === 'pumpkin') {
      ctx.fillStyle = crop.leaf;
      ctx.beginPath(); ctx.ellipse(-12, -8, 9, 5, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(12, -8, 9, 5, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2f7d32';
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(2, -18, 6, -20); ctx.stroke();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(0, -4, 15, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e56b00';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-6, -13); ctx.quadraticCurveTo(-7, -4, -6, 5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, -13); ctx.quadraticCurveTo(7, -4, 6, 5); ctx.stroke();
    }
  }

  function drawBed(ctx, world, index, hover) {
    var bed = world.beds[index];
    var r = bedRect(index);
    ctx.save();
    if (hover) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 8);
      ctx.fill();
    }
    // soil
    ctx.fillStyle = bed.tilled ? (bed.moisture > 0 ? '#5d3a1e' : '#7a4a26') : '#8fce62';
    roundRect(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.fill();
    if (bed.tilled) {
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (var f = 0; f < 3; f++) {
        ctx.beginPath();
        ctx.moveTo(r.x + 8, r.y + 24 + f * 26);
        ctx.lineTo(r.x + r.w - 8, r.y + 24 + f * 26);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#6db84f';
      for (var g = 0; g < 5; g++) {
        var gx = r.x + 12 + g * 17;
        ctx.beginPath();
        ctx.moveTo(gx, r.y + r.h - 10);
        ctx.lineTo(gx + 3, r.y + r.h - 22);
        ctx.lineTo(gx + 6, r.y + r.h - 10);
        ctx.fill();
      }
    }
    if (bed.crop) {
      var stage = World.growthStage(bed);
      drawCrop(ctx, CFG.crops[bed.crop], stage, r.x + r.w / 2, r.y + r.h - 18, stage === 3 ? 1.15 : 1);
      if (World.isMature(bed)) {
        ctx.fillStyle = '#ffd94d';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('READY!', r.x + r.w / 2, r.y + 16);
      }
    }
    if (bed.weed) {
      ctx.strokeStyle = '#2e7d32';
      ctx.lineWidth = 2.5;
      for (var w = 0; w < 4; w++) {
        var wx = r.x + 16 + w * 20;
        ctx.beginPath();
        ctx.moveTo(wx, r.y + r.h - 12);
        ctx.quadraticCurveTo(wx + 4, r.y + r.h - 34, wx + 10, r.y + r.h - 40);
        ctx.stroke();
      }
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('WEED', r.x + 6, r.y + 14);
    }
    if (bed.aphid) {
      ctx.fillStyle = '#222';
      for (var a = 0; a < 5; a++) {
        ctx.beginPath();
        ctx.arc(r.x + 20 + a * 13, r.y + 22 + (a % 2) * 8, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ff5252';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('APHIDS!', r.x + r.w - 6, r.y + 14);
      ctx.textAlign = 'left';
    }
    if (bed.moisture > 0 && bed.tilled) {
      ctx.fillStyle = '#4da6ff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(bed.moisture === 2 ? '💧💧' : '💧', r.x + r.w - 6, r.y + r.h - 6);
      ctx.textAlign = 'left';
    }
    ctx.restore();
  }

  function drawGardener(ctx, player, tool) {
    var bob = Math.abs(Math.sin(player.walkBob)) * 2;
    var x = player.x;
    var y = player.y - bob;
    ctx.save();
    ctx.translate(x, y);
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(0, 16, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
    // legs
    ctx.strokeStyle = '#3e2723';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-5, 4); ctx.lineTo(-6, 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, 4); ctx.lineTo(6, 16); ctx.stroke();
    // body (overalls)
    ctx.fillStyle = '#2e7d32';
    roundRect(ctx, -11, -12, 22, 18, 6);
    ctx.fill();
    ctx.fillStyle = '#1565c0';
    ctx.fillRect(-11, -2, 22, 8);
    // head
    ctx.fillStyle = '#ffcc9e';
    ctx.beginPath(); ctx.arc(0, -20, 9, 0, Math.PI * 2); ctx.fill();
    // straw hat
    ctx.fillStyle = '#f9d976';
    ctx.beginPath(); ctx.ellipse(0, -26, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -27, 8, Math.PI, 0); ctx.fill();
    // watering can in hand when that tool is picked, else the tool
    var canX = player.facing * 14;
    if (tool === 'water') {
      ctx.fillStyle = '#78909c';
      roundRect(ctx, canX - 7, -12, 14, 10, 3);
      ctx.fill();
      ctx.strokeStyle = '#78909c';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(canX + 7, -8); ctx.lineTo(canX + 14, -14); ctx.stroke();
      ctx.fillStyle = '#4da6ff';
      ctx.beginPath(); ctx.arc(canX + 15, -15, 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (tool === 'hoe') {
      ctx.strokeStyle = '#8d6e63';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(canX, -10); ctx.lineTo(canX + 6, -24); ctx.stroke();
      ctx.strokeStyle = '#b0bec5';
      ctx.beginPath(); ctx.moveTo(canX + 6, -24); ctx.lineTo(canX + 14, -20); ctx.stroke();
    } else if (tool === 'harvest') {
      ctx.fillStyle = '#a1887f';
      roundRect(ctx, canX - 6, -6, 14, 10, 3);
      ctx.fill();
      ctx.fillStyle = '#e2492f';
      ctx.beginPath(); ctx.arc(canX - 1, -8, 3, 0, Math.PI * 2); ctx.fill();
    } else if (tool === 'spray') {
      ctx.fillStyle = '#90caf9';
      roundRect(ctx, canX - 4, -16, 8, 12, 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#8d6e63';
      ctx.beginPath(); ctx.arc(canX, -8, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7ed957';
      ctx.beginPath(); ctx.arc(canX, -12, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Clickable zones, shared by input.js so hit-testing matches drawing.
  function zones() {
    var z = { tools: {}, seeds: {}, upgrades: {}, endDay: null, start: null, nightNext: null, again: null, mute: null };
    var y = L.gardenY + 16;
    for (var t = 0; t < CFG.toolOrder.length; t++) {
      z.tools[CFG.toolOrder[t]] = { x: L.panelX + t * 48, y: y, w: 44, h: 40 };
    }
    y += 52;
    for (var s = 0; s < CFG.cropOrder.length; s++) {
      z.seeds[CFG.cropOrder[s]] = { x: L.panelX, y: y + s * 27, w: L.panelW, h: 25 };
    }
    y += 6 * 27 + 12;
    for (var u = 0; u < CFG.upgradeOrder.length; u++) {
      z.upgrades[CFG.upgradeOrder[u]] = { x: L.panelX, y: y + u * 31, w: L.panelW, h: 29 };
    }
    y += 4 * 31 + 10;
    z.harvest = { x: L.panelX, y: y, w: L.panelW, h: 48 };
    y += 58;
    z.endDay = { x: L.panelX, y: y, w: L.panelW, h: 44 };
    z.start = { x: 490, y: 520, w: 300, h: 56 };
    z.nightNext = { x: 490, y: 560, w: 300, h: 52 };
    z.again = { x: 490, y: 560, w: 300, h: 52 };
    z.mute = { x: 1236, y: 8, w: 36, h: 36 };
    return z;
  }

  function drawTopBar(ctx, world) {
    var season = World.seasonForDay(world.day);
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(0, 0, CFG.canvasWidth, 56);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🌻 Verdant Acres', 16, 36);
    // season calendar: 24 day cells
    var calX = 300;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(season.name + '  ·  Day ' + world.day + ' / 24', calX, 18);
    for (var d = 1; d <= 24; d++) {
      var s = World.seasonForDay(d);
      var cx = calX + (d - 1) * 17;
      ctx.fillStyle = s.id === season.id ? s.sky : '#5d4037';
      if (d === world.day) ctx.fillStyle = '#ffd94d';
      roundRect(ctx, cx, 24, 15, 22, 3);
      ctx.fill();
      ctx.fillStyle = d === world.day ? '#3e2723' : '#fff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(d), cx + 7.5, 39);
      ctx.textAlign = 'left';
    }
    // coins / score / weather
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('🪙 ' + world.coins, 1080, 24);
    ctx.fillStyle = '#fff';
    ctx.fillText('Score ' + World.score(world), 1080, 46);
    var wIcon = world.weather === 'rainy' ? 'Rain' : world.weather === 'cloudy' ? 'Cloudy' : 'Sunny';
    ctx.font = '14px sans-serif';
    ctx.fillText(wIcon, 1224, 24);
    ctx.fillText('Year 1', 1224, 46);
    // mute button (top-right corner)
    ctx.fillStyle = '#5d4037';
    roundRect(ctx, 1236, 8, 36, 36, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(window.VerdantSfx.isMuted() ? '✕' : '♪', 1254, 31);
    ctx.textAlign = 'left';
    ctx.textAlign = 'left';
  }

  function drawPanel(ctx, world, player) {
    var z = zones();
    ctx.fillStyle = 'rgba(62,39,35,0.92)';
    roundRect(ctx, L.panelX - 8, L.gardenY - 4, L.panelW + 16, 540, 10);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('TOOLS  (keys 1–5)', L.panelX, z.tools[CFG.toolOrder[0]].y - 4);
    for (var t = 0; t < CFG.toolOrder.length; t++) {
      var tid = CFG.toolOrder[t];
      var tr = z.tools[tid];
      var sel = player.tool === tid;
      ctx.fillStyle = sel ? '#ffd94d' : '#6d4c41';
      roundRect(ctx, tr.x, tr.y, tr.w, tr.h, 6);
      ctx.fill();
      ctx.fillStyle = sel ? '#3e2723' : '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      var label = { hoe: '⛏ Hoe', water: '💧 Water', plant: '🌱 Plant', harvest: '🧺 Pick', spray: '🧴 Spray' }[tid];
      ctx.fillText(label.split(' ')[0], tr.x + tr.w / 2, tr.y + 16);
      ctx.font = '10px sans-serif';
      ctx.fillText(label.split(' ')[1] || '', tr.x + tr.w / 2, tr.y + 30);
      ctx.textAlign = 'left';
    }

    var y = z.seeds[CFG.cropOrder[0]].y - 2;
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('SEED SHOP  (click to select)', L.panelX, y);
    y += 8;
    for (var s = 0; s < CFG.cropOrder.length; s++) {
      var cid = CFG.cropOrder[s];
      var crop = CFG.crops[cid];
      var sr = z.seeds[cid];
      var selected = player.selectedSeed === cid;
      ctx.fillStyle = selected ? '#c8e6c9' : '#5d4037';
      roundRect(ctx, sr.x, sr.y, sr.w, sr.h, 5);
      ctx.fill();
      ctx.fillStyle = selected ? '#1b5e20' : '#fff';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(crop.name + '  ·  ' + crop.days + 'd  ·  ' + crop.sellPrice + 'c', sr.x + 6, sr.y + 17);
      ctx.textAlign = 'right';
      ctx.fillText('🌱×' + world.seeds[cid] + '   ' + crop.seedCost + 'c', sr.x + sr.w - 6, sr.y + 17);
      ctx.textAlign = 'left';
    }

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('UPGRADES', L.panelX, z.upgrades[CFG.upgradeOrder[0]].y - 2);
    for (var u = 0; u < CFG.upgradeOrder.length; u++) {
      var uid = CFG.upgradeOrder[u];
      var up = CFG.upgrades[uid];
      var ur = z.upgrades[uid];
      var owned = world.upgrades[uid];
      ctx.fillStyle = owned ? '#2e7d32' : '#5d4037';
      roundRect(ctx, ur.x, ur.y, ur.w, ur.h, 5);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText((owned ? '✓ ' : '') + up.name, ur.x + 6, ur.y + 19);
      ctx.textAlign = 'right';
      ctx.fillText(owned ? 'OWNED' : up.cost + 'c', ur.x + ur.w - 6, ur.y + 19);
      ctx.textAlign = 'left';
    }

    var hr = z.harvest;
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('HARVEST  (sold: ' + world.totalHarvests + ')', L.panelX, hr.y + 13);
    var parts = [];
    for (var h = 0; h < CFG.cropOrder.length; h++) {
      var hid = CFG.cropOrder[h];
      if (world.harvests[hid] > 0) parts.push(CFG.crops[hid].name + ' ×' + world.harvests[hid]);
    }
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#ffe082';
    if (parts.length) {
      ctx.fillText(parts.slice(0, 3).join('   '), L.panelX, hr.y + 30);
      if (parts.length > 3) ctx.fillText(parts.slice(3).join('   '), L.panelX, hr.y + 46);
    } else {
      ctx.fillText('Nothing picked yet — harvest ripe crops!', L.panelX, hr.y + 30);
    }

    var er = z.endDay;
    ctx.fillStyle = '#ff7043';
    roundRect(ctx, er.x, er.y, er.w, er.h, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌙  End Day  (E)', er.x + er.w / 2, er.y + 29);
    ctx.textAlign = 'left';
  }

  function drawBottom(ctx, game) {
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(0, L.bottomY, CFG.canvasWidth, CFG.canvasHeight - L.bottomY);
    ctx.fillStyle = '#ffe082';
    ctx.font = '14px sans-serif';
    var msgs = game.messages.slice(-2);
    for (var i = 0; i < msgs.length; i++) {
      ctx.fillText('• ' + msgs[i], 24, L.bottomY + 26 + i * 24);
    }
    ctx.fillStyle = '#bcaaa4';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Click a bed to use the tool  ·  1–5 tools  ·  E end day  ·  P pause  ·  M mute', 1256, L.bottomY + 26);
    ctx.fillText('Score = coins + 5 per harvest  ·  In-season crops grow twice as fast  ·  Winter withers tender crops', 1256, L.bottomY + 50);
    ctx.textAlign = 'left';
  }

  function drawTitle(ctx, game) {
    var season = World.seasonForDay(1);
    ctx.fillStyle = season.sky;
    ctx.fillRect(0, 0, CFG.canvasWidth, CFG.canvasHeight);
    ctx.fillStyle = '#7cc46a';
    ctx.fillRect(0, 420, CFG.canvasWidth, 300);
    // decorative beds
    for (var i = 0; i < 5; i++) {
      ctx.fillStyle = '#7a4a26';
      roundRect(ctx, 140 + i * 210, 470, 170, 90, 8);
      ctx.fill();
    }
    var demo = ['radish', 'lettuce', 'sunflower', 'tomato', 'strawberry'];
    for (var d = 0; d < demo.length; d++) {
      drawCrop(ctx, CFG.crops[demo[d]], 3, 225 + d * 210, 540, 1.6);
    }
    ctx.fillStyle = '#2e4a1f';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌻 Verdant Acres 🌻', 640, 150);
    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = '#3e2723';
    ctx.fillText('Grow 6 crops on 50 beds through 4 seasons — 24 days, one year, top score wins.', 640, 200);
    ctx.font = '18px sans-serif';
    ctx.fillText('Radish 2d · Lettuce 3d · Sunflower 3d · Tomato 4d · Strawberry 5d (picks twice) · Pumpkin 6d', 640, 240);
    ctx.fillText('Water carries between days · Rain waters free · Aphids & weeds strike overnight', 640, 272);
    ctx.fillText('In-season crops grow twice as fast · Winter withers tender crops (unless you own the Greenhouse)', 640, 304);
    var z = zones();
    ctx.fillStyle = '#ff7043';
    roundRect(ctx, z.start.x, z.start.y, z.start.w, z.start.h, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('▶  Start Gardening', 640, z.start.y + 37);
    ctx.fillStyle = '#3e2723';
    ctx.font = '15px sans-serif';
    ctx.fillText('Mouse + keyboard  ·  1–5 tools, click a bed to work it, E ends the day', 640, 620);
    ctx.fillText('Verdant Acres — an original game. No network, no libraries, sounds synthesized live.', 640, 648);
    ctx.textAlign = 'left';
  }

  function drawNight(ctx, game) {
    ctx.fillStyle = 'rgba(20,16,40,0.72)';
    ctx.fillRect(0, 0, CFG.canvasWidth, CFG.canvasHeight);
    ctx.fillStyle = '#fff8e1';
    roundRect(ctx, 340, 110, 600, 420, 14);
    ctx.fill();
    ctx.fillStyle = '#3e2723';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌙  Night ' + (game.world.day - 1) + ' — Day ' + game.world.day + ' begins', 640, 165);
    ctx.font = '16px sans-serif';
    var events = game.nightEvents;
    if (!events.length) events = ['A quiet night. The garden rests.'];
    for (var i = 0; i < events.length && i < 8; i++) {
      ctx.fillText('• ' + events[i], 640, 210 + i * 30);
    }
    var w = game.world;
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('Coins: ' + w.coins + '   ·   Harvests: ' + w.totalHarvests + '   ·   Score: ' + World.score(w), 640, 470);
    ctx.fillText('Tomorrow: ' + World.seasonForDay(w.day).name + ' — ' + (w.weather === 'rainy' ? 'rain expected, beds water free' : w.weather === 'cloudy' ? 'cloudy skies' : 'a sunny day'), 640, 500);
    var z = zones();
    ctx.fillStyle = '#2e7d32';
    roundRect(ctx, z.nightNext.x, z.nightNext.y, z.nightNext.w, z.nightNext.h, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('☀️  Start Day ' + w.day, 640, z.nightNext.y + 34);
    ctx.textAlign = 'left';
  }

  function drawPaused(ctx) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, CFG.canvasWidth, CFG.canvasHeight);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Paused', 640, 340);
    ctx.font = '18px sans-serif';
    ctx.fillText('Press P to keep gardening', 640, 380);
    ctx.textAlign = 'left';
  }

  function drawGameOver(ctx, game) {
    var w = game.world;
    ctx.fillStyle = '#1b5e20';
    ctx.fillRect(0, 0, CFG.canvasWidth, CFG.canvasHeight);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 52px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌻  Harvest Year Complete!  🌻', 640, 150);
    ctx.font = '26px sans-serif';
    ctx.fillText('24 days, 4 seasons — the garden is put to bed for winter.', 640, 200);
    ctx.font = 'bold 34px sans-serif';
    ctx.fillStyle = '#ffd94d';
    ctx.fillText('Final Score: ' + World.score(w), 640, 280);
    ctx.fillStyle = '#fff';
    ctx.font = '20px sans-serif';
    ctx.fillText('Coins banked: ' + w.coins + '   ·   Crops harvested: ' + w.totalHarvests + ' (×5 pts each)', 640, 330);
    ctx.fillText('Coins earned all year: ' + w.totalEarned + '   ·   Planted: ' + w.stats.planted + '   ·   Watered: ' + w.stats.watered, 640, 365);
    ctx.fillText('Aphids cured: ' + w.stats.cured + '   ·   Weeds cleared: ' + w.stats.weeded + '   ·   Withered: ' + w.stats.withered, 640, 400);
    var z = zones();
    ctx.fillStyle = '#ff7043';
    roundRect(ctx, z.again.x, z.again.y, z.again.w, z.again.h, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('↻  Play Again', 640, z.again.y + 34);
    ctx.textAlign = 'left';
  }

  function draw(ctx, game) {
    var w = game.world;
    if (game.screen === 'title') {
      drawTitle(ctx, game);
      return;
    }
    var season = World.seasonForDay(Math.min(w.day, 24));
    ctx.fillStyle = season.sky;
    ctx.fillRect(0, 0, CFG.canvasWidth, CFG.canvasHeight);
    ctx.fillStyle = season.grass;
    ctx.fillRect(0, L.gardenY - 8, L.panelX - 16, 540);
    // garden fence
    ctx.strokeStyle = '#8d6e63';
    ctx.lineWidth = 4;
    ctx.strokeRect(L.gardenX - 8, L.gardenY - 8, 10 * (L.bedW + L.gapX) - L.gapX + 16, 5 * (L.bedH + L.gapY) - L.gapY + 16);
    for (var i = 0; i < w.beds.length; i++) {
      drawBed(ctx, w, i, game.hoverBed === i);
    }
    drawGardener(ctx, game.player, game.player.tool);
    drawParticles(ctx);
    drawTopBar(ctx, w);
    drawPanel(ctx, w, game.player);
    drawBottom(ctx, game);
    if (game.screen === 'night') drawNight(ctx, game);
    if (game.screen === 'paused') drawPaused(ctx);
    if (game.screen === 'over') drawGameOver(ctx, game);
  }

  window.VerdantRender = {
    layout: L,
    bedRect: bedRect,
    zones: zones,
    spawnParticles: spawnParticles,
    updateParticles: updateParticles,
    draw: draw,
    drawCrop: drawCrop
  };
})();
