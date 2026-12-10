/* =====================================================================
   DOMAIN DRAFT — GAME DATA
   ---------------------------------------------------------------------
   This is the only file you need to edit to retier, add characters,
   or change Kogane's lines.

   Tier letters: "S+", "S", "A", "B", "C", "D", plus "0" (zero points,
   only for characters with no cursed energy at all: Toji and Maki).
   Category keys: mind, body, ce (Cursed Energy), tech (Cursed Technique),
                  domain, speed

   Adding a character: copy any block in CHARACTERS, give it a new
   unique id, and set its tiers. Pictures: drop a file named
   images/<id>.jpg (or .png / .webp). No picture = name badge.

   Kogane's lines: "lines" is keyed by category. When a player puts
   this character in that category, one of those lines is used.
   Anything without a custom line gets a generic line below.
   Every line must be 150 characters or less (one voice clip each).

   Voice clips (optional): every line has an ID made from its text.
   Put audio/<ID>.mp3 in the audio folder and the game plays it with the
   line. lines.csv lists every ID and its exact text. If you change a
   line's wording, its ID changes too (see dev mode).
   ===================================================================== */

window.GAME_DATA = {
  title: "Domain Draft",
  announcer: "Kogane",
  storagePrefix: "dd-",

  categories: [
    { key: "mind",   name: "Mind",             icon: "🧠" },
    { key: "body",   name: "Body",             icon: "💪" },
    { key: "ce",     name: "Cursed Energy",    icon: "🔵" },
    { key: "tech",   name: "Cursed Technique", icon: "🤞" },
    { key: "domain", name: "Domain",           icon: "🏯" },
    { key: "speed",  name: "Speed",            icon: "⚡" }
  ],

  // Points a character earns in a slot, by their tier in that category
  points: { "S+": 12, "S": 10, "A": 8, "B": 6, "C": 4, "D": 2, "0": 0 },

  // Draw odds by OVERALL tier (percent). S+ is never guaranteed.
  drawOdds: { "S+": 3, "S": 7, "A": 15, "B": 25, "C": 25, "D": 25 },

  // One A-or-higher per run. If none shows by round 6, round 6 is
  // forced to one of these overall tiers.
  guaranteeTiers: ["A", "S"],

  // Black Flash: chance per placement, and bonus aura. The bonus counts
  // in 1v1 totals but never in the solo score %.
  blackFlash: { chance: 0.05, bonus: 2 },

  // Solo verdicts by score % (checked top to bottom)
  verdicts: [
    { min: 100, text: "Throughout Heaven and Earth, you alone are the honored one." },
    { min: 90,  text: "Special Grade sorcerer." },
    { min: 70,  text: "Grade 1. Solid." },
    { min: 50,  text: "Grade 3. Ijichi could have drafted that." },
    { min: 0,   text: "You got domain-expanded on. Go back to Jujutsu High." }
  ],

  CHARACTERS: [
    {
      id: "gojo", name: "Satoru Gojo", overall: "S+",
      tiers: { mind: "S", body: "A", ce: "S+", tech: "S+", domain: "S+", speed: "S+" },
      draw: ["NOTICE! Satoru Gojo has entered the draft! All players are advised to stop panicking. That is not a rule, just advice!"],
      lines: {
        domain: ["Unlimited Void placed in DOMAIN! Kogane has received infinite information and needs to lie down!"],
        body:   ["Rule check! Putting the strongest sorcerer in BODY is technically legal. Kogane is filing a complaint anyway!"],
        mind:   ["Gojo in MIND?! The man who said 'nah, I'd win' and then... Kogane is not allowed to finish that sentence!"],
        speed:  ["Gojo in SPEED! He teleported into the slot before you tapped it! Kogane's timer reads negative seconds!"]
      }
    },
    {
      id: "sukuna", name: "Ryomen Sukuna", overall: "S+",
      tiers: { mind: "S+", body: "S", ce: "S+", tech: "S+", domain: "S+", speed: "S" },
      draw: ["ALERT! The King of Curses has joined the game! Kogane recommends you do NOT make eye contact. With any of his four eyes!"],
      lines: {
        domain: ["Malevolent Shrine placed in DOMAIN! It has no barrier! It does not NEED a barrier! Kogane is being diced as we speak!"],
        tech:   ["Dismantle AND Cleave in TECHNIQUE! Points awarded! Kogane has been cut into a very neat cube!"],
        mind:   ["Sukuna in MIND! He planned this pick a thousand years ago and he is still disappointed in you!"],
        body:   ["Four arms in BODY! Kogane counted twice. Yes, four. Points awarded per arm! That is not a rule, Kogane panicked!"]
      }
    },
    {
      id: "yuta", name: "Yuta Okkotsu", overall: "S",
      tiers: { mind: "A", body: "A", ce: "S+", tech: "S", domain: "S", speed: "A" },
      draw: ["NOTICE! Yuta Okkotsu has been drawn! Rika is also here. Rika does not like you. Please pick carefully!"],
      lines: {
        ce:     ["Yuta in CURSED ENERGY! His reserves are bigger than Gojo's! Kogane checked the numbers and then hid!"],
        tech:   ["Copy in TECHNIQUE! He copied Kogane's announcer job too. Kogane is now unemployed. Points awarded anyway!"],
        domain: ["Authentic Mutual Love in DOMAIN! A domain full of swords and LOVE! Kogane is crying a little!"]
      }
    },
    {
      id: "toji", name: "Toji Fushiguro", overall: "S",
      tiers: { mind: "A", body: "S+", ce: "0", tech: "D", domain: "D", speed: "S+" },
      draw: ["WARNING! Toji Fushiguro has been drawn! He has zero cursed energy and somehow that is the scariest thing on this list!"],
      lines: {
        ce:     ["ERROR! ERROR! Toji has ZERO cursed energy! Zero points awarded! Kogane did the math twice and it is still zero!"],
        speed:  ["Toji placed in SPEED! Kogane tried to announce it but he was already behind you! Points awarded to a blur!"],
        body:   ["Heavenly Restriction in BODY! Max physical stats! Kogane suggests nobody tell him he got drafted!"],
        domain: ["Toji in DOMAIN?! He does not have one! He does not WANT one! He will just walk in and stab the person inside!"]
      }
    },
    {
      id: "kenjaku", name: "Kenjaku", overall: "S",
      tiers: { mind: "S+", body: "C", ce: "S", tech: "S", domain: "S", speed: "B" },
      draw: ["NOTICE! Kenjaku has entered the draft! Please do not ask about the stitches. Kogane asked once. Kogane regrets it!"],
      lines: {
        mind:  ["A thousand-year plan placed in MIND! Kogane has checked the records: this pick was scheduled in the Heian era!"],
        body:  ["Kenjaku in BODY? Which body? He has had like twelve! Kogane is awarding points to whoever he is wearing today!"]
      }
    },
    {
      id: "yuji", name: "Yuji Itadori", overall: "A",
      tiers: { mind: "A", body: "S", ce: "A", tech: "A", domain: "B", speed: "A" },
      lines: {
        body:  ["Yuji in BODY! He threw a shot put into a soccer goal in gym class! Kogane has added a new sport to the rules!"],
        mind:  ["Yuji in MIND! What's your type of woman? Doesn't matter, he is a big brother now and he will win anyway!"],
        speed: ["Yuji in SPEED! He runs 50 meters in three seconds! Kogane says that's illegal, but the rules allow it!"]
      }
    },
    {
      id: "megumi", name: "Megumi Fushiguro", overall: "A",
      tiers: { mind: "A", body: "B", ce: "B", tech: "S", domain: "B", speed: "B" },
      lines: {
        tech:   ["Ten Shadows in TECHNIQUE! With this treasure, I summon... a perfect pick! Points awarded!"],
        domain: ["Chimera Shadow Garden in DOMAIN! It is incomplete! Just like Megumi's will to live! Points awarded anyway!"],
        body:   ["Megumi in BODY?! He loses every fight and then summons a dog! Kogane is concerned for this child!"]
      }
    },
    {
      id: "geto", name: "Suguru Geto", overall: "A",
      tiers: { mind: "S", body: "B", ce: "A", tech: "S", domain: "D", speed: "B" },
      lines: {
        tech:   ["Cursed Spirit Manipulation in TECHNIQUE! He swallows curses! They taste like vomit rags! Points awarded!"],
        domain: ["Geto in DOMAIN?! He never showed one! Kogane is checking with Kenjaku... Kenjaku says no comment!"],
        mind:   ["Geto in MIND! A galaxy-brain cult leader! Kogane would join his cult if Kogane were not a shikigami!"]
      }
    },
    {
      id: "mahito", name: "Mahito", overall: "A",
      tiers: { mind: "A", body: "C", ce: "A", tech: "S", domain: "S", speed: "B" },
      lines: {
        tech:   ["Idle Transfiguration in TECHNIQUE! He reshapes souls! Kogane is keeping its soul in its pocket for now!"],
        domain: ["Self-Embodiment of Perfection in DOMAIN! One touch and you are a modern art piece! Points awarded!"]
      }
    },
    {
      id: "jogo", name: "Jogo", overall: "A",
      tiers: { mind: "C", body: "B", ce: "S", tech: "A", domain: "A", speed: "A" },
      lines: {
        mind:   ["Jogo in MIND?! He picked a fight with Gojo AND Sukuna! In the SAME arc! Kogane has notes!"],
        ce:     ["Jogo in CURSED ENERGY! He has a volcano for a head! Kogane is announcing from a safe distance!"],
        domain: ["Coffin of the Iron Mountain in DOMAIN! Sure-hit lava! Kogane's feet are getting warm!"]
      }
    },
    {
      id: "hakari", name: "Kinji Hakari", overall: "A",
      tiers: { mind: "B", body: "A", ce: "A", tech: "A", domain: "S", speed: "A" },
      lines: {
        domain: ["JACKPOT! Hakari in DOMAIN! Idle Death Gamble paid out! Kogane is dancing! Tururu, tururu, tururu!"],
        body:   ["Hakari in BODY! He hit the jackpot and is now immortal for four minutes! Kogane is not checking the math!"]
      }
    },
    {
      id: "higuruma", name: "Hiromi Higuruma", overall: "A",
      tiers: { mind: "S", body: "C", ce: "B", tech: "A", domain: "S", speed: "C" },
      lines: {
        domain: ["Deadly Sentencing in DOMAIN! Court is in session! Kogane pleads guilty to everything just to be safe!"],
        mind:   ["Higuruma in MIND! A lawyer who learned jujutsu in twelve days! Kogane has read the rules for months!"],
        body:   ["Higuruma in BODY?! OBJECTION! The court finds this pick guilty of being a terrible decision!"]
      }
    },
    {
      id: "todo", name: "Aoi Todo", overall: "A",
      tiers: { mind: "S", body: "S", ce: "B", tech: "A", domain: "D", speed: "A" },
      lines: {
        mind:   ["New rule added! Every player must now state their type of woman. Todo in MIND is approved by Kogane!"],
        tech:   ["Boogie Woogie in TECHNIQUE! *clap* Wait, where did Kogane go? *clap* Kogane is back! Points awarded!"],
        domain: ["Todo in DOMAIN?! He has no domain, but he has a BEST FRIEND! That is not a domain! Kogane checked!"]
      }
    },
    {
      id: "choso", name: "Choso", overall: "A",
      tiers: { mind: "B", body: "A", ce: "A", tech: "A", domain: "D", speed: "B" },
      lines: {
        tech:  ["Blood Manipulation in TECHNIQUE! Piercing Blood! Kogane would like to ask who gave him permission to be cool!"],
        mind:  ["Choso in MIND! His big idea is that everyone is his little brother! Kogane is now his little brother too!"]
      }
    },
    {
      id: "nanami", name: "Kento Nanami", overall: "A",
      tiers: { mind: "A", body: "A", ce: "B", tech: "B", domain: "D", speed: "B" },
      lines: {
        body:   ["Nanami in BODY! Overtime has started! Ratio technique hits at 7 to 3! Points awarded at time and a half!"],
        mind:   ["Nanami in MIND! A sorcerer who hates his job! Kogane respects it! Kogane also hates its job!"],
        domain: ["Nanami in DOMAIN?! He is a salaryman, not a domain guy! He would rather go home on time!"]
      }
    },
    {
      id: "kashimo", name: "Hajime Kashimo", overall: "A",
      tiers: { mind: "B", body: "A", ce: "A", tech: "S", domain: "D", speed: "S" },
      lines: {
        tech:  ["Mythical Beast Amber in TECHNIQUE! Max power, one use only! Kogane respects a man with no backup plan!"],
        speed: ["Kashimo in SPEED! He is literally made of lightning! Kogane got shocked just reading his file!"]
      }
    },
    {
      id: "yuki", name: "Yuki Tsukumo", overall: "A",
      tiers: { mind: "A", body: "A", ce: "S", tech: "S", domain: "D", speed: "B" },
      lines: {
        tech: ["Star Rage in TECHNIQUE! Virtual mass! She made herself a black hole! Kogane is being pulled in! Help!"],
        mind: ["Yuki in MIND! First question: what's your type of man? Second question: why is this pick so good?"]
      }
    },
    {
      id: "naoya", name: "Naoya Zenin", overall: "A",
      tiers: { mind: "B", body: "B", ce: "B", tech: "A", domain: "B", speed: "S+" },
      lines: {
        speed: ["Projection Sorcery in SPEED! 24 frames per second! Kogane blinked and Naoya was already insulting you!"],
        mind:  ["Naoya in MIND?! His one thought is that he is better than everyone! Kogane disagrees! Respectfully!"]
      }
    },
    {
      id: "maki", name: "Maki Zenin", overall: "B",
      tiers: { mind: "B", body: "A", ce: "0", tech: "D", domain: "D", speed: "A" },
      lines: {
        ce:    ["Maki in CURSED ENERGY?! She needs GLASSES to see curses! Zero points awarded! The Zenin clan is laughing at you!"],
        body:  ["Maki in BODY! She brought a spear, a staff, a sword and an attitude! Points awarded! Kogane apologizes for nothing!"],
        speed: ["Maki in SPEED! No cursed energy, all cardio! Kogane respects the grind!"]
      }
    },
    {
      id: "hanami", name: "Hanami", overall: "B",
      tiers: { mind: "B", body: "A", ce: "A", tech: "A", domain: "B", speed: "B" },
      lines: {
        domain: ["Ceremonial Sea of Light in DOMAIN! Flowers everywhere! Kogane has allergies! Points awarded! Achoo!"],
        mind:   ["Hanami in MIND! A tree who just wants humans to leave! Honestly? Kogane gets it!"]
      }
    },
    {
      id: "uraume", name: "Uraume", overall: "B",
      tiers: { mind: "B", body: "C", ce: "A", tech: "A", domain: "D", speed: "B" },
      lines: {
        tech: ["Ice Formation in TECHNIQUE! Frost Calm! Kogane is now a popsicle and will announce slowly!"],
        mind: ["Uraume in MIND! Their only plan is 'whatever Sukuna wants'! Kogane admires the loyalty!"]
      }
    },
    {
      id: "nobara", name: "Nobara Kugisaki", overall: "B",
      tiers: { mind: "B", body: "B", ce: "B", tech: "A", domain: "D", speed: "B" },
      lines: {
        tech: ["Straw Doll in TECHNIQUE! Resonance! She hammered a nail and somebody else felt it! Points awarded!"],
        mind: ["Nobara in MIND! She came from the countryside for Tokyo shopping and stayed for violence! Kogane approves!"]
      }
    },
    {
      id: "inumaki", name: "Toge Inumaki", overall: "B",
      tiers: { mind: "B", body: "C", ce: "B", tech: "A", domain: "D", speed: "C" },
      lines: {
        tech: ["Cursed Speech in TECHNIQUE! He said 'don't move' and now Kogane can't move! Points... awarded... help...!"],
        mind: ["Inumaki in MIND! His only words are rice ball fillings! Salmon! Kelp! Kogane thinks that means yes!"]
      }
    },
    {
      id: "panda", name: "Panda", overall: "B",
      tiers: { mind: "C", body: "A", ce: "B", tech: "B", domain: "D", speed: "B" },
      lines: {
        body:   ["Panda in BODY! He is a panda! He has three cores! Kogane says it is NOT a panda. It IS a panda!"],
        domain: ["Panda in DOMAIN?! He does not have one! Kogane is checking the bamboo forest! Still no!"]
      }
    },
    {
      id: "meimei", name: "Mei Mei", overall: "B",
      tiers: { mind: "A", body: "C", ce: "B", tech: "B", domain: "D", speed: "C" },
      lines: {
        mind: ["Mei Mei in MIND! She will help you for a fee! Kogane has been billed for this announcement!"],
        tech: ["Bird Strike in TECHNIQUE! She sent a crow on a kamikaze mission! Kogane will be next if it does not get paid!"]
      }
    },
    {
      id: "ishigori", name: "Ryu Ishigori", overall: "B",
      tiers: { mind: "C", body: "A", ce: "S+", tech: "B", domain: "D", speed: "B" },
      lines: {
        ce:   ["Ishigori in CURSED ENERGY! Granite Blast! His output is the biggest in history! Kogane's hair is gone!"],
        mind: ["Ishigori in MIND?! His plan is 'big beam'! Kogane wants to say no but it was a very big beam!"]
      }
    },
    {
      id: "dagon", name: "Dagon", overall: "B",
      tiers: { mind: "C", body: "B", ce: "B", tech: "B", domain: "A", speed: "C" },
      lines: {
        domain: ["Horizon of the Captivating Skandha in DOMAIN! A beach full of shikigami fish! Kogane forgot its sunscreen!"],
        mind:   ["Dagon in MIND! He was a cursed womb for most of his life! Kogane thinks he is still catching up!"]
      }
    },
    {
      id: "yaga", name: "Masamichi Yaga", overall: "B",
      tiers: { mind: "B", body: "B", ce: "B", tech: "B", domain: "D", speed: "C" },
      lines: {
        tech: ["Yaga in TECHNIQUE! Cursed Corpses! He makes plushies that fight! Kogane would like one!"],
        mind: ["Yaga in MIND! The principal! Kogane will now sit up straight and stop announcing during class!"]
      }
    },
    {
      id: "takaba", name: "Fumihiko Takaba", overall: "C",
      tiers: { mind: "D", body: "C", ce: "C", tech: "S+", domain: "D", speed: "C" },
      draw: ["NOTICE! A comedian has entered the draft! Kogane does not understand comedy! Please laugh at the right time!"],
      lines: {
        tech: ["Reviewing rules... the comedian in TECHNIQUE is... CORRECT?! Kogane does not get the joke but the points are real!"],
        mind: ["Takaba in MIND?! His best idea is a pun! Kogane did not laugh! Kogane was the only one who did not laugh!"]
      }
    },
    {
      id: "miwa", name: "Kasumi Miwa", overall: "C",
      tiers: { mind: "C", body: "C", ce: "C", tech: "D", domain: "D", speed: "B" },
      lines: {
        tech:   ["Miwa in TECHNIQUE?! She does not have one! She has a sword and a dream! Kogane respects the dream!"],
        domain: ["Miwa in DOMAIN?! She has a Simple Domain! That does NOT count! Kogane is sorry, Miwa!"]
      }
    },
    {
      id: "junpei", name: "Junpei Yoshino", overall: "D",
      tiers: { mind: "C", body: "D", ce: "C", tech: "C", domain: "D", speed: "D" },
      lines: {
        body: ["Junpei in BODY?! He is a movie fan, not a fighter! Kogane is sending him home to watch a film!"],
        mind: ["Junpei in MIND! He took advice from Mahito! Kogane recommends you never do that! Ever!"]
      }
    },
    {
      id: "ijichi", name: "Kiyotaka Ijichi", overall: "D",
      tiers: { mind: "B", body: "D", ce: "D", tech: "D", domain: "D", speed: "D" },
      draw: ["Notice! Kiyotaka Ijichi has been drawn! He is here to drive the car. Kogane wishes you luck. You will need it!"],
      lines: {
        mind:   ["Ijichi in MIND! Correct! He is the only one who reads the paperwork! Kogane salutes a fellow office worker!"],
        domain: ["Ijichi in DOMAIN?! His domain is the driver's seat! Gojo will slap him for this! Points barely awarded!"],
        body:   ["Ijichi in BODY?! He just got a call from Gojo and fainted! Kogane is calling an ambulance!"]
      }
    }
  ],

  // Generic lines (no names) when a placement has no custom line
  generic: {
    great: [
      "Points awarded! Big points! Kogane is very excited and that is not in the rules!",
      "NOTICE! An excellent placement has been detected! Kogane approves!",
      "Rule check complete! That pick is a certified Special Grade move!",
      "New rule added: that was a great pick! Kogane made the rule just now!"
    ],
    okay: [
      "Points awarded! A normal amount! Kogane has no further comment!",
      "Placement accepted. It is fine. Kogane has seen better and worse!",
      "Hmm! Grade 2 decision! Kogane is not mad! Kogane is not impressed either!",
      "Rule check: legal! Exciting? No! Points awarded anyway!"
    ],
    bad: [
      "ERROR! Kogane has detected a terrible placement! Minimal points awarded!",
      "WARNING! That pick has been flagged by the Culling Game committee!",
      "Points awarded: almost none! Kogane is very disappointed in you!",
      "NOTICE! You have been domain-expanded on by your own decisions!"
    ],
    // Low overall tier (C or D) placed in a category where they're S or S+
    secret: [
      "WAIT! WAIT! Kogane is re-reading the rules! That is... correct?! Hidden points unlocked!"
    ],
    // Drawn character is S or S+ overall and has no custom draw line
    hypeDraw: [
      "NOTICE! A Special Grade has entered the draft! Please do not waste them!",
      "ALERT! Huge cursed energy detected! Kogane recommends you pick wisely!"
    ],
    // Round 6 forced draw (guarantee kicked in)
    guaranteed: [
      "Pity rule activated! Kogane has added a strong sorcerer so this run is not a total disaster. You are welcome!"
    ]
  },

  // A placement Black Flashes (chance and bonus set in "blackFlash" above)
  blackFlashLines: [
    "BLACK FLASH! Cursed energy hit within a millionth of a second! Kogane is shaking! Bonus aura awarded!",
    "BLACK FLASH! The sparks are black! The sparks are BLACK! Bonus aura! Kogane saw it with its own eyes!",
    "NOTICE! A Black Flash has occurred! The sorcerer is now in the zone! Kogane is also in the zone!"
  ],

  // 1v1, when the Domain category is revealed
  domainClash: {
    clash: [
      "DOMAIN CLASH DETECTED! Two barriers enter, one barrier leaves! Kogane is backing slowly out of the colony!",
      "NOTICE! Two Domain Expansions at once! The sure-hit effects are fighting! Kogane is hiding behind a rock!"
    ],
    oneSided: ["One domain versus no domain! Somebody just got domain-expanded on! Kogane is so sorry!"],
    none: ["Domain check: neither team has a domain! Two people standing in an empty room! Kogane is bored!"]
  },

  // Solo results reaction, by score band
  soloQuips: {
    perfect: ["PERFECT! Kogane has nothing to correct! The Culling Game committee is giving you a standing ovation!"],
    elite:   ["Excellent drafting! A few points left on the table, but Kogane will allow it!"],
    solid:   ["A respectable team! Grade 1 work! Not Special Grade. Not yet!"],
    mid:     ["Kogane is not angry. Kogane is just... recalculating your life choices!"],
    bad:     ["NOTICE! This team has been disqualified for crimes against jujutsu! Please try again!"]
  },

  // 1v1 showdown calls, by how big the gap was in that category
  showdown: {
    copycat: ["You BOTH picked the same sorcerer?! COPYCATS! No points gained! Kogane is writing you both up!"],
    tie:     ["DEAD EVEN! Same points on both sides! Kogane checked the rules and they do not cover this!"],
    blowout: ["That is not a contest! That is a one-sided exorcism! Kogane looked away!",
              "BLOWOUT! Kogane is calling the clean-up crew! Ijichi, bring the car!"],
    clear:   ["Not even close! Kogane awards the points with no hesitation!",
              "A clear win! The losing side should consider a new technique!"],
    close:   ["Close! Very close! But Kogane counts points, not feelings!",
              "Won by a hair! Kogane needed a magnifying glass for that one!"]
  },

  // 1v1 final verdict (winner = most total aura)
  winner: {
    tie:       ["A TIE?! Exactly the same aura?! Kogane is adding a new rule: you both have to share the trophy!"],
    close:     ["By a hair! The closest match Kogane has ever announced! The loser should be proud. A little!"],
    dominated: ["DOMINATION! The loser has been exorcised! Kogane recommends you go back to Jujutsu High!"],
    normal:    ["We have a winner! The loser put up a fight, but a fight is not points! Kogane has spoken!"]
  }
};
