// Adds the aanvoegende wijs (subjunctive: "dat hij lope", "leve de koning") of every
// Dutch verb to nl/letterlicious.txt. Dutch Scrabble allows it for any verb in the
// list, but Letterlicious only has the handful that are also other words (leve, kome).
// Safe to rerun: it only adds forms that are missing.
//
// The subjunctive is the infinitive without its final -n (werken -> werke, spelen ->
// spele, hebben -> hebbe, zien -> zie, zijn -> zij), except -aan verbs, which drop
// "an" (gaan -> ga, opstaan -> opsta). The list has no part-of-speech tags, so a word
// counts as an infinitive when it ends in -en, -aan or -ijn and its present participle (word + d:
// werkend) is in the list too. That also matches verb stems and past participles that
// end in -n, which are left out:
// - stems: "verdien" (verdiend) — a longer infinitive exists (verdienen, also with
//   the vowel shortened, vermeen/vermenen, or the consonant doubled, ken/kennen) and
//   the stem takes -t (verdient). Without the -t check the nominalised participle
//   "de overkomenen" would make "overkomen" a stem.
// - ge-participles: "gezoen" (gezoend), "afgeregen" (afgeregend) — dropping "ge"
//   leaves a verb stem. Not after be-, ver-, ont-, er-, her- or mis-, which never
//   take ge- (vergelen is a verb, not ver+ge+len).
// Words ending in -ën (skiën) are skipped: their subjunctive is unclear.
//
// Usage: node scripts/add-dutch-subjunctives.js
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'nl', 'letterlicious.txt');
const words = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean);
const set = new Set(words);

// The infinitives a stem could belong to: stem+en, long vowel shortened, consonant doubled.
const infinitivesOf = (stem) => [stem + 'en', stem.replace(/([aeou])\1(.)$/, '$1$2') + 'en', stem + stem.slice(-1) + 'en'];
const isInfinitive = (word) => set.has(word) && set.has(word + 'd');
const isVerbStem = (stem) => infinitivesOf(stem).some(isInfinitive);
const isStem = (word) =>
  isVerbStem(word) || (set.has(word + 't') && infinitivesOf(word).some((i) => set.has(i)));

function isGeParticiple(word) {
  for (let i = word.indexOf('ge'); i >= 0; i = word.indexOf('ge', i + 1)) {
    const prefix = word.slice(0, i);
    if (word.length - i - 2 >= 3 && !/(be|ver|ont|er|her|mis)$/.test(prefix) && isVerbStem(prefix + word.slice(i + 2))) {
      return true;
    }
  }
  return false;
}

const added = [];
for (const word of words) {
  if (word.length < 4 || !/(en|aan|ijn)$/.test(word) || /ën$/.test(word) || !isInfinitive(word)) continue;
  if (isStem(word) || isGeParticiple(word)) continue;
  const subjunctive = /aan$/.test(word) ? word.slice(0, -3) + 'a' : word.slice(0, -1);
  if (!set.has(subjunctive)) {
    set.add(subjunctive);
    added.push(subjunctive);
  }
}

const sorted = [...set].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
fs.writeFileSync(file, sorted.join('\n') + '\n');
console.log(`nl/letterlicious.txt: added ${added.length} subjunctives (${sorted.length} words)`);
