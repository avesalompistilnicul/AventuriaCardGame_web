// The adventures of the Aventuria core box, transcribed from the Adventure Rules v1.3
// (book "adv", pages 17-23) for personal play. Each act is a list of steps the app walks through.
//
// Step types
//   narrative    italic story text to read aloud
//   instruction  a boxed game instruction (may carry effects fx)
//   roll         a skill test: who "each" | "one"; outcomes cs / s / f / cf with text and fx;
//                freeReroll: a Critical Success lets one other hero reroll a failed roll
//   choice       every hero picks an option (fx per option)
//   pickHero     choose or randomly pick one hero for a role (the heir)
//   combat       a combat: setup, victory / defeat conditions and what follows
//                timeScale names the card in AV.TIME_SCALES, leaders the cards in AV.LEADERS (js/data/cards.js)
//
// Effects (fx), applied to the hero who rolled or chose unless marked party-wide
//   {fate:n}            take n fate points from the middle of the table
//   {loseFate:1}        discard 1 fate point; if you have none, remove 1 from the middle instead
//   {removePool:n}      remove n fate points in the middle from the game (until the next act)
//   {lp:-n}             lose n life points
//   {lpRoll:"1D6"}      lose life points: the app asks for the dice result
//   {othersLp:-n}       every other hero loses n life points
//   {draw:+n|-n}        cards drawn at the start of the next combat
//   {time:+n|-n,once}   party-wide: Time Counters on the next combat's Time Scale (once per roll step)
//   {goblin:1}          party-wide: one "Cowardly Goblin" joins the next combat
//   {token:n}           adventure tokens (The Non-Gambling Kind)
//   {item:"name"}       a card the hero keeps in front of them
//   {note:"text"}       a reminder for the log
window.AV = window.AV || {};

AV.DIFFICULTIES = ["easy", "normal", "difficult", "legendary"];

