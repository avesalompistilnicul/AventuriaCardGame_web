// Heroes of the Aventuria core box and the skills used by skill tests.
// Skill values come from each hero's Skill Card (core box). Raises from experience are kept
// separately on the Hero Document in the Heroes tab.
window.AV = window.AV || {};

AV.SKILLS = [
  "Body Control",
  "Craft",
  "Knowledge",
  "Perception",
  "Persuade",
  "Stealth",
  "Survival",
  "Willpower",
];

// skills: values in the order of AV.SKILLS, from the Skill Cards.
AV.CORE_HEROES = [
  { id: "arbosh", name: "Arbosh", title: "Dwarven blacksmith", art: "assets/art/hero-arbosh.webp",
    skills: [10, 14, 10, 10, 8, 8, 10, 12] },
  { id: "layariel", name: "Layariel", title: "Elven hunter", art: "assets/art/hero-layariel.webp",
    skills: [10, 8, 8, 12, 10, 12, 14, 8] },
  { id: "carolan", name: "Carolan", title: "Half-elven rogue", art: "assets/art/hero-carolan.webp",
    skills: [12, 10, 10, 10, 10, 14, 8, 8] },
  { id: "mirhiban", name: "Mirhiban", title: "Tulamydian mage", art: "assets/art/hero-mirhiban.webp",
    skills: [8, 10, 14, 10, 12, 8, 10, 10] },
];

AV.START_LP = 40;
AV.MAX_HEROES = 6; // the core box supports 4; later supplements allow larger parties
