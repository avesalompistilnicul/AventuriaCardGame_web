// Rule index: every rule the app points to, with the rulebook page it lives on.
// book "adv"  = Aventuria Core Set Adventuremode Rulebook (Adventure Rules v1.3, 2019) - the current adventure rules
// book "duel" = Aventuria-Rulebook (2017): Duel Rules pp. 2-10, older Adventure Rules pp. 11-24
// Page numbers are the printed numbers, which match the PDF pages.
// forgotten: true puts the rule in the "Easily forgotten rules" menu.
window.AV = window.AV || {};

AV.BOOKS = {
  adv: { id: "adv", dir: "adventure", title: "Adventure Rules (v1.3)", short: "Adv", pages: 24,
         pdf: "Docs/Aventuria Core Set Adventuremode Rulebook.pdf" },
  duel: { id: "duel", dir: "duel", title: "Rulebook (Duel + Adventure v1)", short: "Rulebook", pages: 24,
          pdf: "Docs/Aventuria-Rulebook.pdf" },
};

AV.RULE_GROUPS = [
  "Adventure & narrative",
  "Combat setup",
  "Combat round",
  "Opponents",
  "Heroes in combat",
  "Attacks & damage",
  "Fate points",
  "After combat",
  "Campaign",
];

AV.RULES = [
  // Adventure & narrative
  { id: "prepare-heroes", group: "Adventure & narrative", title: "Prepare your heroes", book: "adv", page: 6,
    text: "Hero Deck, 40 life points and Skill Card per hero. Put 2 fate points per hero in the middle of the table. Pick the starting hero. Unlike a duel, nobody else gets a fate point." , forgotten: true },
  { id: "difficulty", group: "Adventure & narrative", title: "Difficulty", book: "adv", page: 9,
    text: "Choose easy, normal, difficult or legendary at the start. It decides which Time Scale Card side you use." },
  { id: "narrative", group: "Adventure & narrative", title: "Narrative texts and game instructions", book: "adv", page: 9,
    text: "Italic text is read aloud; boxed game instructions are resolved. Read only the text that matches your result." },
  { id: "no-deck-in-narrative", group: "Adventure & narrative", title: "No action cards during the narrative", book: "adv", page: 9,
    text: "Hero Decks are not used in the narrative (no Healing Potion between combats). Shuffle your deck and set it aside: some instructions interact with it.", forgotten: true },
  { id: "skill-test", group: "Adventure & narrative", title: "Skill tests", book: "adv", page: 9,
    text: "Roll a D20 against the skill value from the Skill Card, plus/minus the modifier. 1 = critical success, 20 = critical failure, equal or below = success, above = failure." },
  { id: "skill-test-fate", group: "Adventure & narrative", title: "Fate points in skill tests", book: "adv", page: 9,
    text: "You may spend fate points to reroll skill tests, but fate points only come from the adventure itself. No fate points yet, no reroll.", forgotten: true },
  { id: "skill-test-crits", group: "Adventure & narrative", title: "Narrative crits replace the duel crit rule", book: "duel", page: 12,
    text: "In narrative skill tests, the adventure's Critical Success / Critical Failure results replace the duel rule (draw a card on a 1, discard on a 20).", forgotten: true },

  // Combat setup
  { id: "combat-prep", group: "Combat setup", title: "Combat preparation order", book: "adv", page: 10,
    text: "1 Time Scale Card, 2 Leader Card(s), 3 Story Cards, 4 Special Card piles, 5 Henchman Cards, then tokens and starting hands." },
  { id: "time-scale", group: "Combat setup", title: "Time Scale Card", book: "adv", page: 10,
    text: "Use the side for your difficulty and place the number of Time Counters it shows." },
  { id: "leader-card", group: "Combat setup", title: "Leader Cards", book: "adv", page: 10,
    text: "Leaders start the row of villains, left to right in the order of the instructions. Their life points and actions often depend on the number of heroes." },
  { id: "story-cards", group: "Combat setup", title: "Story Cards and hero actions", book: "adv", page: 11,
    text: "Read Story Cards aloud, place them, add Adventure Tokens if the card or instructions say so. Some come into play later: set them aside." },
  { id: "special-cards", group: "Combat setup", title: "Special card draw piles", book: "adv", page: 11,
    text: "Build each pile (events, leader actions, demon abilities) from the keywords in the instructions. Each pile has its own discard pile." },
  { id: "henchmen", group: "Combat setup", title: "Placing henchmen (threat value)", book: "adv", page: 11,
    text: "Shuffle all Henchman Cards with the listed keywords. Draw and place them left to right until their Threat Points reach or exceed the threat value. Keep the rest of the pile nearby." },
  { id: "henchmen-example", group: "Combat setup", title: "Example: placing leaders and henchmen", book: "adv", page: 12,
    text: "Worked example from Legacy of Wildenstein Act II with 2 heroes (threat 12)." },
  { id: "additional-prep", group: "Combat setup", title: "Additional preparations and starting hand", book: "adv", page: 12,
    text: "Keep doom counters, adventure tokens and other tokens nearby. Each hero draws 5 cards and may mulligan once as in a duel.", forgotten: true },
  { id: "mulligan", group: "Combat setup", title: "Starting hand and mulligan", book: "duel", page: 3,
    text: "Draw 5. Once, put back any number and draw replacements, then shuffle the unwanted cards back into the draw pile." },

  // Combat round
  { id: "round", group: "Combat round", title: "Combat round sequence", book: "adv", page: 13,
    text: "1 Preparation (all heroes together), 2 Hero turns (from the starting hero), 3 Opponent turns (left to right), 4 Time effects, 5 End of round (pass the Starting Hero Token left)." },
  { id: "phase-prep", group: "Combat round", title: "1) Preparation", book: "adv", page: 13,
    text: "All heroes at once: start-of-turn effects, draw 2, ready exhausted cards, play up to 2 endurance cards. Ready exhausted adventure cards too." },
  { id: "phase-heroes", group: "Combat round", title: "2) Hero turns", book: "adv", page: 13,
    text: "From the starting hero, each hero plays action cards, attacks and uses hero actions, then ends their turn (hand limit 7)." },
  { id: "phase-opponents", group: "Combat round", title: "3) Opponent turns", book: "adv", page: 14,
    text: "Villains act left to right starting with the leader. Roll one D20 per action and look up the action table." },
  { id: "phase-time", group: "Combat round", title: "4) Time effects", book: "adv", page: 14,
    text: "Remove a Time Counter and resolve the effect for the number left. At 0 the 0-effect happens every round. Then check villain and story cards for time effects.", forgotten: true },
  { id: "late-henchmen", group: "Combat round", title: "Henchmen that arrive in the time phase don't act", book: "adv", page: 14,
    text: "Henchmen entering play during time effects come after the opponent turns, so they do not act that round.", forgotten: true },
  { id: "phase-end", group: "Combat round", title: "5) End of round", book: "adv", page: 14,
    text: "The starting hero passes the Starting Hero Token to the left. Unconscious heroes are skipped." },
  { id: "turn-phases", group: "Combat round", title: "Duel turn phases 1-6", book: "duel", page: 3,
    text: "1 Start of turn effects, 2 draw 2 (no reshuffle when the draw pile runs out), 3 ready, 4 up to 2 endurance cards, 5 actions, 6 end of turn." },
  { id: "endurance", group: "Combat round", title: "Endurance cards", book: "duel", page: 3,
    text: "Up to 2 per turn, face down, from hand or from permanent cards in play. Any card can be endurance, but it loses its effect for the rest of the game." },
  { id: "no-reshuffle", group: "Combat round", title: "Empty draw pile: no reshuffle", book: "duel", page: 3,
    text: "When your draw pile runs out, the discard pile is not shuffled. You just stop drawing.", forgotten: true },
  { id: "hand-limit", group: "Combat round", title: "Hand limit 7", book: "duel", page: 5,
    text: "At the end of your turn discard down to 7 cards.", forgotten: true },

  // Opponents
  { id: "opp-crit", group: "Opponents", title: "Opponent rolls a 1 or 20", book: "adv", page: 14,
    text: "A 1 on an action die: resolve the result and gain one more action. A 20: resolve it, then that opponent's turn ends at once.", forgotten: true },
  { id: "opp-attacks", group: "Opponents", title: "Opponent attacks always hit", book: "adv", page: 14,
    text: "Villains make no attack roll. Heroes may still dodge and use armor or reaction cards.", forgotten: true },
  { id: "targets", group: "Opponents", title: "Target selection and ties", book: "adv", page: 14,
    text: "Starting hero, random hero (shuffle hero tokens), or the hero with the most/least of something. Ties are broken at random.", forgotten: true },
  { id: "fellow-warriors", group: "Opponents", title: "\"Fellow warriors\"", book: "duel", page: 15,
    text: "All other opponents except the one acting.", forgotten: true },
  { id: "opp-healing", group: "Opponents", title: "Opponents can't heal above starting LP", book: "adv", page: 14,
    text: "Unless the card text explicitly says so." },
  { id: "attack-villains", group: "Opponents", title: "Attacking villains", book: "adv", page: 13,
    text: "Pick the target first. Dodge \"-\" means no dodge. Subtract armor from every close, ranged and magic hit. Defeated henchmen go to the discard pile; defeated leaders leave the game.", forgotten: true },
  { id: "fate-per-kill", group: "Opponents", title: "Fate point for each villain you defeat", book: "adv", page: 13,
    text: "Gain 1 fate point from the middle (or from another hero if empty) per villain you defeat. None for villains that flee.", forgotten: true },

  // Heroes in combat
  { id: "hero-actions", group: "Heroes in combat", title: "Hero actions on Story Cards", book: "adv", page: 13,
    text: "Use them like permanent action cards of your hero, following the costs, limits and skill test on the card." },
  { id: "in-an-adventure", group: "Heroes in combat", title: "\"In an adventure\" text boxes", book: "adv", page: 13,
    text: "If a card has an \"In an adventure\" box, use only that box. Otherwise use the card and ignore what doesn't apply. \"Opponent\" = villain, \"hero\" = heroes only.", forgotten: true },
  { id: "unconscious", group: "Heroes in combat", title: "Unconscious heroes", book: "adv", page: 16,
    text: "LP can't go below 0. At 0 the hero is ignored by attacks, skipped as starting hero and can't act. Heal 5+ at once or a reanimation roll brings them back next round.", forgotten: true },
  { id: "reanimation", group: "Heroes in combat", title: "Reanimation roll", book: "adv", page: 16,
    text: "On your turn exhaust X endurance and roll a D20. Equal to or below X: the hero returns with X LP. Not a skill test: no fate reroll.", forgotten: true },
  { id: "free-actions", group: "Heroes in combat", title: "Free actions", book: "duel", page: 7,
    text: "Cards with white-on-dark endurance cost can be played at any time, in any phase, also on opponents' turns.", forgotten: true },
  { id: "special-ability", group: "Heroes in combat", title: "Special ability", book: "duel", page: 7,
    text: "Once per game; flip the Hero Card when used. Usable on your turn or an opponent's turn. In an adventure the card is flipped back up after each won combat." },
  { id: "healing", group: "Heroes in combat", title: "Healing cap", book: "duel", page: 7,
    text: "Never above your starting life points." },
  { id: "permanent-cards", group: "Heroes in combat", title: "One-off vs permanent cards", book: "duel", page: 4,
    text: "Red frame = one-off, discarded after use. Black frame = permanent, stays in play; usable only on your turn unless stated. No duplicate permanent cards in front of you.", forgotten: true },
  { id: "requirements", group: "Heroes in combat", title: "Card requirements and exhausting", book: "duel", page: 5,
    text: "Meet all requirements; exhaust-cards only once per readying; X costs can be 0; one-off cards are discarded even if their test fails." },
  { id: "targets-cards", group: "Heroes in combat", title: "Who a card may target", book: "duel", page: 4,
    text: "\"Hero\": any hero. \"Opponent\": an opponent only. No target named: your own hero only." },

  // Attacks & damage
  { id: "one-attack-type", group: "Attacks & damage", title: "One attack per type per turn", book: "duel", page: 6,
    text: "Each turn at most one close combat, one ranged and one magic attack.", forgotten: true },
  { id: "attack-steps", group: "Attacks & damage", title: "Making an attack", book: "duel", page: 6,
    text: "Pick target, pay endurance and exhaust the attack card, roll attack, opponent dodges, roll damage, subtract armor, lose LP." },
  { id: "dodge", group: "Attacks & damage", title: "Dodge halves damage (round up)", book: "duel", page: 6,
    text: "A successful dodge halves the damage, rounded up. It doesn't negate it.", forgotten: true },
  { id: "armor", group: "Attacks & damage", title: "Armor: one card per attack", book: "duel", page: 6,
    text: "One armor card per body location. Exhaust one armor to reduce an attack's damage; only one armor per attack. Armor never reduces damage from card effects.", forgotten: true },
  { id: "crit-success", group: "Attacks & damage", title: "Critical success (natural 1)", book: "duel", page: 8,
    text: "Always succeeds and you draw a card. Not on rerolls or modified results." },
  { id: "crit-failure", group: "Attacks & damage", title: "Critical failure (natural 20)", book: "duel", page: 8,
    text: "Always fails and the opponent discards a random card from your hand. A successful fate reroll avoids the discard." },

  // Fate points
  { id: "fate-duel", group: "Fate points", title: "Fate points: earning and spending", book: "duel", page: 8,
    text: "Failed attack roll: take a fate point. Spend one to draw a card, gain 1 endurance this turn, or reroll a failed attack (not with the point you just got)." },
  { id: "fate-others", group: "Fate points", title: "Spend fate for another hero", book: "adv", page: 13,
    text: "In an adventure you may spend a fate point to let another hero reroll a failed attack or skill test. Only for rerolls, not other effects.", forgotten: true },

  // After combat
  { id: "end-combat", group: "After combat", title: "End of combat", book: "adv", page: 15,
    text: "The game instructions define victory and defeat." },
  { id: "defeat", group: "After combat", title: "Defeat", book: "adv", page: 15,
    text: "Discard reward cards gained this adventure, reset everything and restart the adventure or act." },
  { id: "victory-continue", group: "After combat", title: "Victory, adventure continues", book: "adv", page: 15,
    text: "Below 30 LP: raise to 30 (not 40). Return all fate points to the middle (v1.3 change). Shuffle your action cards back into your deck. Flip a used Hero Card face up.", forgotten: true },
  { id: "rewards", group: "After combat", title: "Reward cards", book: "adv", page: 15,
    text: "Draw the listed Reward Cards and share them out (starting hero picks first if you disagree). A hero who takes none gets +1 recovery point in the respite." },
  { id: "respite", group: "After combat", title: "Brief respite between acts", book: "adv", page: 15,
    text: "Recovery points = time counters left + 2. Rest: 2 LP per RP (max 40). Pray: 1 fate per 2 RP. Prepare: 4 RP, once, search deck for a card for your next hand. Practice: 2 RP for 5 tokens, +2 per RP. Train: 2 RP for 4 tokens, +2 per RP.", forgotten: true },
  { id: "removed", group: "After combat", title: "Removed from the game", book: "adv", page: 16,
    text: "Only for the current short adventure or act. At the next act return removed fate points to the middle and removed cards to their decks.", forgotten: true },
  { id: "victory-end", group: "After combat", title: "Victory, end of the adventure", book: "adv", page: 15,
    text: "Receive rewards and experience points. Each XP: note a Reward Card on your Hero Document, or +1 to a skill (max +4 over start). Next adventure starts at 40 LP and 0 fate." },

  // Campaign
  { id: "reward-deck", group: "Campaign", title: "Reward cards in your deck", book: "adv", page: 16,
    text: "Same deck building limits as action cards (Skill Card back). Remove a card for each one you add." },
  { id: "campaign", group: "Campaign", title: "Campaign play", book: "adv", page: 16,
    text: "Before each adventure pick up to 3 noted Reward Cards; remove one regular card for each so the deck stays at 30." },
  { id: "hero-title", group: "Campaign", title: "Hero titles", book: "adv", page: 16,
    text: "Kept next to the Hero Card, not part of the 30-card deck; used in Adventure Mode only." },
  { id: "chance-encounter", group: "Campaign", title: "Chance encounter", book: "adv", page: 16,
    text: "A combat only: chance encounter time scale, henchmen up to heroes x 7 threat, no leader (highest-threat henchman counts as leader)." },
  { id: "deck-building", group: "Campaign", title: "Deck building limits", book: "duel", page: 9,
    text: "Exactly 30 action cards, max 2 copies each, hero-exclusive cards only for that hero, category limits per hero." },
  { id: "hero-document", group: "Campaign", title: "Hero Document", book: "adv", page: 24,
    text: "Start value, raises and current value for the 8 skills, plus noted Reward Cards." },
  { id: "summary", group: "Campaign", title: "Combat summary card", book: "adv", page: 24,
    text: "One-page summary of preparation, round sequence, respite and game symbols." },
];

AV.ruleById = function (id) {
  return AV.RULES.find(function (r) { return r.id === id; });
};
