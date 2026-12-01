// Verdant Acres — staged screenshot scenes.
// One clear job: build a deterministic, good-looking garden for each season
// when the page loads with ?shot=spring|summer|autumn|winter&seed=1, so the
// screenshots show the game at its most complete in every season.

(function () {
  'use strict';

  var CFG = window.VerdantConfig;
  var World = window.VerdantWorld;
  var Random = window.VerdantRandom;

  var SHOT_DAYS = { spring: 3, summer: 9, autumn: 15, winter: 21 };

  // [bed index, crop id, growth 0..1 of its days, watered?]
  var SHOT_PLANS = {
    spring: [
      [0, 'radish', 1.0, true], [1, 'radish', 0.5, true], [2, 'lettuce', 0.66, true],
      [3, 'lettuce', 1.0, true], [4, 'radish', 0.25, false], [5, 'lettuce', 0.33, true],
      [10, 'strawberry', 0.6, true], [11, 'strawberry', 0.4, true], [12, 'radish', 1.0, true],
      [13, 'lettuce', 0.8, false], [20, 'radish', 0.5, true], [21, 'lettuce', 0.2, true]
    ],
    summer: [
      [0, 'sunflower', 1.0, true], [1, 'sunflower', 0.66, true], [2, 'tomato', 0.75, true],
      [3, 'tomato', 1.0, true], [4, 'sunflower', 0.33, true], [5, 'tomato', 0.5, false],
      [10, 'strawberry', 1.0, true], [11, 'strawberry', 0.8, true], [12, 'radish', 1.0, true],
      [13, 'tomato', 0.9, true], [20, 'sunflower', 0.5, true], [21, 'lettuce', 1.0, true]
    ],
    autumn: [
      [0, 'pumpkin', 0.66, true], [1, 'pumpkin', 0.5, true], [2, 'pumpkin', 0.83, true],
      [3, 'tomato', 1.0, true], [4, 'strawberry', 1.0, true], [5, 'pumpkin', 0.33, false],
      [10, 'radish', 1.0, true], [11, 'lettuce', 1.0, true], [12, 'pumpkin', 1.0, true],
      [13, 'tomato', 0.6, true], [20, 'pumpkin', 0.4, true], [21, 'radish', 0.5, true]
    ],
    winter: [
      [0, 'radish', 1.0, true], [1, 'lettuce', 0.66, true], [2, 'radish', 0.5, true],
      [3, 'lettuce', 1.0, true], [4, 'radish', 0.33, true], [5, 'lettuce', 0.4, false],
      [10, 'radish', 0.8, true], [11, 'lettuce', 0.5, true], [12, 'radish', 1.0, true],
      [13, 'lettuce', 0.2, true], [20, 'radish', 0.66, true], [21, 'lettuce', 0.9, true]
    ]
  };

  // Where the gardener stands in each staged shot, so the cover differs by season.
  var GARDENER_POS = {
    spring: [560, 300],
    summer: [370, 190],
    autumn: [650, 410],
    winter: [270, 300]
  };

  function applyShot(game, season, seed) {
    var world = game.world;
    var rng = Random.makeRng((seed || 1) * 7919 + season.length * 131);
    var day = SHOT_DAYS[season] || 3;
    world.day = day;
    world.weather = season === 'winter' ? 'cloudy' : season === 'spring' ? 'rainy' : 'sunny';
    world.coins = season === 'spring' ? 86 : season === 'summer' ? 214 : season === 'autumn' ? 342 : 418;
    world.totalEarned = world.coins - CFG.startCoins + 40;
    world.totalHarvests = season === 'spring' ? 4 : season === 'summer' ? 18 : season === 'autumn' ? 31 : 40;
    world.harvests = {
      radish: season === 'spring' ? 3 : 9,
      lettuce: season === 'spring' ? 1 : 6,
      sunflower: season === 'summer' ? 3 : season === 'autumn' ? 5 : season === 'winter' ? 5 : 0,
      tomato: season === 'summer' ? 2 : season === 'autumn' ? 4 : season === 'winter' ? 4 : 0,
      strawberry: season === 'summer' ? 2 : season === 'autumn' ? 3 : season === 'winter' ? 3 : 0,
      pumpkin: season === 'autumn' ? 4 : season === 'winter' ? 4 : 0
    };
    world.seeds = { radish: 4, lettuce: 3, sunflower: 2, tomato: 2, strawberry: 1, pumpkin: 2 };
    if (season === 'summer' || season === 'autumn' || season === 'winter') world.upgrades.sprinkler = true;
    if (season === 'autumn' || season === 'winter') world.upgrades.compost = true;
    if (season === 'winter') {
      world.upgrades.greenhouse = true;
      world.upgrades.scarecrow = true;
    }
    if (season === 'autumn') world.upgrades.scarecrow = true;

    // Till a band of beds so the garden reads as worked, not empty.
    for (var i = 0; i < world.beds.length; i++) {
      var row = Math.floor(i / CFG.cols);
      if (row < 3) world.beds[i].tilled = true;
    }
    var plan = SHOT_PLANS[season] || SHOT_PLANS.spring;
    for (var p = 0; p < plan.length; p++) {
      var entry = plan[p];
      var bed = world.beds[entry[0]];
      var crop = CFG.crops[entry[1]];
      bed.tilled = true;
      bed.crop = entry[1];
      bed.progress = crop.days * entry[2];
      bed.moisture = entry[3] ? CFG.maxMoisture : 0;
    }
    // A little life: one weedy empty bed, one aphid bed (not on a mature crop).
    world.beds[24].weed = true;
    world.beds[24].tilled = true;
    var aphidBed = world.beds[15];
    aphidBed.tilled = true;
    aphidBed.crop = 'lettuce';
    aphidBed.progress = 1;
    aphidBed.aphid = true;

    game.player.tool = 'water';
    game.player.selectedSeed = season === 'autumn' ? 'pumpkin' : season === 'summer' ? 'tomato' : 'lettuce';
    var gpos = GARDENER_POS[season] || GARDENER_POS.spring;
    game.player.x = gpos[0];
    game.player.y = gpos[1];
    game.player.tx = gpos[0];
    game.player.ty = gpos[1];
    game.screen = 'play';
    game.messages = [
      World.seasonForDay(day).name + ' — Day ' + day + ' of 24. The garden is coming alive.',
      'Watered beds grow overnight. In-season crops grow twice as fast.'
    ];
    // Keep the seeded rng deterministic for any later rolls.
    world.rng = rng;
  }

  window.VerdantShots = { applyShot: applyShot, shotDays: SHOT_DAYS };
})();
