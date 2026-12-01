// Verdant Acres — boot, game loop and screens.
// One clear job: own the game object, run the frame loop, and move between
// title / play / night / paused / game-over. Rules live in world.js and
// player.js; drawing lives in render.js.

(function () {
  'use strict';

  var CFG = window.VerdantConfig;
  var World = window.VerdantWorld;
  var Player = window.VerdantPlayer;
  var Render = window.VerdantRender;
  var Input = window.VerdantInput;
  var Sfx = window.VerdantSfx;
  var Shots = window.VerdantShots;

  function newGame(seed) {
    var game = {
      screen: 'title',
      world: World.newWorld(seed),
      player: Player.newPlayer(),
      messages: ['Welcome to Verdant Acres! Till a bed, plant a seed, water it daily.'],
      nightEvents: [],
      hoverBed: -1,
      mouse: { x: 0, y: 0 }
    };
    game.pushMessage = function (msg) {
      if (!msg) return;
      game.messages.push(msg);
      if (game.messages.length > 6) game.messages.shift();
    };
    game.startGame = function () {
      game.screen = 'play';
      World.rollWeather(game.world);
      Sfx.unlock();
      Sfx.dayEnd();
      game.pushMessage('Day 1 — Spring. The soil is yours. Hoe a bed to begin!');
    };
    game.endDay = function () {
      if (game.screen !== 'play') return;
      var events = World.endDay(game.world);
      game.nightEvents = events;
      Sfx.dayEnd();
      if (World.yearOver(game.world)) {
        game.screen = 'over';
        game.pushMessage('The year is over! Final score: ' + World.score(game.world) + '.');
      } else {
        game.screen = 'night';
      }
    };
    game.closeNight = function () {
      if (game.screen !== 'night') return;
      game.screen = 'play';
      game.pushMessage('Day ' + game.world.day + ' — ' + World.seasonForDay(game.world.day).name + '.');
    };
    game.resetGame = function () {
      var fresh = newGame(game.world.seed);
      game.world = fresh.world;
      game.player = fresh.player;
      game.messages = fresh.messages;
      game.nightEvents = [];
      game.screen = 'title';
    };
    return game;
  }

  function boot() {
    var canvas = document.getElementById('game');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var params = new URLSearchParams(window.location.search);
    var seed = parseInt(params.get('seed') || '20261201', 10) || 20261201;

    var game = newGame(seed);
    window.VerdantGame = game; // exposed for playtests and screenshots
    Input.attach(canvas, game);

    // Pause when the tab is hidden so a day never ends while you are away.
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && game.screen === 'play') game.screen = 'paused';
    });

    // Staged screenshot mode: ?shot=spring|summer|autumn|winter
    var shot = params.get('shot');
    if (shot) {
      Shots.applyShot(game, shot, seed);
    }

    var last = performance.now();
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (game.screen === 'play') {
        Player.moveToward(game.player, dt);
        if (game.player.busy > 0) game.player.busy--;
      }
      Render.updateParticles(dt);
      Render.draw(ctx, game);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
