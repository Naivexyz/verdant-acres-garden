// Verdant Acres — the garden world.
// One clear job: the state of every bed, the season calendar, the weather,
// and what happens overnight when a day ends.

(function () {
  'use strict';

  var CFG = window.VerdantConfig;
  var Random = window.VerdantRandom;

  function seasonForDay(day) {
    var idx = Math.min(3, Math.floor((day - 1) / CFG.daysPerSeason));
    return CFG.seasons[idx];
  }

  function newBed() {
    return {
      tilled: false, crop: null, progress: 0, moisture: 0,
      weed: false, aphid: false, regrown: false
    };
  }

  function newWorld(seed) {
    var rng = Random.makeRng(seed || 20261201);
    var beds = [];
    for (var i = 0; i < CFG.bedCount; i++) beds.push(newBed());
    return {
      seed: seed || 20261201,
      rng: rng,
      day: 1,
      coins: CFG.startCoins,
      seeds: Object.assign({}, CFG.startSeeds),
      harvests: { radish: 0, lettuce: 0, sunflower: 0, tomato: 0, strawberry: 0, pumpkin: 0 },
      totalHarvests: 0,
      totalEarned: 0,
      upgrades: { sprinkler: false, scarecrow: false, compost: false, greenhouse: false },
      beds: beds,
      weather: 'sunny',
      lastRain: false,
      log: [],
      stats: { planted: 0, watered: 0, cured: 0, weeded: 0, withered: 0 }
    };
  }

  function isMature(bed) {
    if (!bed.crop) return false;
    return bed.progress >= CFG.crops[bed.crop].days;
  }

  function growthStage(bed) {
    if (!bed.crop) return 0;
    var crop = CFG.crops[bed.crop];
    var ratio = Math.min(1, bed.progress / crop.days);
    if (ratio >= 1) return 3;
    if (ratio >= 0.66) return 2;
    if (ratio >= 0.33) return 1;
    return 0;
  }

  function rollWeather(world) {
    var season = seasonForDay(world.day);
    var r = world.rng.next();
    if (r < season.rain) {
      world.weather = 'rainy';
    } else if (r < season.rain + 0.25) {
      world.weather = 'cloudy';
    } else {
      world.weather = 'sunny';
    }
    return world.weather;
  }

  function score(world) {
    return world.coins + world.totalHarvests * CFG.scorePerHarvest;
  }

  function countMature(world) {
    var n = 0;
    for (var i = 0; i < world.beds.length; i++) {
      if (isMature(world.beds[i])) n++;
    }
    return n;
  }

  // Overnight: moisture carries, watered beds grow, rain waters free,
  // aphids and weeds spread, winter withers the tender crops.
  function endDay(world) {
    var season = seasonForDay(world.day);
    var events = [];
    var grown = 0;
    var withered = 0;
    var newAphids = 0;
    var newWeeds = 0;
    var ripeBefore = countMature(world);

    var rainToday = world.weather === 'rainy';
    if (rainToday) {
      for (var i = 0; i < world.beds.length; i++) {
        var b = world.beds[i];
        if (b.tilled) b.moisture = CFG.maxMoisture;
      }
      events.push('Rain fell overnight — every bed is soaked, no watering needed.');
    }

    if (world.upgrades.sprinkler) {
      for (var j = 0; j < world.beds.length; j++) {
        var sb = world.beds[j];
        if (sb.tilled && sb.moisture < CFG.maxMoisture) sb.moisture = CFG.maxMoisture;
      }
      events.push('Sprinklers watered every bed before dawn.');
    }

    for (var k = 0; k < world.beds.length; k++) {
      var bed = world.beds[k];
      if (!bed.tilled || !bed.crop) continue;
      var crop = CFG.crops[bed.crop];

      if (season.id === 'winter' && !crop.hardy && !world.upgrades.greenhouse) {
        bed.crop = null;
        bed.progress = 0;
        bed.aphid = false;
        withered++;
        world.stats.withered++;
        continue;
      }

      if (bed.aphid) continue; // aphids stall growth until sprayed

      if (bed.moisture > 0) {
        var step = 1;
        if (crop.season === season.id) step += 1; // in-season crops sprint
        bed.progress += step;
        grown++;
      }
      bed.moisture = Math.max(0, bed.moisture - 1); // soil dries slowly, moisture carries
    }

    var aphidP = world.upgrades.scarecrow ? CFG.aphidChance / 2 : CFG.aphidChance;
    for (var m = 0; m < world.beds.length; m++) {
      var pb = world.beds[m];
      if (pb.tilled && pb.crop && !pb.aphid && !isMature(pb) && world.rng.chance(aphidP)) {
        pb.aphid = true;
        newAphids++;
      }
      if (pb.tilled && !pb.crop && !pb.weed && world.rng.chance(CFG.weedChance)) {
        pb.weed = true;
        newWeeds++;
      }
    }

    if (withered > 0) {
      events.push(withered + ' tender crop(s) withered in the winter cold.');
      window.VerdantSfx.wither();
    }
    var ripeAfter = countMature(world);
    if (ripeAfter > ripeBefore) {
      events.push((ripeAfter - ripeBefore) + ' crop(s) ripened overnight — harvest them (tool 4).');
    }
    if (newAphids > 0) events.push('Aphids attacked ' + newAphids + ' bed(s) — spray them (tool 5).');
    if (newWeeds > 0) events.push('Weeds sprouted on ' + newWeeds + ' empty bed(s) — hoe them clear.');
    if (grown > 0) events.push(grown + ' crop(s) grew overnight.');

    world.day += 1;
    if (world.day <= CFG.daysPerYear) rollWeather(world);
    world.lastRain = rainToday;
    return events;
  }

  function yearOver(world) {
    return world.day > CFG.daysPerYear;
  }

  window.VerdantWorld = {
    seasonForDay: seasonForDay,
    newWorld: newWorld,
    newBed: newBed,
    isMature: isMature,
    growthStage: growthStage,
    rollWeather: rollWeather,
    score: score,
    endDay: endDay,
    yearOver: yearOver
  };
})();
