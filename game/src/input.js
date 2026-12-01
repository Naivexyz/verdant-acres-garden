// Verdant Acres — mouse and keyboard input.
// One clear job: turn clicks and key presses into game actions, and keep
// hover state for the renderer. No game rules live here.

(function () {
  'use strict';

  var CFG = window.VerdantConfig;
  var Player = window.VerdantPlayer;
  var Render = window.VerdantRender;
  var Sfx = window.VerdantSfx;

  function inRect(px, py, r) {
    return r && px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h;
  }

  function attach(canvas, game) {
    function pos(evt) {
      var rect = canvas.getBoundingClientRect();
      var sx = canvas.width / rect.width;
      var sy = canvas.height / rect.height;
      return {
        x: (evt.clientX - rect.left) * sx,
        y: (evt.clientY - rect.top) * sy
      };
    }

    canvas.addEventListener('mousemove', function (evt) {
      var p = pos(evt);
      game.mouse = p;
      if (game.screen === 'play') {
        game.hoverBed = Player.bedAt(game.world, p.x, p.y, Render);
      } else {
        game.hoverBed = -1;
      }
    });

    canvas.addEventListener('click', function (evt) {
      var p = pos(evt);
      Sfx.unlock();
      handleClick(game, p.x, p.y);
    });

    window.addEventListener('keydown', function (evt) {
      var k = evt.key.toLowerCase();
      if (k === 'm') {
        var muted = Sfx.toggleMute();
        game.pushMessage(muted ? 'Sound muted.' : 'Sound on.');
        return;
      }
      if (game.screen === 'title' && (k === 'enter' || k === ' ')) {
        game.startGame();
        return;
      }
      if (game.screen === 'night' && (k === 'enter' || k === ' ')) {
        game.closeNight();
        return;
      }
      if (game.screen === 'over' && (k === 'enter' || k === ' ')) {
        game.resetGame();
        return;
      }
      if (k === 'p' && (game.screen === 'play' || game.screen === 'paused')) {
        game.screen = game.screen === 'play' ? 'paused' : 'play';
        game.pushMessage(game.screen === 'paused' ? 'Paused.' : 'Back to the garden.');
        return;
      }
      if (game.screen !== 'play') return;
      if (k === 'e') {
        game.endDay();
        return;
      }
      var toolIdx = ['1', '2', '3', '4', '5'].indexOf(k);
      if (toolIdx >= 0) {
        game.player.tool = CFG.toolOrder[toolIdx];
        Sfx.click();
        game.pushMessage(CFG.tools[game.player.tool].name + ' ready — ' + CFG.tools[game.player.tool].blurb);
      }
    });
  }

  function handleClick(game, px, py) {
    var z = Render.zones();
    var world = game.world;
    var player = game.player;

    if (game.screen === 'title') {
      if (inRect(px, py, z.start)) game.startGame();
      return;
    }
    if (game.screen === 'night') {
      if (inRect(px, py, z.nightNext)) game.closeNight();
      return;
    }
    if (game.screen === 'over') {
      if (inRect(px, py, z.again)) game.resetGame();
      return;
    }
    if (game.screen !== 'play') return;

    if (inRect(px, py, z.mute)) {
      var muted = Sfx.toggleMute();
      game.pushMessage(muted ? 'Sound muted.' : 'Sound on.');
      return;
    }
    if (inRect(px, py, z.endDay)) {
      game.endDay();
      return;
    }
    for (var t = 0; t < CFG.toolOrder.length; t++) {
      var tid = CFG.toolOrder[t];
      if (inRect(px, py, z.tools[tid])) {
        player.tool = tid;
        Sfx.click();
        game.pushMessage(CFG.tools[tid].name + ' ready — ' + CFG.tools[tid].blurb);
        return;
      }
    }
    for (var s = 0; s < CFG.cropOrder.length; s++) {
      var cid = CFG.cropOrder[s];
      if (inRect(px, py, z.seeds[cid])) {
        var crop = CFG.crops[cid];
        if (world.seeds[cid] > 0) {
          player.selectedSeed = cid;
          player.tool = 'plant';
          Sfx.click();
          game.pushMessage(crop.name + ' selected — ' + crop.blurb);
        } else {
          var msg = Player.buySeed(world, cid);
          game.pushMessage(msg);
          if (world.seeds[cid] > 0) player.selectedSeed = cid;
        }
        return;
      }
    }
    for (var u = 0; u < CFG.upgradeOrder.length; u++) {
      var uid = CFG.upgradeOrder[u];
      if (inRect(px, py, z.upgrades[uid])) {
        game.pushMessage(Player.buyUpgrade(world, uid));
        return;
      }
    }
    var bedIndex = Player.bedAt(world, px, py, Render);
    if (bedIndex >= 0) {
      var r = Render.bedRect(bedIndex);
      player.tx = r.x + r.w / 2;
      player.ty = Math.min(r.y + r.h + 14, 586); // stay above the bottom bar
      var msg = Player.useTool(world, player, bedIndex);
      game.pushMessage(msg);
      var kind = player.tool === 'water' ? 'water' : player.tool === 'harvest' ? 'gold' : 'leaf';
      Render.spawnParticles(r.x + r.w / 2, r.y + r.h / 2, kind);
      return;
    }
  }

  window.VerdantInput = { attach: attach };
})();
