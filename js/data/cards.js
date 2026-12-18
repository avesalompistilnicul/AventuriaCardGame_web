// Card information transcribed from the Aventuria core box cards (Quest, Henchman, Demon and
// Grave cards) for personal play. Only the rules text the app needs is kept here; the card
// images themselves are not part of the app.
//
// Symbols are written out in words: "close attack", "ranged attack", "magic attack",
// "damage", "LP" (life points), "fate point", "action", "Time Counter".
window.AV = window.AV || {};

// ------------------------------------------------------------------ time scale cards
// start: Time Counters to start with. fx: [counters..., text]. Same card for every difficulty
// when "all" is given.
AV.TIME_SCALES = {
  "Chance Encounter": {
    easy: { start: 8, fx: [[[5], "Draw a new Henchman Card and place it to the right of the other opponents."], [[3], "Every opponent heals himself 5 LP."], [[0], "In their next turn all opponents have +1 action."]] },
    normal: { start: 7, fx: [[[5], "Draw a new Henchman Card and place it to the right of the other opponents."], [[3], "Every opponent heals himself 5 LP."], [[0], "In their next turn all opponents have +1 action."]] },
    difficult: { start: 7, fx: [[[5, 4], "Draw a new Henchman Card and place it to the right of the other opponents."], [[3], "Every opponent heals himself 5 LP."], [[2], "Draw a new Henchman Card and place it to the right of the other opponents."], [[0], "In their next turn all opponents have +1 action."]] },
    legendary: { start: 6, fx: [[[5, 4], "Draw a new Henchman Card and place it to the right of the other opponents."], [[3], "Every opponent heals himself 5 LP."], [[2, 1], "Draw a new Henchman Card and place it to the right of the other opponents."], [[0], "In their next turn all opponents have +1 action."]] },
  },
  "Saving Silvana": {
    easy: { start: 8, fx: [[[5, 3, 1], "Draw a new Henchman Card and place it to the right of the other opponents."], [[0], "During his next turn, the Kobold has twice as many actions as usual."]] },
    normal: { start: 7, fx: [[[5, 3, 1], "Draw a new Henchman Card and place it to the right of the other opponents."], [[0], "During his next turn, the Kobold has twice as many actions as usual."]] },
    difficult: { start: 7, fx: [[[6, 5, 3], "Draw a new Henchman Card and place it to the right of the other opponents."], [[2], "All opponents heal 3 LP."], [[1], "Draw a new Henchman Card and place it to the right of the other opponents."], [[0], "During his next turn, the Kobold has twice as many actions as usual."]] },
    legendary: { start: 7, fx: [[[6, 5, 4, 3, 2, 1], "Draw a new Henchman Card and place it to the right of the other opponents."], [[0], "During his next turn, the Kobold has twice as many actions as usual."]] },
  },
  "The Non-Gambling Kind": {
    // one card for every difficulty; on easy "Taking Part in the Game" adds +1 Time Counter
    all: { start: 6, fx: [[[5], "Draw 1 Event Card."], [[4], "Draw 1 Leader Action Card."], [[3], "If there are as many henchmen as heroes or fewer in the game, draw a new Henchman Card and place it to the right of the other opponents."], [[2], "Draw 1 Event Card and 1 Leader Action Card."], [[1], "Draw a new Henchman Card and place it to the right of the other opponents."], [[0], "The fight ends and the heroes lose the game."]] },
    easyBonus: 1,
  },
  "Wildenstein I": {
    easy: { start: 8, fx: [[[6], "Draw 1 Event Card."], [[5], "Draw a new Henchman Card and place it to the right of the other opponents."], [[4, 2], "Draw 1 Event Card."], [[0], "A thunderstorm rumbles over your heads and discharges a bolt of lightning. The Heir must succeed at a dodge roll or lose 5 LP."]] },
    normal: { start: 7, fx: [[[6], "Draw 1 Event Card."], [[5], "Draw a new Henchman Card and place it to the right of the other opponents."], [[4, 2], "Draw 1 Event Card."], [[0], "A thunderstorm rumbles over your heads and discharges a bolt of lightning. The Heir must succeed at a dodge roll or lose 5 LP."]] },
    difficult: { start: 7, fx: [[[6], "Draw 1 Event Card."], [[5], "Draw a new Henchman Card and place it to the right of the other opponents."], [[4], "Draw 1 Event Card."], [[3], "Draw a new Henchman Card and place it to the right of the other opponents."], [[2], "Draw 1 Event Card."], [[0], "A thunderstorm rumbles over your heads and discharges a bolt of lightning. The Heir must succeed at a dodge roll or lose 5 LP."]] },
    legendary: { start: 7, fx: [[[6], "Draw 1 Event Card."], [[5], "Draw a new Henchman Card and place it to the right of the other opponents."], [[4], "Draw 1 Event Card."], [[3], "Draw a new Henchman Card and place it to the right of the other opponents."], [[2], "Draw 1 Event Card."], [[1], "Draw a new Henchman Card and place it to the right of the other opponents."], [[0], "A thunderstorm rumbles over your heads and discharges a bolt of lightning. The Heir must succeed at a dodge roll or lose 5 LP."]] },
  },
  "Wildenstein II": {
    easy: { start: 8, fx: [[[5], "Every henchman with the keyword \u201cGuard\u201d heals himself 4 LP."], [[4], "The Baron heals himself 2 LP for every henchman alive."], [[2], "The crowd flees. Remove the hero actions \u201cMingle with the Crowd\u201d and \u201cBreak Hypnosis.\u201d"], [[0], "The Baron spurs on his henchmen. During the next turn they and the Baron have +1 action."]] },
    normal: { start: 7, fx: [[[5], "Every henchman with the keyword \u201cGuard\u201d heals himself 4 LP."], [[4], "The Baron heals himself 2 LP for every henchman alive."], [[2], "The crowd flees. Remove the hero actions \u201cMingle with the Crowd\u201d and \u201cBreak Hypnosis.\u201d"], [[0], "The Baron spurs on his henchmen. During the next turn they and the Baron have +1 action."]] },
    difficult: { start: 7, fx: [[[5], "Every henchman with the keyword \u201cGuard\u201d heals himself 4 LP."], [[4], "The Baron heals himself 2 LP for every henchman alive."], [[3], "The Baron spurs on his henchmen. Every henchman may immediately perform 1 action."], [[2], "The crowd flees. Remove the hero actions \u201cMingle with the Crowd\u201d and \u201cBreak Hypnosis.\u201d"], [[0], "The Baron spurs on his henchmen. During the next turn they and the Baron have +1 action."]] },
    legendary: { start: 7, fx: [[[6], "Draw a new Henchman Card and place it to the right of the other opponents."], [[5], "Every henchman with the keyword \u201cGuard\u201d heals himself 4 LP."], [[4], "The Baron heals himself 2 LP for every henchman alive."], [[3, 1], "The Baron spurs on his henchmen. Every henchman may immediately perform 1 action."], [[2], "The crowd flees. Remove the hero actions \u201cMingle with the Crowd\u201d and \u201cBreak Hypnosis.\u201d"], [[0], "The Baron spurs on his henchmen. During the next turn they and the Baron have +1 action."]] },
  },
  "Wildenstein III": {
    easy: { start: 9, fx: [[[6, 5, 4, 3, 2], "Draw 1 Event Card."], [[1], "Draw 1 Event Card. On his turn, the Baron performs his Blood Resurrection."], [[0], "Roll once for every Grave Card."]] },
    normal: { start: 8, fx: [[[6, 5, 4, 3, 2], "Draw 1 Event Card."], [[1], "Draw 1 Event Card. On his turn, the Baron performs his Blood Resurrection."], [[0], "Roll once for every Grave Card."]] },
    difficult: { start: 8, fx: [[[7], "Draw a new Henchman Card and place it to the right of the other opponents."], [[6, 5, 4, 3, 2], "Draw 1 Event Card."], [[1], "Draw 1 Event Card. On his turn, the Baron performs his Blood Resurrection. If the Irrhalk hasn\u2019t been defeated yet, it receives an additional Demon Ability."], [[0], "Roll once for every Grave Card."]] },
    legendary: { start: 7, fx: [[[6, 5, 4, 3, 2], "Draw 1 Event Card."], [[1], "Draw 1 Event Card. On his turn, the Baron performs his Blood Resurrection. If the Irrhalk hasn\u2019t been defeated yet, it receives an additional Demon Ability."], [[0], "Roll once for every Grave Card."]] },
  },
};

