// Verdant Acres — tuning and content tables.
// One clear job: every number the game balances on lives here, nowhere else.

(function () {
  'use strict';

  var CROPS = {
    radish: {
      id: 'radish', name: 'Radish', days: 2, seedCost: 3, sellPrice: 9,
      season: 'any', hardy: true, regrow: false,
      leaf: '#3f9e4d', fruit: '#e2492f', blurb: 'Fast cash, any season.'
    },
    lettuce: {
      id: 'lettuce', name: 'Lettuce', days: 3, seedCost: 4, sellPrice: 12,
      season: 'spring', hardy: true, regrow: false,
      leaf: '#7ed957', fruit: '#a8e063', blurb: 'Spring favourite, hardy.'
    },
    sunflower: {
      id: 'sunflower', name: 'Sunflower', days: 3, seedCost: 5, sellPrice: 15,
      season: 'summer', hardy: false, regrow: false,
      leaf: '#4c9a3f', fruit: '#ffc93c', blurb: 'Tall, sunny, summer gold.'
    },
    tomato: {
      id: 'tomato', name: 'Tomato', days: 4, seedCost: 8, sellPrice: 24,
      season: 'summer', hardy: false, regrow: false,
      leaf: '#2f7d32', fruit: '#e5383b', blurb: 'Slow but pays the rent.'
    },
    strawberry: {
      id: 'strawberry', name: 'Strawberry', days: 5, seedCost: 10, sellPrice: 30,
      season: 'spring', hardy: false, regrow: true, regrowDays: 2,
      leaf: '#388e3c', fruit: '#ff4d6d', blurb: 'Picks twice — plant once, harvest twice.'
    },
    pumpkin: {
      id: 'pumpkin', name: 'Pumpkin', days: 6, seedCost: 14, sellPrice: 42,
      season: 'autumn', hardy: false, regrow: false,
      leaf: '#558b2f', fruit: '#ff8c1a', blurb: 'The autumn jackpot.'
    }
  };

  var CROP_ORDER = ['radish', 'lettuce', 'sunflower', 'tomato', 'strawberry', 'pumpkin'];

  var TOOLS = {
    hoe: { id: 'hoe', name: 'Hoe', key: '1', blurb: 'Till soil, clear weeds.' },
    water: { id: 'water', name: 'Watering Can', key: '2', blurb: 'Water a bed (moisture lasts 2 days).' },
    plant: { id: 'plant', name: 'Seed Bag', key: '3', blurb: 'Plant the selected seed.' },
    harvest: { id: 'harvest', name: 'Basket', key: '4', blurb: 'Pick ripe crops for coins.' },
    spray: { id: 'spray', name: 'Spray', key: '5', blurb: 'Cure aphids on a bed.' }
  };

  var TOOL_ORDER = ['hoe', 'water', 'plant', 'harvest', 'spray'];

  var UPGRADES = {
    sprinkler: { id: 'sprinkler', name: 'Sprinkler', cost: 60, blurb: 'Waters every bed each morning.' },
    scarecrow: { id: 'scarecrow', name: 'Scarecrow', cost: 40, blurb: 'Halves aphid attacks.' },
    compost: { id: 'compost', name: 'Compost Bin', cost: 50, blurb: 'Harvests sell for +25%.' },
    greenhouse: { id: 'greenhouse', name: 'Greenhouse', cost: 120, blurb: 'Winter can no longer wither crops.' }
  };

  var UPGRADE_ORDER = ['sprinkler', 'scarecrow', 'compost', 'greenhouse'];

  var SEASONS = [
    { id: 'spring', name: 'Spring', days: [1, 6], sky: '#bfe8c9', grass: '#7cc46a', rain: 0.30 },
    { id: 'summer', name: 'Summer', days: [7, 12], sky: '#ffe9a8', grass: '#5fb84e', rain: 0.15 },
    { id: 'autumn', name: 'Autumn', days: [13, 18], sky: '#ffd9a0', grass: '#a8a04a', rain: 0.25 },
    { id: 'winter', name: 'Winter', days: [19, 24], sky: '#dfe9f5', grass: '#9db3a5', rain: 0.20 }
  ];

  var CONFIG = {
    canvasWidth: 1280,
    canvasHeight: 720,
    cols: 10,
    rows: 5,
    bedCount: 50,
    daysPerYear: 24,
    daysPerSeason: 6,
    startCoins: 40,
    startSeeds: { radish: 3, lettuce: 2, sunflower: 0, tomato: 0, strawberry: 0, pumpkin: 0 },
    scorePerHarvest: 5,
    compostBonus: 0.25,
    aphidChance: 0.10,
    weedChance: 0.12,
    maxMoisture: 2,
    crops: CROPS,
    cropOrder: CROP_ORDER,
    tools: TOOLS,
    toolOrder: TOOL_ORDER,
    upgrades: UPGRADES,
    upgradeOrder: UPGRADE_ORDER,
    seasons: SEASONS
  };

  window.VerdantConfig = CONFIG;
})();
