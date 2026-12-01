// Verdant Acres — the gardener and their tools.
// One clear job: the player character, every tool action on a bed, buying
// seeds, buying upgrades, and harvesting for coins.

(function () {
  'use strict';

  var CFG = window.VerdantConfig;
  var World = window.VerdantWorld;
  var Sfx = window.VerdantSfx;

  function newPlayer() {
    return {
      x: 500, y: 560, // pixel position in the garden area
      tx: 500, ty: 560, // walk target
      facing: 1,
      tool: 'hoe',
      selectedSeed: 'radish',
      walkBob: 0,
      busy: 0 // frames of action animation left
    };
  }

  function bedAt(world, px, py, layout) {
    for (var i = 0; i < world.beds.length; i++) {
      var r = layout.bedRect(i);
      if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) return i;
    }
    return -1;
  }

  function moveToward(player, dt) {
    var dx = player.tx - player.x;
    var dy = player.ty - player.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 2) {
      player.x = player.tx;
      player.y = player.ty;
      return;
    }
    var speed = 340 * dt;
    player.x += (dx / dist) * Math.min(speed, dist);
    player.y += (dy / dist) * Math.min(speed, dist);
    player.facing = dx >= 0 ? 1 : -1;
    player.walkBob += dt * 10;
  }

  // Applies the selected tool to a bed. Returns a message for the log.
  function useTool(world, player, index) {
    var bed = world.beds[index];
    var tool = player.tool;
    player.busy = 14;

    if (tool === 'hoe') {
      if (bed.weed) {
        bed.weed = false;
        world.stats.weeded++;
        Sfx.dig();
        return 'Weeds cleared.';
      }
      if (!bed.tilled) {
        bed.tilled = true;
        Sfx.dig();
        return 'Bed tilled — ready to plant.';
      }
      Sfx.error();
      return 'Already tilled. Pick a seed and plant something!';
    }

    if (tool === 'water') {
      if (!bed.tilled) { Sfx.error(); return 'Till the bed first (hoe).'; }
      if (bed.moisture >= CFG.maxMoisture) { Sfx.error(); return 'Already soaked.'; }
      bed.moisture = CFG.maxMoisture;
      world.stats.watered++;
      Sfx.water();
      return 'Watered — soil stays moist for 2 days.';
    }

    if (tool === 'plant') {
      var seedId = player.selectedSeed;
      if (!bed.tilled) { Sfx.error(); return 'Till the bed first (hoe).'; }
      if (bed.crop) { Sfx.error(); return 'Something already grows here.'; }
      if (bed.weed) { Sfx.error(); return 'Clear the weeds first (hoe).'; }
      if (world.seeds[seedId] <= 0) { Sfx.error(); return 'No ' + CFG.crops[seedId].name + ' seeds left — buy more in the shop.'; }
      world.seeds[seedId]--;
      bed.crop = seedId;
      bed.progress = 0;
      bed.regrown = false;
      world.stats.planted++;
      Sfx.plant();
      return CFG.crops[seedId].name + ' planted (' + CFG.crops[seedId].days + ' days to grow).';
    }

    if (tool === 'harvest') {
      if (!bed.crop) { Sfx.error(); return 'Nothing to harvest here.'; }
      if (!World.isMature(bed)) { Sfx.error(); return 'Not ripe yet — wait for it to mature.'; }
      return harvestBed(world, index);
    }

    if (tool === 'spray') {
      if (!bed.aphid) { Sfx.error(); return 'No aphids on this bed.'; }
      bed.aphid = false;
      world.stats.cured++;
      Sfx.spray();
      return 'Aphids sprayed — growth resumes.';
    }

    return '';
  }

  function harvestBed(world, index) {
    var bed = world.beds[index];
    var crop = CFG.crops[bed.crop];
    var price = crop.sellPrice;
    if (world.upgrades.compost) price = Math.round(price * (1 + CFG.compostBonus));
    world.coins += price;
    world.totalEarned += price;
    world.harvests[bed.crop]++;
    world.totalHarvests++;
    Sfx.harvest();
    setTimeout(function () { Sfx.coin(); }, 160);
    var msg = 'Harvested ' + crop.name + ' for ' + price + ' coins.';
    if (crop.regrow && !bed.regrown) {
      bed.regrown = true;
      bed.progress = crop.days - (crop.regrowDays || 2); // grows back faster the second time
      return msg + ' It will fruit again — keep watering it!';
    }
    bed.crop = null;
    bed.progress = 0;
    return msg;
  }

  function buySeed(world, seedId) {
    var crop = CFG.crops[seedId];
    if (world.coins < crop.seedCost) {
      Sfx.error();
      return 'Not enough coins for ' + crop.name + ' seeds (' + crop.seedCost + ').';
    }
    world.coins -= crop.seedCost;
    world.seeds[seedId]++;
    Sfx.buy();
    return 'Bought 1 ' + crop.name + ' seed for ' + crop.seedCost + ' coins.';
  }

  function buyUpgrade(world, upId) {
    var up = CFG.upgrades[upId];
    if (world.upgrades[upId]) {
      Sfx.error();
      return up.name + ' is already yours.';
    }
    if (world.coins < up.cost) {
      Sfx.error();
      return 'Not enough coins for ' + up.name + ' (' + up.cost + ').';
    }
    world.coins -= up.cost;
    world.upgrades[upId] = true;
    if (upId === 'sprinkler') {
      for (var i = 0; i < world.beds.length; i++) {
        if (world.beds[i].tilled) world.beds[i].moisture = CFG.maxMoisture;
      }
    }
    Sfx.buy();
    return up.name + ' installed! ' + up.blurb;
  }

  window.VerdantPlayer = {
    newPlayer: newPlayer,
    bedAt: bedAt,
    moveToward: moveToward,
    useTool: useTool,
    harvestBed: harvestBed,
    buySeed: buySeed,
    buyUpgrade: buyUpgrade
  };
})();