// The time scale card for a combat at a difficulty: { start, fx }
AV.timeScale = function (name, difficulty) {
  var t = AV.TIME_SCALES[name];
  if (!t) return null;
  var card = t[difficulty] || t.all;
  if (!card) return null;
  var start = card.start + (difficulty === "easy" && t.easyBonus ? t.easyBonus : 0);
  return { start: start, fx: card.fx, bonus: difficulty === "easy" && t.easyBonus ? t.easyBonus : 0 };
};
// Effect text for a number of counters left (null when nothing happens).
AV.timeEffect = function (name, difficulty, n) {
  var t = AV.timeScale(name, difficulty);
  if (!t) return null;
  var hit = t.fx.filter(function (e) { return e[0].indexOf(n) >= 0; });
  return hit.length ? hit.map(function (e) { return e[1]; }).join(" ") : null;
};

// ------------------------------------------------------------------ opponents
// lp / actions: a number, or {perHero:n} (n x heroes) / "perHero" (one per hero).
// table rows: [from, to, name, text, kind] with kind close | ranged | magic for attacks.
// time: effects on the card triggered by the Time Scale.
AV.LEADERS = {
  kobold: {
    name: "???, the Kobold", keywords: "Supernatural, Leader", lp: null, lpLater: { perHero: 3 }, dodge: 8, armor: 0, actions: "perHero",
    special: "Cannot lose LP. See the hero action \u201cGuess Name.\u201d When all tokens on \u201cGuess Name\u201d are gone, flip the card: he becomes Karabustel the Kobold with 3 LP per hero and can be damaged as normal.",
    table: [
      [1, 2, "Kobold Curse", "The hero with the most Endurance Cards returns one random Endurance Card to their hand."],
      [3, 5, "Kobold Scolding", "The hero with the most cards in hand discards one card randomly."],
      [6, 9, "Heat weapon", "The hero with the most fate points must select one of their weapons in play and put it back in their hand or lose 2D6 LP. If they have no weapons in play, nothing happens."],
      [10, 12, "Healing spell", "Heals all of his fellow warriors 5 LP."],
      [13, 20, "Nothing", "Evil laughter."],
    ],
  },
  gripbeard: {
    name: "Gripbeard Goutgroves", keywords: "Human, Bandit, Leader", lp: { perHero: 5 }, dodge: 6, armor: 2, actions: "perHero",
    special: "Heroes may only attack this leader when there are fewer henchmen in play than heroes.",
    table: [
      [1, 7, "Attack", "The Heir suffers 1D6+2 damage. If the attack makes them lose LP, they must discard one card of their choice from their hand.", "ranged"],
      [8, 14, "Attack", "The hero with the most Endurance Cards suffers 1D6+2 damage.", "close"],
      [15, 20, "Nothing", "Spurs on his fellow warriors and points toward the Heir."],
    ],
  },
  idol: {
    name: "Idol of Fortune", keywords: "Divine, Demon, Supernatural (leader)", lp: null, dodge: null, armor: null, actions: "perHero",
    special: "The Idol cannot be targeted by any attacks. Decrease its action roll results by 1 per token on this card (from \u201cRaise the Stakes\u201d). The tokens are discarded when one of the Idol\u2019s action rolls results in \u201cTension.\u201d",
    table: [
      [1, 5, "Tension", "Draw a new Henchman Card and place it to the right of the other opponents."],
      [6, 8, "A matter of luck", "A random hero must perform the action on the card \u201cHero Action: Raise the Stakes.\u201d"],
      [9, 9, "Gamble", "All heroes perform the action on the card \u201cRisk and Profit.\u201d"],
      [10, 12, "Relaxation", "Each henchman heals 5 LP."],
      [13, 20, "Entertainment", "The Idol dances."],
    ],
  },
  baron: {
    name: "Baron von Wildenstein", keywords: "Undead, Leader", lp: { perHero: 8 }, dodge: 6, armor: 2, actions: "perHero",
    special: "Attacks against the Baron are only possible via the \u201cJump onto the Chandelier\u201d hero action. As long as he is at full LP, he has +1 action.",
    table: [
      [1, 4, "Attack", "The hero with the most cards in hand loses 1D6+1 LP. The Baron heals himself by the same amount.", "magic"],
      [5, 12, "Leader action", "Draw a Leader Action Card and resolve it."],
      [13, 20, "Nothing", "Smiles menacingly."],
    ],
    time: [[[6, 5, 4], "Blood Rage: if the Baron is at full LP, the Heir loses 5 LP."]],
  },
  grautax: {
    name: "Grautax, the False Baron", keywords: "Undead, Vampire, Leader, Summoner", lp: { perHero: 8 }, dodge: 6, armor: 2, actions: "perHero",
    special: "Heroes may only attack this leader when there are fewer henchmen in play than heroes.",
    table: [
      [1, 4, "Attack", "The hero with the most cards in hand loses 1D6+1 LP. Grautax heals himself by the same amount.", "magic"],
      [5, 10, "Leader action", "Draw a Leader Action Card and resolve it."],
      [11, 12, "Spell", "Heals each henchman 3 LP."],
      [13, 20, "Nothing", "Smiles menacingly."],
    ],
    time: [[[1], "Blood Resurrection: Grautax heals all his lost LP."]],
  },
  mother: {
    name: "Heir\u2019s Mother (Bewitched Mother)", keywords: "Human", lp: { perHero: 6 }, dodge: null, armor: 1, actions: 2,
    special: "Cannot be attacked by the Heir. Every time a hero makes an attack against her, discard the top card of the Heir\u2019s draw pile.",
    table: [
      [1, 4, "Attack", "Every hero suffers 1D6+1 damage.", "close"],
      [5, 10, "Attack", "A random hero suffers 1D6+3 damage.", "close"],
      [11, 15, "Nothing", "Screams with rage."],
      [16, 20, "Nothing", "Sobbingly beseeches you to deliver her from the curse."],
    ],
    time: [[[6, 5, 4, 3], "Heals herself 4 LP."]],
  },
  irrhalk: {
    name: "Irrhalk (demon)", keywords: "Demon, Horned, Flying, Fire", lp: { perHero: 6 }, dodge: null, armor: 4, actions: "perHero",
    special: "Against close and ranged attacks the Irrhalk has armor 6. As long as the Irrhalk is in play, leaders cannot be attacked. Death Explosion: when the Irrhalk is defeated, every hero and opponent becomes the target of a ranged attack that deals 1D6+4 damage.",
    table: [
      [1, 5, "Attack", "The starting hero suffers 1D6+6 damage.", "close"],
      [6, 10, "Attack", "A random hero suffers 1D6+4 damage.", "close"],
      [11, 20, "Fierceness", "Heals itself 2 LP."],
    ],
  },
};

