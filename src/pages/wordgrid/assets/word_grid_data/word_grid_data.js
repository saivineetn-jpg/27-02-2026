export const WORD_GRID_CATALOG = {
   version: 1,
   levels: {
     1: {
       level: 1,
       timer_seconds: 180,
       grid: [
         ["C", "A", "T", "S", "E"],
         ["O", "R", "E", "D", "N"],
         ["D", "O", "G", "S", "T"],
         ["B", "I", "R", "D", "S"],
         ["F", "I", "S", "H", "Y"],
       ],
       target_words: ["CAT", "DOG", "BIRD", "FISH"],
       dictionary: ["CAT", "CATS", "DOG", "DOGS", "BIRD", "BIRDS", "FISH", "FISHY"],
     },
   },
 };
 
 function _normalizeLevel(level) {
   const n = Number(level);
   if (!Number.isFinite(n)) return 1;
   return Math.max(1, Math.min(10, Math.trunc(n)));
 }
 
 export function getWordGridLevelData(level) {
   const lv = _normalizeLevel(level);
   return WORD_GRID_CATALOG.levels[lv] || WORD_GRID_CATALOG.levels[1];
 }