AV.ADVENTURES = [
  // ---------------------------------------------------------------- Saving Silvana
  {
    id: "silvana",
    title: "Saving Silvana",
    kind: "Short adventure",
    pages: [17, 18],
    art: "assets/art/kobold.webp",
    setting: "Havena, in the year 993 BF",
    blurb: "Rescue Silvana from pirates in the cellars below Havena, and learn the name of a mocking Kobold.",
    acts: [
      {
        id: "silvana-1",
        title: "Saving Silvana",
        page: 17,
        art: "assets/art/goblin.webp",
        steps: [
          { type: "narrative", page: 17, text: [
            "Havena, in the year 993 BF",
            "Your friend Alrik has asked you to help him rescue his friend Silvana, who was abducted by vicious pirates. He shows you some tracks that lead down a ladder and into a system of subterranean cellars.",
            "As you prepare to head in, Alrik suddenly remembers that he had another urgent matter to attend to. He says a hasty goodbye before you even make it far enough to kick in the first door.",
            "When you burst through the door, you stare into the wrinkled face of a blue-skinned Kobold in a bright yellow loincloth who is talking to a group of Goblins. The Kobold recovers quickly from the shock of your interruption. He yells at the Goblins, \u201cGo get them!\u201d and quickly turns himself invisible.",
            "The Goblins look at each other unsurely\u2026 and take flight! Quickly you try to intercept them.",
          ] },
          { type: "roll", id: "silvana-body", page: 17, who: "each", skill: "Body Control",
            text: "Each hero makes a Body Control roll.",
            outcomes: {
              cs: { text: "You catch one of the Goblins and squeeze some information out of him before letting him escape. He is completely cowed and won\u2019t cause you any more trouble. Gain 1 fate point.", fx: [{ fate: 1 }] },
              s: { text: "You catch one of the Goblins, but he breaks away from your grasp and runs away up the ladder and onto the street, where he vanishes into the mists of the undercity. One Goblin less for you to fight later.", fx: [] },
              f: { text: "You are not fast enough and one of the Goblins escapes! Take one \u201cCowardly Goblin\u201d from the Henchman Cards and place it nearby. He will take part in the next combat as an additional opponent.", fx: [{ goblin: 1 }] },
              cf: { text: "You try to capture one of the Goblins but instead hit your head on the low ceiling. As Failure, and you lose 2 LP.", fx: [{ goblin: 1 }, { lp: -2 }] },
            } },
          { type: "narrative", page: 17, text: [
            "You venture into the depths of the dungeon. The racket must have startled the other denizens, because you don\u2019t see another soul. You discover abandoned quarters and a row of jail cells that turn out to be empty apart from the crumbling skeleton of an unfortunate former inmate.",
          ] },
          { type: "roll", id: "silvana-perception", page: 17, who: "one", skill: "Perception",
            text: "One hero makes a Perception roll. Decide as a group who of you will make the roll.",
            outcomes: {
              cs: { text: "You find a carefully hidden object. Draw cards from the Reward Card Deck until you draw an equipment card. You may shuffle it into your Hero Deck or place it on top of your draw pile. Shuffle the other Reward Cards back. If you cannot or choose not to use the card, discard it and take 1 fate point instead. In addition, you find a secret tunnel: at the beginning of the following combat, each hero may draw an additional card.",
                    fx: [{ note: "Hidden object: draw Reward Cards until an equipment card (or take 1 fate point instead)." }, { party: true, draw: 1 }] },
              s: { text: "You find a secret tunnel! At the beginning of the following combat, each hero may draw an additional card. As a reminder, each hero should now draw an Action Card and place it face down in front of them.", fx: [{ party: true, draw: 1 }] },
              f: { text: "There is nothing here! No effect.", fx: [] },
              cf: { text: "During your search, you fall through a hole in the ground and sprain your ankle. Lose 5 LP.", fx: [{ lp: -5 }] },
            } },
          { type: "narrative", page: 17, text: [
            "You look everywhere but cannot find any trace of Silvana or her captors. The only thing that catches your eye is a big mural covering one of the walls. Behind it you can make out faint noises, as if there were a secret room. One of you should take a closer look.",
          ] },
          { type: "roll", id: "silvana-knowledge", page: 18, who: "one", skill: "Knowledge",
            text: "One hero makes a Knowledge roll. Decide as a group who of you will make the roll.",
            outcomes: {
              cs: { text: "After a quick search, you figure out that the eyes of one of the warriors depicted on the mural hide a mechanism that opens a secret door. You push the door open and storm into the room. At the beginning of the following combat, each hero may draw an additional card.", fx: [{ party: true, draw: 1 }] },
              s: { text: "After searching for a while, you find a mechanism that opens a secret door. Without wasting any more time, you open the door and storm towards your unsuspecting foes.", fx: [] },
              f: { text: "It\u2019s no good. You\u2019ll have to hack your way through the wall! You lose your element of surprise. At the beginning of the following combat, each hero draws one less card.", fx: [{ party: true, draw: -1 }] },
              cf: { text: "You make so much noise that your enemies circle around and attack you from all sides. At the beginning of the following combat, remove 1 Time Counter from the Time Scale Card and each hero draws one less card.", fx: [{ party: true, draw: -1 }, { time: -1 }] },
            } },
          { type: "narrative", page: 18, text: [
            "All of a sudden, you find yourself in front of a motley band of pirates, Orcs, and the Goblins that slipped past you earlier. They attack you immediately.",
            "Among the ranks of enemies you spot the Kobold, who laughs at you mockingly and makes your life difficult with his vicious magic spells.",
            "You don\u2019t know why he is acting in this vile way. All you know is that he is protected by powerful Kobold magic that blocks all attacks if you can\u2019t figure out his name. You can make wild guesses using your knowledge of magical creatures, challenge the Kobold to a singing contest and trick him into revealing more, or butter him up with charming words to get him to spill his name.",
            "Of course, the other villains won\u2019t leave you in peace while you do that.",
          ] },
          { type: "combat", id: "silvana-combat", page: 18, title: "The Kobold and his band",
            timeScale: "Saving Silvana", leaders: ["kobold"],
            place: [
              "All other \u201cSaving Silvana\u201d cards",
              "Leader: \u201c???, the Kobold\u201d with the ??? side up",
              "Story card: \u201cHero Action: Guess Name\u201d (place {heroes}x3 = {heroes3} adventure tokens on it)",
            ],
            decks: [],
            henchmen: { keywords: ["Pirate", "Orc"], text: "Henchman Cards of your choice with the keyword \u201cPirate\u201d or \u201cOrc\u201d." },
            threat: { per: 5 },
            goblins: true,
            heroActions: ["Guess Name"],
            defeat: { kind: "doom", text: "Every time a hero is knocked unconscious, you receive a doom counter. When you have as many doom counters as heroes, you lose." },
            victoryText: "You are victorious when you defeat or put to flight all opponents.",
            reward: "Reward Cards equal to the number of heroes.",
            afterDefeat: [
              "The pirates and Orcs overwhelm you and throw you into a dark jail cell. You are close to starvation when you stumble upon a secret passage that leads you to freedom, but by that time the kidnappers and their victim are long gone.",
            ],
            afterVictory: [
              "Your opponents try to stand up to you, but they are no match for your combat prowess and determination. You manage to play some tricks on the Kobold to find out his name and give him a sound beating.",
              "A few minutes later you are victorious, and your enemies have fled or lie dead at your feet.",
              "From the pirate hideout you hear a fearful cry. There you find Silvana deeply frightened but otherwise unharmed. You explain that you have come to help her, and she gives each of you a thankful hug. You feel like real heroes, unlike Alrik\u2026",
            ],
            end: { xp: 1, text: "You have overcome the adventure. Each hero receives 1 experience point. You can play it again at a higher difficulty or face another adventure." },
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- The Non-Gambling Kind
  {
    id: "gambling",
    title: "The Non-Gambling Kind",
    kind: "Short adventure",
    pages: [19],
    art: "assets/art/gamblers.webp",
    setting: "Chorhop, in the year 1024 BF",
    blurb: "Escort the veiled Idol of Fortune to the \u201cCarbuncle Stone\u201d gambling house, and resist temptation.",
    acts: [
      {
        id: "gambling-1",
        title: "The Non-Gambling Kind",
        page: 19,
        art: "assets/art/gamblers.webp",
        steps: [
          { type: "narrative", page: 19, text: [
            "Chorhop, in the year 1024 BF",
            "The city of Chorhop is a dangerous place at night. An anonymous client has hired you to escort a veiled person known as the \u201cIdol of Fortune\u201d to a gambling house named the \u201cCarbuncle Stone.\u201d This client specifically asked for people of \u201cthe non-gambling kind\u201d for this mission: heroes who do not give in to gambling or other kinds of games. You push your way through narrow alleys and dark streets full of shady characters until you reach your destination mostly undisturbed.",
            "Upon entering the \u201cCarbuncle Stone,\u201d you realize this must be a former library. Bookshelves line the walls, but the center of the room has been cleared to make space for gambling tables and wheels of fortune. The Idol of Fortune allows you to escort them to a huge golden dragon statue in the center of the room. Once there, they drop their veil and begin dancing gracefully. It seems that the Idol is a woman with an athletic physique, although she keeps her head enclosed in a heavy stone fox head mask. You and the other guests are mesmerized by her dance. You may leave if you want to, or you may stay and keep on watching this one-time spectacle.",
          ] },
          { type: "choice", id: "gambling-stay", page: 19, who: "each",
            text: "Each player decides if their hero wants to stay or leave. The ones who want to stay take 1 adventure token.",
            options: [{ label: "Stay", fx: [{ token: 1 }] }, { label: "Leave", fx: [] }] },
          { type: "narrative", page: 19, text: [
            "At that moment, the golden statue in the center of the room begins to weep. Huge round tears fall from its eyes and take the form of golden coins as they clatter to the ground.",
          ] },
          { type: "choice", id: "gambling-rich", page: 19, who: "each",
            text: "Each player decides if their hero wants to get rich on the gold or not. This applies to everyone, whether they wanted to leave or not. Those who want to get rich on the gold take 1 adventure token.",
            options: [{ label: "Get rich", fx: [{ token: 1 }] }, { label: "Don\u2019t", fx: [] }] },
          { type: "narrative", page: 19, text: [
            "An enchanting melody seems to drift from far away. Some of the books on the shelves start to glow and hum. They drop to the ground and open, freeing monsters and terrors that had been trapped in their pages. The gold at your feet continues to tempt you, but the creatures move slowly toward you.",
          ] },
          { type: "choice", id: "gambling-keep", page: 19, who: "each",
            text: "Each player decides if their hero wants to keep on getting rich on the gold or withstand the temptation. Those who keep getting rich take 1 adventure token.",
            options: [{ label: "Keep getting rich", fx: [{ token: 1 }] }, { label: "Withstand", fx: [] }] },
          { type: "narrative", page: 19, text: [
            "The monsters and villains charge at the guests, who are mostly still mesmerized by the Idol. Even you must focus your will to defend yourself against the attack.",
          ] },
          { type: "roll", id: "gambling-will", page: 19, who: "each", skill: "Willpower", dice: "tokens",
            text: "Each hero makes a Willpower roll. They roll a number of dice equal to the number of adventure tokens they have taken and use the worst result. With no tokens, apply \u201cCritical Success.\u201d",
            outcomes: {
              cs: { text: "You completely resist the influence of the Idol of Fortune.", fx: [] },
              s: { text: "After a short time, you successfully resist the spell. You lose 1 LP.", fx: [{ lp: -1 }] },
              f: { text: "You manage to break the spell, but only after one of the creatures deals a solid blow. You lose 1D6 LP.", fx: [{ lpRoll: "1D6" }] },
              cf: { text: "As with Failure, but you take even longer. You lose 2D6 LP.", fx: [{ lpRoll: "2D6" }] },
            } },
          { type: "narrative", page: 19, text: [
            "Bravely, you throw yourself into combat with the monstrosities and defend the vulnerable guests with your life.",
          ] },
          { type: "combat", id: "gambling-combat", page: 19, title: "Monsters from the books",
            timeScale: "The Non-Gambling Kind", leaders: ["idol"], others: ["riskProfit"],
            place: [
              "All other \u201cThe Non-Gambling Kind\u201d cards",
              "\u201cEnvironment: Risk and Profit\u201d and \u201cIdol of Fortune\u201d",
              "\u201cHero Action: Raise the Stakes\u201d",
              "\u201cTaking Part in the Game\u201d with the side \u201cHero Action: Playing the Game\u201d face up, with {playTokens} tokens on it",
              "Each hero may draw additional cards equal to their adventure tokens: {tokenList}",
              "Then place all heroes\u2019 adventure tokens ({tokens} in total) on \u201cRisk and Profit\u201d",
            ],
            decks: [
              { name: "Event Cards", keywords: "of your choice" },
              { name: "Leader Action Cards", keywords: "of your choice" },
            ],
            henchmen: { keywords: [], text: "Henchman Cards of your choice." },
            threat: { per: 4, plusTokens: true, note: "Then discard all adventure tokens on \u201cRisk and Profit.\u201d" },
            tokenDraw: true,
            heroActions: ["Raise the Stakes", "Playing the Game", "Quitting the Game"],
            defeat: { kind: "time", text: "You lose if the last Time Counter is removed." },
            victoryText: "You win if you successfully perform the \u201cHero Action: Quitting the Game.\u201d",
            reward: "Everyone gains 1 experience point.",
            afterDefeat: [
              "As you come to your senses, you find yourself lying on the street, totally exhausted but otherwise unharmed. Later you learn that the \u201cCarbuncle Stone\u201d burned to the ground; the survivors do not remember anything.",
            ],
            afterVictory: [
              "You are successful at breaking the Idol of Fortune\u2019s spell just in time to notice that the \u201cCarbuncle Stone\u201d is on fire. You move quickly to rescue the guests from the burning gambling house. You\u2019re not sure who or what the Idol of Fortune was, but maybe your next adventure is waiting for you here.",
            ],
            end: { xp: 1, text: "Everyone gains 1 experience point." },
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- Legacy of Wildenstein
  {
    id: "wildenstein",
    title: "Legacy of Wildenstein",
    kind: "Adventure in 3 acts",
    pages: [20, 21, 22, 23],
    art: "assets/art/baron.webp",
    setting: "Tobrien, late autumn 1039 BF",
    blurb: "A letter makes one of you the heir to a barony on the edge of the Shadowlands. But is the Baron really dead?",
    acts: [
      {
        id: "wild-1",
        title: "Act I: An Unexpected Message",
        page: 20,
        art: "assets/art/gripbeard.webp",
        steps: [
          { type: "narrative", page: 20, text: [
            "Perainefords, in the late autumn of 1039 BF",
            "Your voyage has led you to Perainefords, the capital of the province of Tobrien. To your great dissatisfaction, this northern town turns out to be little more than a small settlement with not much to offer. It seems that the city\u2019s only purpose is to serve as the Tobrian duke\u2019s provisional seat of government until the Middenrealm can reconquer the surrounding lands from treacherous demon worshipers. This puts you into a tight spot, as your money and supplies are running out. How will you make it through the winter? In your privation, you are ready to accept any assignment that might come along. But then fortune favors you as one of you receives a very special letter.",
          ] },
          { type: "pickHero", id: "wild-heir", role: "heir", page: 20,
            text: "Randomly decide which hero receives the letter. They read the following paragraph aloud." },
          { type: "narrative", page: 20, letter: true, text: [
            "My beloved child,",
            "I am sorry that I haven\u2019t sent you any messages lately. Since our falling-out, many things have changed in my life. I agreed to marry the Baron of Wildenstein to take care of me in my old age. I am sure that your deceased father would not have objected to a man of such high birth, and I hope you agree. But with this good news comes painful news as well, as my new husband died after only two years of marriage from a mysterious sickness. I am writing you from his deathbed. As he died without an heir, and I am reaching my twilight years, I want you to set aside the bad things between us and hurry here. Present yourself as the heir to his title before the greedy gentry and warlords of the Shadowlands can stake their claims.",
            "Your loving mother",
          ] },
          { type: "instruction", page: 20,
            text: "Gather all the \u201cWildenstein I\u201d cards and locate the \u201cHeir\u201d card. The hero who received the letter places this card face up in their play area. For the rest of the adventure, that hero is the heir." },
          { type: "narrative", page: 20, text: [
            "Before you begin your journey, you visit the archives in the temples and Council Hall of Perainefords to find out more about the Wildenstein barony. Maybe this information will be of use to you later on?",
          ] },
          { type: "roll", id: "wild1-knowledge", page: 20, who: "each", skill: "Knowledge",
            text: "Each hero makes a Knowledge roll.",
            outcomes: {
              cs: { text: "You are very well prepared. Take 2 fate points.", fx: [{ fate: 2 }] },
              s: { text: "You find some useful information. Take 1 fate point.", fx: [{ fate: 1 }] },
              f: { text: "You don\u2019t find anything useful. No effect.", fx: [] },
              cf: { text: "You collect misleading information. Remove 1 fate point from the middle of the table.", fx: [{ removePool: 1 }] },
            } },
          { type: "narrative", page: 20, text: [
            "The next day, you pack your belongings, saddle your horses, and ride south towards the Wildenstein barony, eagerly awaiting your inheritance. Despite some unpleasant weather, you make good progress on the country road, spending your first few nights in cozy inns and farmsteads of friendly peasants whose lands have already been freed by Middenrealm forces. After a time, though, you enter deserted land where you meet almost no one. Only a swarm of crows seems to follow you. An approaching thunderstorm catches you by surprise and you build a provisional shelter for the night.",
          ] },
          { type: "roll", id: "wild1-survival", page: 20, who: "each", skill: "Survival", freeReroll: true,
            text: "Each hero makes a Survival roll.",
            outcomes: {
              cs: { text: "You build a great shelter. One other hero may reroll a failed Survival roll.", fx: [{ note: "Great shelter: one other hero may reroll a failed Survival roll." }] },
              s: { text: "You manage to shelter well enough to sleep through the storm.", fx: [] },
              f: { text: "You sleep in damp clothing and catch a cold. Lose 2 LP.", fx: [{ lp: -2 }] },
              cf: { text: "You get stuck in a mud hole, and the others have to help you out of it in the middle of a downpour. You lose 5 LP and every other hero loses 1 LP.", fx: [{ lp: -5 }, { othersLp: -1 }] },
            } },
          { type: "narrative", page: 20, text: [
            "One day\u2019s ride before arriving at Castle Wildenstein, you reach a ford leading through a wild river. You dismount to lead your horses through the rushing water. An odd silence surrounds you\u2026",
          ] },
          { type: "roll", id: "wild1-perception", page: 20, who: "each", skill: "Perception",
            text: "Each hero makes a Perception roll.",
            outcomes: {
              cs: { text: "It\u2019s a trap! You react with lightning fast reflexes and may draw an additional card at the beginning of the next combat.", fx: [{ draw: 1 }] },
              s: { text: "It\u2019s a trap! Fortunately, you see it coming and are well prepared for the danger ahead.", fx: [] },
              f: { text: "You are surprised. At the beginning of the next combat, draw 1 less card.", fx: [{ draw: -1 }] },
              cf: { text: "You are startled and lose your footing on the slippery stones, suffering an abrasion that makes you lose 2 LP. Also, at the beginning of the next combat, draw 1 less card.", fx: [{ lp: -2 }, { draw: -1 }] },
            } },
          { type: "narrative", page: 20, text: [
            "A ragtag band of dirty figures breaks from cover and charges towards you.",
            "The largest attacker barks orders from the other side of the river, \u201cGo get them! And you know which one has to die!\u201d He points one of his gout-ridden fingers at the heir.",
          ] },
          { type: "combat", id: "wild1-combat", page: 20, title: "Ambush at the ford",
            timeScale: "Wildenstein I", leaders: ["gripbeard"], others: ["heir"],
            place: [
              "Leader: \u201cGripbeard Goutgroves\u201d",
            ],
            decks: [{ name: "Event Cards", keywords: "General, Waters, Forest" }],
            henchmen: { keywords: ["Bandit"], text: "Henchman Cards of your choice with the keyword \u201cBandit.\u201d" },
            threat: { per: 5 },
            heroActions: [],
            defeat: { kind: "heir", text: "You immediately lose the combat if the heir falls unconscious." },
            victoryText: "You are victorious when you defeat or put to flight all opponents while keeping the heir alive.",
            reward: "Reward Cards equal to the number of heroes.",
            afterDefeat: [
              "The heir sinks to the ground and you must make a hasty retreat. You have failed and will never be able to claim the Baron\u2019s legacy.",
            ],
            afterVictory: [
              "You look around, gasping for breath, and see the ground littered with your dead enemies. You tend to your wounds and recapture your horses. Before you continue on your way, you search your enemies for any clues.",
              "You look up and realize that nightfall is upon you. You don\u2019t intend to spend another night in the wilderness of the Shadowlands, even though their dark heart is still a ways off. You saddle your horses and ride to the next village, where you are relieved to be greeted by friendly villagers. They know nothing about the bandits who ambushed you, but they can tell you that you will be able to reach Castle Wildenstein the next day. Curiosity and anticipation make it hard for you to sleep, but the exhausting journey weighs heavily on you. Soon you find rest in Boron\u2019s arms.",
            ],
            next: true,
          },
        ],
      },
      {
        id: "wild-2",
        title: "Act II: Castle Wildenstein",
        page: 21,
        art: "assets/art/baron.webp",
        standalone: "If you play the second act without playing the first act, begin this act with 40 LP, but without any Reward Cards or brief respite advantages from the previous act. Randomly select one hero to become the heir, indicated by the \u201cHeir\u201d card from Wildenstein I.",
        steps: [
          { type: "narrative", page: 21, text: [
            "Wildenstein village, in the late autumn of 1039 BF",
            "You are woken at sunrise by the croaking of ravens. You look out of the window and see a flock flying towards Castle Wildenstein, whose imposing silhouette is visible on a distant rocky cliff. Seeing it for the first time, you are overcome by a strange sense of trepidation.",
          ] },
          { type: "roll", id: "wild2-will", page: 21, who: "each", skill: "Willpower",
            text: "Each hero makes a Willpower roll.",
            outcomes: {
              cs: { text: "You take heart and feel certain that you are on the right path. Take 1 fate point.", fx: [{ fate: 1 }] },
              s: { text: "You try not to let yourself get too worked up over this. Let\u2019s see where this is going.", fx: [] },
              f: { text: "Full of doubt and nervousness you look towards the castle. Discard 1 fate point. If you don\u2019t have any, remove 1 from the middle of the table from the game instead.", fx: [{ loseFate: 1 }] },
              cf: { text: "We are all going to die here! Discard 1 fate point (or remove 1 from the middle if you have none). Also, at the beginning of the next combat, draw 1 less card.", fx: [{ loseFate: 1 }, { draw: -1 }] },
            } },
          { type: "narrative", page: 21, text: [
            "You stretch your limbs, still weary from the previous day\u2019s attack. You share the villagers\u2019 simple meal and return the favor by helping them out with some small repairs. It\u2019s the least you can do, even as your curiosity drives you onwards.",
          ] },
          { type: "instruction", page: 21,
            text: "Gather all the \u201cWildenstein II\u201d cards and separate the \u201cAmulet of the Twelvegods\u201d cards." },
          { type: "roll", id: "wild2-craft", page: 21, who: "each", skill: "Craft",
            text: "Each hero must make a Craft roll.",
            outcomes: {
              cs: { text: "You are a truly gifted craftsman. Take 1 fate point and an \u201cAmulet of the Twelvegods\u201d card. Place it face up in front of you.", fx: [{ fate: 1 }, { item: "Amulet of the Twelvegods" }] },
              s: { text: "The villagers thank you for your competent help. Take an \u201cAmulet of the Twelvegods\u201d card. Place it face up in front of you.", fx: [{ item: "Amulet of the Twelvegods" }] },
              f: { text: "Unfortunately, you are of no great help.", fx: [] },
              cf: { text: "You botch your efforts and do some damage, but fortunately only to yourself. Lose 1 LP.", fx: [{ lp: -1 }] },
            } },
          { type: "instruction", page: 21, text: "Remove the remaining \u201cAmulet of the Twelvegods\u201d cards from the game." },
          { type: "narrative", page: 21, text: [
            "When you arrive at the castle in the early evening, the well-fortified building appears completely deserted. No one is in sight except the ravens watching you from the rooftops. But as you lead your horses into the courtyard, an old man with snow-white hair greets you, saying, \u201cWelcome to Castle Wildenstein! We have been waiting for you! Please, follow me to your quarters, where you can prepare for the ball.\u201d You exchange bewildered looks as you follow the crooked shape across the courtyard and past a small Boronyard with several fresh graves.",
            "The man leads you to a set of magnificent chambers and then tells you, \u201cAt the tenth chime, we will await your presence in the ballroom. There will be a feast in your honor.\u201d",
            "Time to dress up!",
          ] },
          { type: "roll", id: "wild2-persuade", page: 21, who: "each", skill: "Persuade",
            text: "Each hero makes a Persuasion roll.",
            outcomes: {
              cs: { text: "You look absolutely dashing. Take 1 fate point and draw an additional card at the beginning of the next combat.", fx: [{ fate: 1 }, { draw: 1 }] },
              s: { text: "You look very elegant and may take 1 fate point.", fx: [{ fate: 1 }] },
              f: { text: "You look like you always do.", fx: [] },
              cf: { text: "You try your best but end up overdoing it. Discard 1 fate point. If you don\u2019t have any, remove 1 from the middle of the table from the game.", fx: [{ loseFate: 1 }] },
            } },
          { type: "narrative", page: 21, text: [
            "As the tenth chime sounds, you cross the torchlit hallways and enter a large ballroom with a magnificent chandelier. To your surprise, the room is crowded with people. Their mumbling ebbs as you draw closer until suddenly, as if by command, all the faces turn towards you at once. The crowd splits and opens a path directly to a beautifully adorned throne. The ballroom doors shut with a bang and a tall older gentleman sits up from the throne to address you, \u201cMy wife is currently unavailable, and so I have the sole honor of properly greeting the heir.\u201d",
            "You are surprised to hear that the Baron is still alive, considering the letter that told you of his recent demise. But before you can work through your astonishment at this turn of events, the next one is already happening. The Baron shouts, \u201cSeize them!\u201d",
            "Upon hearing these words, the assembled crowd circles you, all of them with a manic glint in their eyes. It appears the Baron is controlling them! Fortunately, they aren\u2019t very good fighters, so you can keep them at arm\u2019s length while closing on the Baron. But then your luck changes again, as a group of armed guards charges through the room towards you.",
            "The screaming crowd tries to hold you, but, in their frenzy, they get in the way of the Baron\u2019s soldiers. The Baron himself remains at the far end of the room, making it difficult to reach him. Your only option is to climb onto one of the banquet tables and jump from there onto the chandelier so that you can swing above the crowd towards your enemy.",
          ] },
          { type: "combat", id: "wild2-combat", page: 22, title: "The ballroom",
            timeScale: "Wildenstein II", leaders: ["baron"], others: ["heir", "amulet"],
            place: [
              "All other \u201cWildenstein II\u201d cards",
              "Leader: \u201cBaron von Wildenstein\u201d",
              "Story cards: \u201cMingle with the Crowd,\u201d \u201cJump onto the Chandelier,\u201d \u201cBreak Hypnosis\u201d",
            ],
            decks: [{ name: "Leader Action Cards", keywords: "General, Supernatural, Necromancy" }],
            henchmen: { keywords: ["Guard", "Servant"], text: "Henchman Cards of your choice with the keyword \u201cGuard\u201d or \u201cServant.\u201d" },
            threat: { per: 6 },
            heroActions: ["Mingle with the Crowd", "Jump onto the Chandelier", "Break Hypnosis"],
            defeat: { kind: "heir", text: "You immediately lose the combat if the heir falls unconscious." },
            victoryText: "You are victorious as soon as you defeat the Baron, as long as the heir is still alive.",
            reward: "Reward Cards equal to the number of heroes.",
            afterDefeat: [
              "The henchmen seize you and throw you into the castle dungeon. It takes many months for you to finally escape. You may never be able to uncover the Baron\u2019s secret.",
            ],
            afterVictory: [
              "You take out the henchmen one by one, and even the Baron\u2019s own end seems nigh. However, at the last possible moment, he dodges away from you. With hate in his eyes, he flees through a hidden doorway behind the throne. It closes right behind him and you cannot find the mechanism to open it again. The ballroom falls dead silent. Your enemies are gone, and you take the opportunity to catch your breath.",
              "You cannot let it end like this! What happened to the heir\u2019s mother? Why is the Baron still alive? Now is not the time to sleep, so instead you start your final perilous search for the Baron.",
            ],
            next: true,
          },
        ],
      },
      {
        id: "wild-3",
        title: "Act III: The Conjurer\u2019s Ritual",
        page: 22,
        art: "assets/art/mother.webp",
        standalone: "If you play the third act without playing either of the previous acts, begin this act with 40 LP, but without any Reward Cards or brief respite advantages from the previous acts. Randomly select one hero to become the heir, indicated by the \u201cHeir\u201d card from Wildenstein I.",
        steps: [
          { type: "narrative", page: 22, text: [
            "Wildenstein Boronyard, in the late autumn of 1039 BF",
            "You search every inch of the castle until you finally find the exit of the secret passageway. The Baron\u2019s tracks lead you through an ornamental garden near the back of the castle and onto a guard\u2019s walkway along the battlements. Here, it seems that the Baron has attached a rope to a pole and rappelled down into the dark forest beyond the castle walls. The descent looks quite perilous, but if you want to catch up to the Baron, you have no other choice.",
          ] },
          { type: "roll", id: "wild3-body", page: 22, who: "each", skill: "Body Control", freeReroll: true,
            text: "Every hero makes a Body Control roll.",
            outcomes: {
              cs: { text: "You rappel down like a professional climber and are even able to lend a hand to a less skilled companion. One other hero may reroll a failed Body Control roll.", fx: [{ note: "One other hero may reroll a failed Body Control roll." }] },
              s: { text: "You successfully rappel down.", fx: [] },
              f: { text: "You slip and sprain an ankle. Lose 2 LP.", fx: [{ lp: -2 }] },
              cf: { text: "You lose your grip and tumble down headfirst. Lose 5 LP.", fx: [{ lp: -5 }] },
            } },
          { type: "narrative", page: 22, text: [
            "You find yourself deep in the undergrowth of an eerie forest. This is exactly the kind of Shadowland forest you were warned to avoid. You expect to face a terrible demon, bizarre plant monster, or angry treeman any second. The darkness and your constant worry make it difficult to concentrate on following the Baron\u2019s tracks.",
          ] },
          { type: "roll", id: "wild3-survival", page: 22, who: "each", skill: "Survival", post: "wild3-survival",
            text: "Every hero makes a Survival roll.",
            outcomes: {
              cs: { text: "You find a shortcut! Take 1 fate point. If at least one hero rolls a Critical Success, add 1 extra Time Counter to the Time Scale Card in the next combat.", fx: [{ fate: 1 }, { time: 1, once: "wild3-cs" }] },
              s: { text: "You follow the tracks without any difficulty. Take 1 fate point.", fx: [{ fate: 1 }] },
              f: { text: "You are useless in this search. If none of the heroes achieve a Success in this roll, apply the results of a Critical Failure below.", fx: [] },
              cf: { text: "You find a shortcut! Unfortunately, it leads in the wrong direction. If at least one hero rolls a Critical Failure, remove 1 Time Counter from the Time Scale Card in the next combat.", fx: [{ time: -1, once: "wild3-cf" }] },
            } },
          { type: "narrative", page: 22, text: [
            "Eventually, you reach a clearing that is littered with boulders and derelict graves. It\u2019s an old, forgotten Boronyard that looks like it hasn\u2019t received a Boron priest\u2019s blessing in many decades. You spot two figures in the middle of the clearing. If you want to identify them and find out what they are doing, you\u2019ll need to sneak closer.",
          ] },
          { type: "roll", id: "wild3-stealth", page: 23, who: "each", skill: "Stealth",
            text: "Every hero makes a Stealth roll.",
            outcomes: {
              cs: { text: "Silent as a shadow, you close in on the figures. You may draw an additional card at the beginning of the next combat.", fx: [{ draw: 1 }] },
              s: { text: "You sneak towards your targets without being noticed.", fx: [] },
              f: { text: "You awkwardly stumble through the underbrush. At the beginning of the next combat, draw 1 less card.", fx: [{ draw: -1 }] },
              cf: { text: "You get stuck in a root and fall on your stomach. Lose 2 LP. At the beginning of the next combat, draw 1 less card.", fx: [{ lp: -2 }, { draw: -1 }] },
            } },
          { type: "narrative", page: 23, text: [
            "You recognize one of the figures as the Baron, who is holding a richly adorned coffer in his hands. The other figure is an elderly woman in a nightgown matted with mud, her straggly hair hanging across her tear-stained face. After a moment, you realize that she is the heir\u2019s mother!",
            "You watch as the woman digs a hole into one of the graves. You spot similar holes in some of the other graves nearby. When she is done, she tosses aside her shovel and folds her arms in front of her chest. \u201cYou killed my beloved husband to take his place,\u201d she cries, \u201cand now you are trying to subjugate me. But I will not allow it, you spawn of the netherhells!\u201d",
            "The Baron lets out an evil growl, \u201cShut your mouth, woman! You will obey my orders or I will make you dig those holes with your bare hands!\u201d He caresses the coffer in his hand and you can now see his pointy fangs glitter in the moonlight. The coffer starts to glow with a ghoulish light and the woman\u2019s limbs stiffen. Without saying another word, she grabs the shovel and continues her work.",
            "As you draw your weapons to attack the false Baron, you notice the gaunt figures standing in the shadows of the trees, observing you with their lifeless eye sockets. Skeletons!",
            "The false Baron spins around and points at you angrily. \u201cYou again! Well, just wait and see what your annoying persistence will get you. This time you won\u2019t escape so easily!\u201d",
            "The skeletons react to his gesture and move towards you. With them is the heir\u2019s mother, controlled by the Baron\u2019s evil magic. The Baron carefully places the coffer on the ground and draws a magic wand. He traces complex magical symbols in the air and recites demonic and necromantic conjuration spells.",
          ] },
          { type: "combat", id: "wild3-combat", page: 23, title: "The Conjurer\u2019s Ritual",
            timeScale: "Wildenstein III", leaders: ["grautax", "mother", "irrhalk"], others: ["heir", "amulet", "graves", "demon"],
            place: [
              "All other \u201cWildenstein III\u201d cards",
              "Leader: \u201cGrautax, the False Baron\u201d",
              "\u201cHeir\u2019s Mother\u201d with the \u201cBewitched Mother\u201d side face up",
              "\u201cThe Demon of Wildenstein\u201d with the \u201cForeshadowing\u201d side face up",
              "\u201cHero Action: Free Mother\u201d with the \u201cOpen Coffer\u201d side face up",
              "\u201cHero Action: Consecrate Grave\u201d and \u201cHero Action: Consecrate Weapon\u201d",
              "Demon Card \u201cIrrhalk\u201d with its Demon Ability deck, under \u201cThe Demon of Wildenstein\u201d",
              "{heroes} Grave Card(s), \u201cTrembling Grave\u201d side face up",
            ],
            decks: [
              { name: "Demon Ability Cards", keywords: "Horned, Flying, Fire" },
              { name: "Leader Action Cards", keywords: "General, Supernatural, Necromancy" },
              { name: "Event Cards", keywords: "Conjure Demon, Conjure Undead" },
            ],
            henchmen: { keywords: ["Skeleton"], text: "Henchman Cards of your choice with the keyword \u201cSkeleton.\u201d" },
            threat: { per: 3 },
            heroActions: ["Free Mother", "Consecrate Grave", "Consecrate Weapon (later in the combat)"],
            extraRules: [
              "Demon Summoning: when the demon \u201cIrrhalk\u201d appears, turn over \u201cThe Demon of Wildenstein.\u201d",
              "Erratum: the v1.3 book lists the Act II hero actions here; the cards and the older rulebook (p. 23) give Free Mother, Consecrate (Bless) Grave and later Consecrate (Bless) Weapon.",
            ],
            defeat: { kind: "doom", text: "Every time a hero is knocked unconscious, you receive a doom counter. When you have as many doom counters as heroes, you lose." },
            victoryText: "You are victorious as soon as you defeat \u201cGrautax, the False Baron.\u201d",
            reward: "Reward Cards equal to the number of heroes, and experience points (see the end).",
            freeMotherBonus: true,
            afterDefeat: [
              "The Baron and his henchmen turn out to be a bigger challenge than you can handle, and you hastily retreat from this godsforsaken Boronyard. Hopefully, some other heroes will come and put an end to the Baron and his villainous deeds.",
            ],
            afterVictory: [
              "The Baron collapses to the ground with a rattle in his throat. You put an end to his undead existence by setting his body on fire and burning it to ash. His remaining henchmen crumble to dust. The heir\u2019s mother gives her child a heartfelt and tearful embrace.",
              "You did it! You unmasked the false Baron von Wildenstein and ended his evil reign. You may now claim your well-deserved inheritance. You return to the castle with the heir\u2019s mother in tow, as the early morning sun washes away much of the forest\u2019s threatening appearance.",
              "The servants and guests in the castle have come to their senses. They apologize for their actions of the previous evening. Whether you exercise leniency towards these poor souls is now entirely up to you, though it seems obvious that they were merely victims of the false Baron\u2019s magic.",
              "You are now in possession of the means and resources of a whole castle, but also subject to the responsibilities that come with it. And don\u2019t forget that your castle lies very close to the Shadowlands, which means that terrible dangers may threaten at your very doorstep. It seems only natural that you would go out there and drive those enemies from their caves and dungeons!",
            ],
            end: { xp: 2, text: "You have overcome the adventure. Each hero receives 2 experience points, +1 more each if you freed the heir\u2019s mother with the hero action \u201cFree Mother.\u201d" },
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- Chance encounter
  {
    id: "chance",
    title: "Chance Encounter",
    kind: "Single combat",
    pages: [16],
    art: "assets/art/pirate.webp",
    setting: "Anywhere in Aventuria",
    blurb: "A quick fight against a random band of henchmen. No story, no leader.",
    acts: [
      {
        id: "chance-1",
        title: "Chance Encounter",
        page: 16,
        art: "assets/art/pirate.webp",
        steps: [
          { type: "instruction", page: 16,
            text: "A chance encounter is handled like a normal adventure\u2019s combat. Decide on a difficulty and place the matching \u201cChance Encounter\u201d time scale." },
          { type: "combat", id: "chance-combat", page: 16, title: "Chance encounter",
            timeScale: "Chance Encounter", leaders: [],
            place: ["No Leader Cards: the henchman with the highest threat value (leftmost on a tie) counts as the leader"],
            decks: [],
            henchmen: { keywords: [], text: "All Henchman Cards, or a themed pile of your favorites." },
            threat: { per: 7 },
            heroActions: [],
            defeat: { kind: "doom", text: "Not defined by the rules: a common house rule is a doom counter per unconscious hero, losing at one per hero." },
            victoryText: "Defeat or put to flight all opponents.",
            reward: "Usually no experience points, but you can award some if you want.",
            afterDefeat: ["The band gets the better of you this time."],
            afterVictory: ["The last of your attackers falls or flees."],
            end: { xp: 0, text: "Chance encounters usually give no experience points." },
          },
        ],
      },
    ],
  },
];

AV.adventureById = function (id) {
  return AV.ADVENTURES.find(function (a) { return a.id === id; });
};
