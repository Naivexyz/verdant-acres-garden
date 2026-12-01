// Verdant Acres — seeded random numbers.
// One clear job: deterministic randomness (mulberry32) so staged screenshots
// and playtests replay exactly from a seed.

(function () {
  'use strict';

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeRng(seed) {
    var next = mulberry32(seed);
    return {
      next: next,
      range: function (min, max) {
        return min + next() * (max - min);
      },
      int: function (min, max) {
        return Math.floor(min + next() * (max - min + 1));
      },
      pick: function (list) {
        if (!list || !list.length) return undefined;
        return list[Math.floor(next() * list.length)];
      },
      chance: function (p) {
        return next() < p;
      }
    };
  }

  window.VerdantRandom = { makeRng: makeRng };
})();