var FLIGHT = "If all leaders have been defeated, remove this card from combat. Otherwise nothing happens.";
var SKELETON = "The damage roll of ranged attacks against the skeleton is halved (round up).";
var PACT = "All leaders are healed 2 LP.";

AV.HENCHMEN = [
  { name: "Mean Highwayman", keywords: ["Human", "Bandit"], tp: 5, lp: 12, dodge: null, armor: 3, actions: 1, table: [
    [1, 14, "Attack", "A hero chosen by the group suffers 1D6+3 damage.", "close"], [15, 17, "Nothing", "Looks around and hesitates."], [18, 20, "Flight", FLIGHT]] },
  { name: "Crossbowman", keywords: ["Human", "Guard"], tp: 4, lp: 12, dodge: null, armor: 2, actions: 1, table: [
    [1, 4, "Attack", "The hero with the most LP suffers 1D6+5 damage.", "ranged"], [5, 12, "Attack", "The starting hero suffers 1D6+2 damage.", "ranged"],
    [13, 16, "Nothing", "Looks for a new target."], [17, 20, "Flight", FLIGHT]] },
  { name: "Crazy Charlatan", keywords: ["Human", "Bandit", "Mage"], tp: 4, lp: 15, dodge: null, armor: 1, actions: 2, table: [
    [1, 7, "Attack", "The hero with the most fate points suffers 1D6+1 damage.", "magic"], [8, 11, "Spell", "Heals the opponent who has lost the most LP 5 LP."],
    [12, 20, "Nothing", "Laughs maniacally."]], time: [[[4], "Heals all opponents 4 LP."]] },
  { name: "Bandit Thief", keywords: ["Human", "Bandit", "Thief"], tp: 4, lp: 14, dodge: null, armor: 1, actions: 1, table: [
    [1, 5, "Thievery", "Choose a hero at random. That hero selects one of their permanent cards in play and places it under this henchman. If the Bandit Thief dies, return the card to the hero\u2019s hand."],
    [6, 10, "Attack", "The starting hero suffers 1D6+2 damage.", "ranged"], [11, 15, "Attack", "The hero with the most LP suffers 1D6+2 damage.", "ranged"],
    [16, 20, "Flight", FLIGHT]], time: [[[3], "Remove all cards under this card."]] },
  { name: "Hunchback", keywords: ["Human", "Servant"], tp: 6, lp: 20, dodge: null, armor: 2, actions: 1,
    special: "While he is in play, all leaders gain +1 action. When all leaders are defeated, remove the Hunchback from the game.", table: [
    [1, 8, "Patch up", "Heals himself and all leaders 5 LP each."], [9, 15, "Curse", "Heroes lose 1D6 LP for each of their fate points."],
    [16, 20, "Nothing", "Mumbles incoherent garbage."]] },
  { name: "Loyal Bodyguard", keywords: ["Human", "Guard"], tp: 5, lp: 15, dodge: null, armor: 2, actions: 1,
    special: "The two opponents on either side of this card get +1 armor.", table: [
    [1, 4, "Attack", "The hero who last attacked a leader suffers 1D6+3 damage. If no hero attacked a leader in the current turn, hit a random hero instead.", "close"],
    [5, 12, "Attack", "The hero with the most LP suffers 1D6+2 damage.", "close"], [13, 17, "Nothing", "Looks around and hesitates."], [18, 20, "Flight", FLIGHT]] },
  { name: "Tough Watchman", keywords: ["Human", "Guard"], tp: 7, lp: 20, dodge: null, armor: 3, actions: 1, table: [
    [1, 5, "Attack", "The starting hero suffers 1D6+5 damage.", "close"], [6, 10, "Attack", "The hero with the most LP suffers 1D6+4 damage.", "close"],
    [11, 14, "Firm", "Heals himself 2 LP."], [15, 17, "Nothing", "Looks around and hesitates."], [18, 20, "Flight", FLIGHT]], time: [[[4], "Heals himself 5 LP."]] },
  { name: "Animated Skeleton", keywords: ["Undead", "Skeleton"], tp: 2, lp: 8, dodge: null, armor: 0, actions: 1, special: SKELETON, table: [
    [1, 2, "Attack", "A random hero suffers 1D6+4 damage.", "close"], [3, 10, "Attack", "A hero chosen by the group suffers 1D6+2 damage.", "close"],
    [11, 13, "Shadow Pact", PACT], [14, 16, "Nothing", "The skeleton stands motionless."], [17, 20, "Crumbles", "Shuffle this card back into the Henchman draw pile."]] },
  { name: "Armored Skeleton", keywords: ["Undead", "Skeleton"], tp: 2, lp: 8, dodge: null, armor: 1, actions: 1, special: SKELETON, table: [
    [1, 2, "Attack", "A random hero suffers 1D6+3 damage.", "close"], [3, 10, "Attack", "A hero chosen by the group suffers 1D6+1 damage.", "close"],
    [11, 13, "Shadow Pact", PACT], [14, 16, "Nothing", "The skeleton stands motionless."], [17, 20, "Crumbles", "Shuffle this card back into the Henchman draw pile."]] },
  { name: "Skeleton Archer", keywords: ["Undead", "Skeleton"], tp: 3, lp: 12, dodge: null, armor: 1, actions: 1, special: SKELETON, table: [
    [1, 2, "Attack", "The starting hero suffers 1D6+4 damage.", "ranged"], [3, 10, "Attack", "The hero with the most LP suffers 1D6+2 damage.", "ranged"],
    [11, 13, "Shadow Pact", PACT], [14, 20, "Nothing", "The skeleton stands motionless."]] },
  { name: "Grave Skeleton", keywords: ["Undead", "Skeleton"], tp: 3, lp: 12, dodge: null, armor: 1, actions: 1, graves: true,
    special: SKELETON + " Use only in games with Grave Cards.", table: [
    [1, 2, "Attack", "A random hero suffers 1D6+4 damage.", "close"], [3, 10, "Attack", "A hero chosen by the group suffers 1D6+2 damage.", "close"],
    [11, 16, "Grave Whisperer", "Change a \u201cWhispering Grave\u201d into a \u201cTrembling Grave.\u201d"], [17, 20, "Nothing", "The skeleton stands motionless."]] },
  { name: "Orc Highwayman", keywords: ["Orc", "Bandit"], tp: 5, lp: 15, dodge: null, armor: 3, actions: 1, table: [
    [1, 4, "Attack", "The starting hero suffers 1D6+4 damage.", "close"], [5, 12, "Attack", "A hero chosen by the group suffers 1D6+2 damage.", "close"],
    [13, 18, "Nothing", "Shouts an Orc curse."], [19, 20, "Flight", FLIGHT]] },
  { name: "Orc Archer", keywords: ["Orc", "Bandit"], tp: 4, lp: 15, dodge: null, armor: 1, actions: 1, table: [
    [1, 4, "Attack", "The hero with the most LP suffers 1D6+5 damage.", "ranged"], [5, 12, "Attack", "The starting hero suffers 1D6+2 damage.", "ranged"],
    [13, 17, "Nothing", "Looks for a new target."], [18, 20, "Flight", FLIGHT]] },
  { name: "Hook Joe", keywords: ["Human", "Pirate"], tp: 5, lp: 15, dodge: null, armor: 2, actions: 1, table: [
    [1, 2, "Hook Swing", "Select a hero at random. Return a weapon card they have in play to their hand. If that hero has no weapons in play, nothing happens."],
    [3, 7, "Attack", "A random hero suffers 1D6+3 damage.", "close"], [8, 12, "Attack", "A hero chosen by the group suffers 1D6+3 damage.", "close"],
    [13, 17, "Nothing", "Shouts a pirate curse."], [18, 20, "Flight", FLIGHT]] },
  { name: "Basil the Red", keywords: ["Human", "Pirate"], tp: 6, lp: 18, dodge: null, armor: 1, actions: 1, table: [
    [1, 4, "Attack", "The starting hero suffers 1D6+5 damage.", "close"], [5, 12, "Attack", "A random hero suffers 1D6+3 damage.", "close"],
    [13, 18, "Nothing", "Shouts a pirate curse."], [19, 20, "Flight", FLIGHT]] },
  { name: "Cowardly Goblin", keywords: ["Goblin"], tp: 1, lp: 5, dodge: null, armor: 0, actions: 1, table: [
    [1, 6, "Attack", "The starting hero suffers 1D6+1 damage.", "close"], [7, 16, "Nothing", "The Goblin looks for an escape route."],
    [17, 20, "Flight", "Remove this card from the game. Do not shuffle it back into the Henchman draw pile."]] },
  { name: "Tairach Shaman", keywords: ["Orc", "Mage"], tp: 5, lp: 15, dodge: null, armor: 1, actions: 1,
    special: "If opponents with the keyword \u201cOrc\u201d are immediately to the left or right of this card, reduce the result of their action dice by 2 (to a minimum of 1).", table: [
    [1, 2, "Attack", "The starting hero suffers 1D6+6 damage.", "magic"], [3, 10, "Attack", "The hero with the most fate points suffers 1D6+2 damage.", "magic"],
    [11, 14, "Orc Curse", "Until the end of the combat, remove 1 fate point from the middle of the table."], [15, 18, "Nothing", "Dances a war dance."], [19, 20, "Flight", FLIGHT]] },
  { name: "Orc Warrior", keywords: ["Orc", "Warrior"], tp: 5, lp: 20, dodge: null, armor: 3, actions: 1, table: [
    [1, 2, "Attack", "The starting hero suffers 1D6+6 damage.", "close"], [3, 9, "Attack", "A hero chosen by the group suffers 1D6+3 damage.", "close"],
    [10, 18, "Nothing", "Twirls his two-handed hammer."], [19, 20, "Flight", FLIGHT]] },
  { name: "Evil Maid", keywords: ["Human", "Servant"], tp: 2, lp: 10, dodge: null, armor: 1, actions: 1,
    special: "Cannot be attacked as long as there is another opponent to her right.", table: [
    [1, 4, "Maid\u2019s Curse", "The hero with the most fate points must discard all of them."], [5, 8, "Bandage", "Heals the opponent to her right and all leaders 5 LP."],
    [9, 15, "Nothing", "Looks around innocently."], [16, 20, "Flight", FLIGHT]] },
  { name: "Bukanian Beachcomber", keywords: ["Human", "Pirate", "Bandit"], tp: 4, lp: 15, dodge: null, armor: 1, actions: 1, table: [
    [1, 4, "Attack", "A random hero suffers 1D6+3 damage.", "close"], [5, 10, "Attack", "A hero chosen by the group suffers 1D6+3 damage.", "close"],
    [11, 16, "Nothing", "Shouts a pirate curse."], [17, 20, "Flight", FLIGHT]] },
  { name: "Fearful Watchman", keywords: ["Human", "Guard"], tp: 3, lp: 10, dodge: null, armor: 2, actions: 1, table: [
    [1, 2, "Attack", "The starting hero suffers 2D6+2 damage.", "close"], [3, 10, "Attack", "A random hero suffers 1D6+1 damage.", "close"],
    [11, 16, "Nothing", "Hesitates fearfully."], [17, 19, "Flight", FLIGHT],
    [20, 20, "Flight", "Remove this card from the game. Do not shuffle it back into the Henchman draw pile."]],
    time: [[[1], "Remove this card from the game. Do not shuffle it back into the Henchman draw pile."]] },
  { name: "Orc Family", keywords: ["Orc", "Swarm"], tp: 5, lp: 5, dodge: 0, armor: 0, actions: "swarm", promo: true,
    special: "Put 4 swarm tokens on this card; it has one action per token. Every time its LP fall to 0 or less, discard 1 token and set the LP back to 5. When the last token is discarded, remove the Orc Family from the game (don\u2019t shuffle it back) and all heroes lose all their fate points.", table: [
    [1, 2, "Attack", "The starting hero suffers 2D6 damage.", "close"], [3, 8, "Attack", "A random hero suffers 1D6 damage.", "close"],
    [9, 20, "Nothing", "The orc says something orcish."]] },
];

