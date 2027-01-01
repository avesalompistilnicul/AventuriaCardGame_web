// Short explanations shown in pop-ups: what a thing is and how to do it at the table.
// Each entry: title, what (one paragraph), how (list of steps), cards (Cards guide links), rules (rule ids for page links).
window.AV = window.AV || {};

AV.HOWTO = {
  // ---------------------------------------------------------------- narrative
  "skill-test": {
    title: "How skill tests work",
    what: "A skill test checks whether a hero manages something in the story. You roll a D20 and compare it to the hero\u2019s value in that skill, printed on their Skill Card (plus any raises noted on the Hero Document).",
    how: [
      "Roll one D20 for each hero who has to make the test.",
      "A modifier in the test (\u201c+5\u201d or \u201c\u22122\u201d) raises or lowers the skill value for this test only.",
      "Critical Success: the die shows the eye (the 1).",
      "Success: equal to or below the skill value, but not a 1.",
      "Failure: above the skill value, but not a 20.",
      "Critical Failure: a 20.",
      "A hero who has fate points may discard one to the middle to reroll; the new roll counts. Another hero may also pay the fate point for them. Heroes only get fate points from the adventure itself, so early on there may be none.",
      "In the narrative the adventure\u2019s own crit results replace the duel rule (no drawing or discarding cards for a 1 or a 20).",
    ],
    cards: ["skill"],
    rules: ["skill-test", "skill-test-fate", "skill-test-crits"],
  },

  // ---------------------------------------------------------------- hero turn
  "h-play": {
    title: "Play an action card",
    what: "Your main way to act: weapons, spells, armor, items and tricks from your hand.",
    how: [
      "Pay the endurance cost in the top left corner: turn that many of your Endurance Cards sideways (exhaust them). Each counts as 1.",
      "Place the card face up and read it aloud. Red frame: one-off, resolve it and discard it. Black frame: permanent, it stays in play.",
      "A card that mentions a \u201chero\u201d can target any hero; one that mentions an \u201copponent\u201d targets a henchman or leader; no target named means only your own hero.",
      "If the card has an \u201cIn an adventure\u201d box, use only that text.",
      "You can play as many cards as your endurance pays for, in any order, mixed with attacks.",
    ],
    cards: ["ana:action", "oneoff", "permanent", "free"],
    rules: ["permanent-cards", "requirements", "targets-cards", "in-an-adventure"],
  },
  "h-attack": {
    title: "Attack an opponent",
    what: "Hit a henchman or leader with a weapon or spell you have in play (or your hero card\u2019s basic attack).",
    how: [
      "At most one close, one ranged and one magic attack per turn.",
      "Choose the target first. Check its card: some can\u2019t be attacked yet (e.g. only via a hero action, or while henchmen remain).",
      "Exhaust the attack card and pay its endurance cost.",
      "Roll a D20: equal to or below your close / ranged / magic value hits. A 1 always hits and you draw a card; a 20 always misses.",
      "Missed? Take 1 fate point from the middle (or from another hero if it is empty).",
      "On a hit, roll the opponent\u2019s dodge if it has a value (\u201c\u2013\u201d means it can\u2019t dodge): equal to or below it halves your damage, rounding up.",
      "Roll the damage dice and add the fixed value, subtract the opponent\u2019s armor, and take the rest off its LP.",
      "Opponent at 0 LP: it is defeated and you take 1 fate point. Henchmen go to the discard pile, leaders leave the game.",
    ],
    cards: ["weapon", "spell", "hero"],
    rules: ["attack-steps", "one-attack-type", "attack-villains", "dodge", "fate-per-kill", "crit-success", "crit-failure"],
  },
  "h-heroaction": {
    title: "Hero action (story card)",
    what: "Story Cards on the table give every hero extra actions. Use them like your own permanent cards.",
    how: [
      "Check the limit on the card (often once per turn per hero).",
      "Pay the endurance cost shown (the number in a circle).",
      "Make the skill roll named on the card with a D20 against your skill value. Fate points can reroll it.",
      "On a success, do what the card says.",
    ],
    cards: ["story"],
    rules: ["hero-actions", "story-cards"],
  },
  "h-fate": {
    title: "Use fate points",
    what: "Fate points you hold can be discarded to the middle of the table for a boost.",
    how: [
      "Draw 1 card from your draw pile per fate point (any time, also in the opponents\u2019 turn).",
      "Or gain 1 endurance until the end of the turn per fate point.",
      "Or reroll a failed attack or skill roll, yours or another hero\u2019s (not with a fate point gained from that same attack).",
      "In this app, tap \u201cspend\u201d under the hero to move the fate point back to the middle.",
    ],
    cards: ["endurance"],
    rules: ["fate-duel", "fate-others"],
  },
  "h-free": {
    title: "Free actions and special ability",
    what: "Some cards can be played outside your own turn, and every hero has one special ability per game.",
    how: [
      "Free actions have their endurance cost written in white on a dark background. Play them any time, also in the opponents\u2019 turn, if you can pay.",
      "Your hero card\u2019s special ability can be used once per game, on your turn or the opponents\u2019 turn. Then turn the hero card over.",
    ],
    cards: ["free", "hero"],
    rules: ["free-actions", "special-ability"],
  },
  "h-reanimate": {
    title: "Reanimate an unconscious hero",
    what: "Bring a hero at 0 LP back into the fight.",
    how: [
      "During your turn, exhaust X Endurance Cards and roll a D20.",
      "Equal to or below X: the hero comes back with X LP. Higher: they stay unconscious.",
      "This is not a skill roll, so no fate point rerolls.",
      "Healing of 5 or more LP at once (e.g. a Healing Potion) also works.",
      "A hero brought back stays out for the rest of this round and rejoins next round.",
    ],
    cards: ["endurance"],
    rules: ["reanimation", "unconscious"],
  },
  "h-end": {
    title: "End your turn",
    what: "Finish the hero\u2019s turn.",
    how: [
      "Resolve any \u201cat the end of your turn\u201d effects.",
      "If you have more than 7 cards in hand, discard down to 7.",
      "Then the next hero (to the left) takes their turn.",
    ],
    rules: ["hand-limit"],
  },

  // ---------------------------------------------------------------- opponent turn
  "o-order": {
    title: "Who acts and in which order",
    what: "Opponents act one after the other along the row of villains.",
    how: [
      "Start with the leader, then go left to right along the row.",
      "Henchmen that came in during the last time phase do act now; only the ones arriving in this round\u2019s time phase wait.",
      "Each opponent does all its actions before the next one starts.",
    ],
    cards: ["leader", "henchman"],
    rules: ["phase-opponents", "late-henchmen"],
  },
  "o-roll": {
    title: "Roll an action die",
    what: "Every opponent has a number of actions on its card (the white circle). Leaders often have one per hero.",
    how: [
      "Roll one D20 per action.",
      "Find the range that contains the number on the card\u2019s action table and resolve that line.",
      "Some cards change the roll (e.g. Tairach Shaman lowers the dice of Orcs next to him by 2, the Idol\u2019s tokens lower its rolls).",
      "A 1: resolve the line, then the opponent gets one extra action (roll again).",
      "A 20: resolve the line, then this opponent\u2019s turn ends at once, even with actions left.",
    ],
    cards: ["ana:henchman"],
    rules: ["opp-crit"],
  },
  "o-attack": {
    title: "Resolve an attack",
    what: "Opponent attacks always hit: there is no attack roll.",
    how: [
      "Find the target named on the line (see \u201cPick the target\u201d).",
      "The hero may roll a dodge: D20 equal to or below their dodge value halves the damage, rounding up.",
      "Roll the damage dice and add the fixed number.",
      "The hero may exhaust one armor card and subtract its protection (close, ranged and magic attacks only).",
      "The hero loses the rest as LP. Cards like \u201cHidden Dagger\u201d can react now.",
      "An effect that says \u201closes LP\u201d instead of \u201csuffers damage\u201d ignores dodge and armor.",
    ],
    cards: ["armor", "free"],
    rules: ["opp-attacks", "dodge", "armor"],
  },
  "o-target": {
    title: "Pick the target",
    what: "Most lines say which hero is hit.",
    how: [
      "Starting hero: the hero holding the Starting Hero Token.",
      "Random hero: mix the hero counters face down and reveal one, or roll a die (see the dice helper below).",
      "Most / least (LP, fate points, cards in hand, endurance\u2026): count; on a tie pick at random among the tied heroes.",
      "Chosen by the group: you decide.",
      "Unconscious heroes are never targeted.",
    ],
    rules: ["targets", "unconscious"],
  },
  "o-other": {
    title: "Other results",
    what: "Not every line is an attack.",
    how: [
      "Healing: opponents never go above their starting LP unless the card says so.",
      "\u201cFellow warriors\u201d means the other opponents in the row.",
      "Leader action: draw the top Leader Action Card and resolve it.",
      "Flight: if all leaders are defeated, remove the henchman; otherwise nothing happens. Fleeing opponents give no fate point.",
      "Nothing: the opponent wastes the action.",
    ],
    cards: ["special", "henchman"],
    rules: ["opp-healing", "fellow-warriors", "removed"],
  },
};