// ------------------------------------------------------------------ story cards with hero actions
// cost: endurance. skill: the skill roll. limit: how often.
AV.HERO_ACTIONS = {
  "Guess Name": { limit: "Every hero at most once per turn.", cost: 1, skill: "Craft (you sing), Knowledge (you take a guess) or Persuade (you charm him)",
    text: "Place 3 adventure tokens per hero on this card. For every successful roll remove 1. When all are removed, flip the Kobold\u2019s leader card to reveal his name. The heroes can now damage him as normal." },
  "Raise the Stakes": { limit: "Every hero only once per round (hero actions triggered by leader actions don\u2019t count towards this limit).", cost: 0, skill: null,
    text: "Toss your hero counter. Portrait side up: you gain 1 fate point. Text side up: put 1 token on the Idol of Fortune (its action rolls get 1 lower per token)." },
  "Playing the Game": { limit: "Set up at the start of the fight.", cost: null, skill: null,
    text: "At the start of the fight put tokens on \u201cTaking Part in the Game\u201d: easy 7 per hero (and +1 Time Counter on the Time Scale), normal 7 per hero, difficult 8 per hero, legendary 10 per hero. For each henchman destroyed, discard tokens equal to its threat value. When no tokens remain, flip the card to \u201cQuitting the Game.\u201d" },
  "Quitting the Game": { limit: "Every hero as many times per round as desired (once the card is flipped).", cost: 6, skill: null,
    text: "Flip your hero counter. Portrait side up: the fight ends with a victory for the heroes. Text side up: the fight continues." },
  "Mingle with the Crowd": { limit: "Every hero at most once per turn.", cost: 1, skill: "Stealth",
    text: "Until the end of the next turn you may reroll each dodge roll once." },
  "Jump onto the Chandelier": { limit: "Every hero at most once per turn.", cost: 1, skill: "Body Control",
    text: "You jump onto the chandelier and land close to the Baron. Make one attack against the Baron, with its endurance cost reduced by 1. Afterwards the crowd pushes you back into the middle of the room." },
  "Break Hypnosis": { limit: "At most 1 hero per turn.", cost: 1, skill: "Persuade",
    text: "You break the spell on some of the visitors and allow them to flee. The Baron is distracted and has \u22121 action during his next turn. You receive 1 fate point." },
  "Free Mother": { limit: "Any number of times.", cost: 1, skill: "Craft (Open Coffer), then Knowledge (Destroy Sceptre of Power)",
    text: "Open Coffer: place 1 token per hero on the card. For every successful Craft roll remove 1. When all are removed, turn the card over. Destroy Sceptre of Power: place 1 token per hero again. For every successful Knowledge roll remove 1. When all are removed, the mother is set free: turn over \u201cHeir\u2019s Mother\u201d to \u201cFreed Mother\u201d (place it in front of the Heir; exhaust it to roll 1D20: 1\u20134 turn a Trembling Grave to Whispering, or remove a Whispering Grave if only those are left; 5\u201310 a hero of your choice heals 2 LP; 11\u201320 nothing)." },
  "Consecrate Grave": { limit: "Every hero at most once per turn.", cost: 1, skill: "Knowledge",
    text: "If successful, flip one \u201cTrembling Grave\u201d card to its \u201cWhispering Grave\u201d side." },
  "Consecrate Weapon (later in the combat)": { limit: "Every hero at most once per turn (once the Irrhalk is in play).", cost: 1, skill: "Persuade",
    text: "You dip your weapon in holy water. Make a close or ranged attack at normal cost against the Irrhalk. The Irrhalk only has armor 3 against this attack." },
};

// Other cards that shape a combat.
AV.OTHER_CARDS = {
  heir: "Heir: draws 2 additional Action Cards at the start of each combat.",
  amulet: "Amulet of the Twelvegods: you lose 1 LP fewer from magic attacks. Stays in play until the end of the adventure.",
  riskProfit: "Risk and Profit (each hero at the start of their turn, roll 1D6): 1 draw an Event Card or a Leader Action Card; 2 put 1 token on \u201cTaking Part in the Game\u201d; 3 your hero suffers 5 damage; 4 your hero heals up to 5 LP; 5 discard 1 token from \u201cTaking Part in the Game\u201d; 6 gain +1 endurance this turn.",
  graves: "Grave Cards (roll 1D20 each when \u201cRise from the Grave!\u201d is drawn, or every round at 0 Time Counters). Trembling Grave: 1\u20135 draw Henchman Cards until a Skeleton and put it into play; 6\u201317 put a Skeleton into play, then turn the card to Whispering Grave; 18\u201320 no effect. Whispering Grave: 1\u20135 put a Skeleton into play; 6\u201317 turn the card to Trembling Grave; 18\u201320 no effect.",
  demon: "The Demon of Wildenstein (Foreshadowing): when the second \u201cDemon Conjuration\u201d event is drawn, turn this card over and bring the Irrhalk and its Demon Ability deck into play.",
};

AV.henchmanByName = function (name) {
  return AV.HENCHMEN.find(function (h) { return h.name === name; });
};
// Henchmen whose keywords match a combat ([] = any).
AV.henchmenFor = function (keywords) {
  return AV.HENCHMEN.filter(function (h) {
    if (h.promo) return false;
    if (!keywords || !keywords.length) return !h.graves;
    return h.keywords.some(function (k) { return keywords.indexOf(k) >= 0; });
  });
};
AV.statValue = function (v, heroes) {
  if (v == null) return "\u2013";
  if (v === "perHero") return heroes + " (1 per hero)";
  if (v === "swarm") return "1 per swarm token";
  if (typeof v === "object" && v.perHero) return (v.perHero * heroes) + " (" + v.perHero + " per hero)";
  return String(v);
};
AV.tableRow = function (table, roll) {
  return table.find(function (r) { return roll >= r[0] && roll <= r[1]; });
};
