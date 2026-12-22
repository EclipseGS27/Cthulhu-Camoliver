# Cthulhu Camoliver: game design document

22 December 2026 · Version 1 · Design by George Sowidan

![Three cultists around one candle, with their gods standing behind them](img/table.jpg)

**Three friends. One candle. When it goes out, each of you can secretly become a god.**

A co-op roguelike deckbuilder for three players in a PC browser. You spend 35 minutes keeping each other alive. A voice offers each of you power that the others never see. Then the candle dies, and in the dark you each choose: stay human, or turn on your friends.

Every number here is a starting value for the first playtest. The pictures are staged with the real models and UI art, not screenshots of a working game.

**Contents:** [1 The game](#1-the-game-in-one-page) · [2 Five big ideas](#2-the-five-big-ideas) · [3 A run](#3-a-run-from-start-to-finish) · [4 Combat](#4-combat) · [5 Whispers](#5-whispers-and-light) · [6 The dark](#6-the-dark) · [7 Finales](#7-the-four-finales) · [8 Rewards](#8-embers-what-one-run-pays) · [9 The Vault](#9-the-vault-why-loyalty-wins-in-the-end) · [10 Grudges](#10-grudges-and-forgiveness) · [11 Cults](#11-the-seven-cults) · [12 Enemies](#12-regions-and-enemies) · [13 Cards](#13-cards) · [14 Story](#14-story-spoilers) · [15 Look and sound](#15-look-sound-and-feel) · [16 Solo](#16-playing-alone-or-with-one-friend) · [17 Tech](#17-technology) · [18 Build plan](#18-build-plan) · [19 Risks](#19-risks) · [20 Inspirations](#20-what-we-take-from-the-greats)

---

## 1. The game in one page

| | |
| --- | --- |
| Players | 3. Bots can fill seats |
| Length | 35 minutes a run |
| Platform | PC browser first, no install, join by link |
| Genre | Co-op roguelike deckbuilder with a secret betrayal |
| What it feels like | The best and worst night of your friendship |

**Four rules for every decision.** A feature that breaks one of these is cut.

1. **Everything helpful is also a threat.** Any card you take for the team is a card your god will use on the team.
2. **The game may lie. The numbers never do.** Every secret leaves a trace that a careful friend could notice.
3. **Nobody is told what to do.** There is no traitor role. Every betrayal is a choice someone made, about people they know.
4. **The table remembers.** What you do to your friends changes the next night, and the one after.

---

## 2. The five big ideas

These are the things players will describe to someone who has never heard of the game.

### Every card has two faces

![Four cards, each with the human side above and the god side below](img/cards.jpg)

You draft in the open. The human side is what the card does tonight. The god side is what it does if you turn. If you become a god, **your whole deck flips over**, and the friends who helped you build it have to fight it.

So "I'll take Shield a Friend" can be kindness, or it can be someone collecting *Hold Them Still*. Everybody can read both sides. Nobody can prove anything.

### The candle is the whole interface

One candle stands in the middle of the table. It is the clock, the light source and the fuse.

- Every round of combat burns it down.
- As it shrinks, the light pulls in. Enemies outside it become a pair of eyes, and you can no longer see what they plan to do.
- When it dies, the choice begins.

You never need a turn counter. You look at the candle and feel sick.

### The dark is real

When the candle goes out, the screen goes black for all three players at once. Twelve seconds. No timer, no music, just breathing. You make your choice. Then a match is struck, and you see who is still human.

### Gods that win stay won

If you turn and win alone, **your god does not go away**. The game saves your exact deck, your god and the last words you typed. It takes your group's treasure and waits. On a later night your friends will meet it as a boss, and you will be standing beside them, fighting yourself.

### The room keeps a diary

Between runs you sit in a real room, around the same table. Wax from old nights is still on it. The skull of a fallen god sits on the shelf. A book, the Ledger, writes down every night in one plain line each:

> *Night 14. Ines became Hastur. She said "sorry, I needed the hat." Bram forgave her.*

After fifty nights that book belongs to your group and nobody else.

---

## 3. A run from start to finish

| Step | Time | What happens |
| --- | --- | --- |
| Sit down | 1 min | Pick a cult. Marks from last night are visible (section 10) |
| Region 1 | 8 min | Learn your deck. You can still see everything |
| Region 2 | 9 min | The light shrinks. Your Acolyte becomes a High Priest at the end |
| Region 3 | 9 min | Mostly dark. You must rely on what your friends tell you |
| The dark | 30 sec | The candle dies. Everyone chooses |
| The finale | 7 min | One of four very different fights |

**A region has five stops,** and the group votes between two paths at each fork:

- 2 fights
- 1 crossroads: a story event, the Bone Market or a rest
- 1 elite fight or a second crossroads, depending on the path
- 1 guardian, the region's High Priest

**The candle starts with 36 wax.** A combat round burns 1. A crossroads burns 1. A rest burns 2 and heals 12 Vigor each. A normal run uses about 33.

**Running out early is allowed.** If the wax hits 0 before the last guardian, the finale starts right there and you lose the upgrades you never reached. Slow, safe play has a price, so no timer is needed.

**Shared money.** Bones go into one purse for all three. Anybody can spend it, everyone sees who did, and there is never enough.

**Passing a note.** Once per region, each player may send one friend a private note of up to 60 characters. The third player sees that a note was passed, and to whom. They never see what it said.

---

## 4. Combat

![A fight late in a run, with the light pulled in close](img/fight.jpg)

Turn-based, and all three of you play at the same time.

### A round

1. **Look.** Every enemy in the light shows what it will do and to whom. Enemies in the dark show a question mark.
2. **Play.** Draw 5 cards and gain 3 Nerve. Everyone plays cards in any order, together. Cards work the moment they are played.
3. **Ready.** When all three press Ready, the enemies act.
4. **Burn.** The candle loses 1 wax.

Each player has 40 Vigor. Guard blocks damage and disappears at the end of the round.

### Light, Edge and Dark

The table has three rings around the candle.

| Ring | Rule |
| --- | --- |
| Light | You can see and hit enemies normally |
| Edge | You can see them. Single-target attacks do 3 less damage |
| Dark | Their plans are hidden. Only cards that say so can reach them |

Above 24 wax the whole table is lit. At 24 the outer ring goes dark. At 12 only the ring beside the candle is safe to read. **The game gets harder because you know less, not because the numbers get bigger.**

### Chorus: the reason to talk

Every card carries one of four Signs. If all three of you play the same Sign in one round, the table erupts.

| Sign | Chorus effect |
| --- | --- |
| Blade | All three strike again for half damage |
| Ward | Nobody loses Guard at the end of this round |
| Chant | Everyone draws 1, and every hidden plan is shown |
| Blood | Everyone heals 4 |

It is announced as it builds: one bell, two bells, then a full choir with the third card. It is the biggest co-op thrill in the game. It is also how you notice that somebody had a Blade in hand and chose not to play it.

### Falling

At 0 Vigor you are Fading. You keep your seat and may play one card per round. If the fight is won you return with 10 Vigor and a Scar, a dead card in your deck. If all three are Fading, the run ends and each player gets 1 Ember.

Nobody ever sits and watches for ten minutes.

---

## 5. Whispers and Light

![The King in Yellow offers a private gift](img/whisper.jpg)

Twice in every region, all three screens go quiet at the same moment. Something speaks to each of you. Only you can see your own offer.

- **Take the gift.** You get a big boost at once, and it is yours alone.
- **Refuse it.** All three of you get 1 Light for the finale, including you.

That is 18 offers per run, so the most Light a group can earn is 18 each. **Three refusals beat three gifts. One gift beats one refusal.** That is the whole problem.

### Nobody can see which one you picked

- Every whisper takes exactly 20 seconds for everyone, however fast you answer.
- Both buttons make the same sound and the same flicker of the flame.
- Light totals stay hidden until the candle dies.

### But the numbers never lie

Every gift leaves one honest trace, and every trace has an innocent explanation.

| Gift | What it does | What a friend might notice |
| --- | --- | --- |
| The Pallid Mask | Your first card each fight is free | You spent 4 Nerve in a round |
| Salt in the Blood | Your attacks do 2 more damage | That Strike did 8, not 6 |
| A Second Heart | You return from 0 Vigor once | You should be Fading |
| Borrowed Eyes | You see plans in the dark | You blocked something you could not have seen |
| Deep Pockets | Draw 1 more card each round | You played six cards |
| Kind Lies | Shows you what one friend was offered | You asked a very specific question |

Chorus, relics and some cards can produce the same numbers. So a good liar needs a story, and a good friend needs to be paying attention.

The full list is 24 gifts, in [`content/levels/gifts.txt`](../content/levels/gifts.txt). Every one has its trace and at least one other thing to blame it on.

### The whisperer has watched you play

Lines are built from things that really happened: who took the last heal, who went quiet, who passed a note. A claim about a friend is **true two times in three**, and the game says so in the rules. It is useful enough to believe and unsafe enough to regret. When several lines fit, it always uses the most specific one.

> *"Bram has taken two gifts from me tonight. Will you be the only one who stayed poor?"*

**Taking gifts does not make you a traitor.** Plenty of loyal players take one because they are about to die. That is what makes accusing someone so uncomfortable.

---

## 6. The dark

The most important thirty seconds in the game. If this moment is not unforgettable, nothing else matters.

1. **The flame gutters.** Music thins to one held note. The camera sinks to table height.
2. **It goes out.** The screen is black. The music stops.
3. **Two words appear,** faint, on your screen only: *Stay* and *Turn*. You hold one for two seconds to choose. If you do nothing, you stay.
4. **Twelve seconds pass** no matter how quickly you decide. If you turned, you may type your last words.
5. **A match is struck.** Each player's gifts are revealed one at a time, as small black flames above their head. You learn what your friends took before you learn what they did.
6. **The match reaches the last player's fingers.** Whoever turned is not a person any more.

![The match is struck, and one of the three has become Hastur](img/reveal.jpg)

**If all three stayed,** the match touches the wick, the candle relights, and every point of Light you earned rises out of it at once. It should be the happiest moment in the game, because for twelve seconds each of you truly did not know.

### The Promise

Before the last guardian, each of you may lay a hand flat on the table. That is all it does. The Ledger writes *promised* beside your name, and later it writes whether you kept it.

There is no reward and no penalty. Not doing it is also an answer.


---

## 7. The four finales

| What happened in the dark | The fight |
| --- | --- |
| Nobody turned | All three against the true boss, a Great Old One played by the game |
| One turned | Two humans against a friend who is now a god |
| Two turned | Two gods and one human. Last one standing wins |
| All three turned | Three gods, no rules |

### Using Light

Humans spend Light in the finale. Gods lose all of theirs.

| Cost | Effect |
| --- | --- |
| 1 | A card you play does 3 more damage or gives 3 more Guard |
| 2 | Gain 1 Nerve |
| 5 | Bring a Fading friend back with 15 Vigor |

A lone human facing two gods has their Light doubled. It is the longest shot in the game, and winning it earns a unique title.

### Playing as the god

A god should feel huge and still be quick to play.

- You have 110 Vigor, plus 15 for each gift you took.
- Your deck flips. Draw 5, with 4 Nerve.
- At the start of each round you lay **two cards face down**. Humans see each card's Sign but not what it does.
- Humans play their cards. Then yours turn over, one at a time.
- Your cult's god power is always active (section 11).

The face-down cards give every round a small reveal, and they let your friends use what they know about you.

### Ending on time

From round 8, all damage doubles each round. No finale can stall.

### Win chances to aim for

Real results need the real game. These are the targets we tune towards.

| Finale | Target | Moves with |
| --- | --- | --- |
| Three loyal beat the boss | 60% | 40% at 6 Light, 60% at 12, 75% at 18 |
| Lone god beats two humans | 55% | 35% with no gifts, 55% with 3, 65% with 6 |
| Lone human beats two gods | 20% | Mostly the gods' hatred of each other |

---

## 8. Embers: what one run pays

Embers buy permanent unlocks: options and stories, never a bigger number. The [30 unlocks and 11 god trophies](cards/embers.jpg) cost 210 Embers in all, about 50 loyal nights. Anything one of you has unlocked works for the whole table that night.

| Ending | Reward |
| --- | --- |
| All loyal, you beat the true boss | 6 each |
| All loyal, the boss wins | 1 each |
| One god, and the god wins | 10 for the god, 1 for each human |
| One god, and the humans win | 4 for each human, 0 for the god |
| Two or three gods | 7 for the last one standing, 1 for a losing human, 0 for a losing god |

With the target win rates, your average result is:

| | You stay | You turn |
| --- | --- | --- |
| Both friends stay | 4.0 | **5.5** |
| One friend turns | 2.35 | **2.8** |
| Both friends turn | 2.2 | **2.33** |

In a single run, turning is always a little better. But if all three think that way, each gets 2.33 instead of 4. **One night on its own is a prisoner's dilemma. The Vault is what breaks it.**

**Faking it does not pay.** A group that agrees to take turns being a god who wins on purpose earns 12 Embers between them each night. Three honest loyal players also average 12, and only they fill the Vault.

---

## 9. The Vault: why loyalty wins in the end

The Vault belongs to your group of three, called a Circle. It stands in the corner of the room and you can watch it fill.

### The rules

1. Every all-loyal win adds one treasure and one lock turns.
2. From the third win on, each win has a **1 in 3 chance** to open it. A group's very first Vault can open from the second win, at 1 in 2.
3. When it opens, everyone gets something big: a new cult, a new region, and the next part of the story.
4. If a lone god wins, it takes 60% of the treasure for its player at once, and **carries the Vault's progress away with it**.
5. That god now waits as your next true boss. Beat it on an all-loyal night and the progress comes back, plus one.

### Two changes from the first draft, and why

I simulated the Vault thousands of times ([`tools/payoff_sim.py`](../tools/payoff_sim.py)). Your reward table holds up exactly. Two Vault rules did not.

**Burning the Vault turned it into a grind.** With a betrayal in 29% of runs, which is the one in 3 to 4 you wanted:

| After a theft | Average runs to open one Vault | The unluckiest tenth of groups |
| --- | --- | --- |
| Progress goes back to zero | 17.8 | 37 or more |
| **The god carries it, and you can win it back** | **11.6** | **20 or more** |

It also makes a better story. "Everything is gone" makes people quit. "Hastur has our stuff" makes them press Play.

**"Opens after 3 to 6 wins" did not make anyone sweat.** With a fixed limit the prize gets surer as the count climbs, so the pull to betray stops growing after the third win. With a steady 1 in 3 chance the treasure keeps growing while the odds stay the same, so the pull rises every time.

| Loyal wins so far | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| Advantage of staying loyal, 3 to 6 rule | +0.9 | +1.9 | +3.0 | +2.9 | +2.8 | +2.8 |
| Advantage of staying loyal, **1 in 3 rule** | +0.8 | +1.6 | +2.6 | +1.6 | +0.7 | **-0.7** |

*In Embers, if opening the Vault is worth 20 Embers to you and your friends forgive at once. This table assumes progress is lost after a theft. Being able to win it back softens the punishment, so watch this first in playtests.*

At five wins, robbing your friends becomes the smart move. That is the drama you asked for, and now the maths creates it.

**One thing the numbers demand:** opening a Vault must feel worth at least 20 Embers to each player. At 5, betrayal is the better play at every count if friends always forgive.

**Grudges do half the work.** If a betrayed group stops trusting for just two runs, loyalty becomes the better play at every count, by about 6 to 10 Embers. The Vault gives you a reason to stay. Your friends' faces give you a bigger one.

### How long it all takes

There are five Vaults. The first takes about 7 runs and the others about 12 each, so a typical Circle sees the true ending after about **53 runs, or 31 hours**.

| Vault | Opens |
| --- | --- |
| 1 | The Faceless cult, the Lightless City and story part 1 |
| 2 | The Hungry cult, the White Waste and story part 2 |
| 3 | The Sleeping cult, the Warm Dark and story part 3 |
| 4 | The Key cult, the Place Between and story part 4 |
| 5 | The Fourth Chair, the only true ending |

### What each path unlocks

| Loyal, for the group | Betrayer, for yourself |
| --- | --- |
| New cults, regions and story | New god forms and forbidden cards |
| The true ending | Trophies, titles and bragging rights |

**Unlocks add options, never strength.** A veteran and a newcomer start every run equal.

---

## 10. Grudges and forgiveness

**The Mark.** If you turned last night, your cultist wears a black handprint tonight. Everyone sees it. One loyal run removes it.

**Forgive or shun.** At the first crossroads, each friend of a marked player chooses in secret.

- **Forgive:** if both friends forgive, all three of you gain 1 Light.
- **Shun:** the marked player gets no reward from the next fight, and *you* lose 1 Light.

Shunning costs the person who does it. Anger should be a choice, not the obvious play.

**The Ledger remembers.** It counts who has turned, who has forgiven and who has never once betrayed anyone. The whisperer reads it too.

**What we aim for:** one betrayal every 3 to 4 runs. That needs each player to turn about one time in ten. An average night then looks like this:

| Ending | How often |
| --- | --- |
| All loyal, and you win | 43% |
| All loyal, and the boss wins | 29% |
| A lone god wins | 14% |
| A lone god is killed by its friends | 11% |
| Two or more gods | 3% |

If betrayal is too common, raise the value of the Vault first. If it is too rare, make the gifts stronger. Leave the Ember table alone, because it already works.

---

## 11. The seven cults

Your cult decides your starting cards, your human power and the god you might become. All of them already have an Acolyte, a High Priest and a god model.

You begin each run as the **Acolyte**. After the second region you become the **High Priest**. The third shape is up to you.

| When | You get | Choice |
| --- | --- | --- |
| Sit down | Your cult's power | None |
| First guardian falls | A **rite**, a small rule that is always on | 1 of 3 |
| Second guardian falls | High Priest: a better power, and a **vow** | 1 of 2 |
| You turn | An **aspect**, the shape your god takes | 1 of up to 3 |

The first aspect always answers. The second needs 2 bottles of ink poured into god faces, the third needs 4 (section 13). So the strongest shapes belong to people who have been planning this, and the ink they poured is a clue you could have caught. All 63 are in [`content/levels/cults.txt`](../content/levels/cults.txt), and on the cult pages linked in section 13.

| Cult | Human power | God | God power |
| --- | --- | --- | --- |
| **The Drowned** · start | *Tide.* Once per fight, push every enemy out one ring | Cthulhu | *Dream.* Each round one human sleeps: they see their hand, but play only 1 card |
| **The Horned** · start | *Offering.* Lose 4 Vigor to heal a friend for 8 | Shub-Niggurath | *A Thousand Young.* Two Ghouls claw up each round. Every third round, one is a Dark Young |
| **The Masked** · start | *Cue.* Hold back a card. Next round it plays free | Hastur | *Do Not Say It.* He names a Sign. Anyone who plays it takes 5 |
| **The Faceless** · Vault 1 | *Mimic.* Copy the last card a friend played | Nyarlathotep | *Your Face.* He fights with copies of the best card from each human deck |
| **The Hungry** · Vault 2 | *Hunger.* Under half Vigor, your attacks do 4 more | Ithaqua | *The White Distance.* Humans cannot help each other two rounds in a row |
| **The Sleeping** · Vault 3 | *Patience.* Unspent Nerve carries over, up to 3 | Tsathoggua | *Let Him Lie.* He sleeps and grows stronger each round. He wakes when hurt, or when he feels like it |
| **The Key** · Vault 4 | *Foresight.* See your next 3 cards and reorder them | Yog-Sothoth | *It Already Happened.* Twice per finale, the last round happens again |

**Each god asks its friends a different question.** Against Hastur you change what you play. Against Ithaqua you lose the friend beside you. Against Tsathoggua you argue about whether to wake him.

**The second and third aspects are betrayer unlocks.** They appear once you have won with that god. Two of them come with their own models, the **King in Yellow** for the Masked and **Rhan-Tegoth** for the Hungry.

---

## 12. Regions and enemies

You visit three regions each run. The third one decides which true boss waits for you, unless one of your own gods has taken the seat.

**Every enemy has one trick,** and each trick is a small question about trust.

| Region | Enemy | Its trick |
| --- | --- | --- |
| **The Sunken Town** | Deep One | Hits harder for each other Deep One in the same ring |
| | Shoggoth | Swallows the last card played and uses it next round |
| | Starspawn | Whoever hits it first takes the damage back |
| **The Birthing Wood** | Ghoul | Heals fully if anyone is Fading |
| | Mi-Go | Steals a card. Kill it and *any* player may take that card |
| | Dark Young | Pulls one player close. Only the other two can free them |
| **The Yellow Theatre** | Undead | Stands up again next round, unless two players hit it |
| | Byakhee | Attacks whoever has the most Guard |
| **The Lightless City** · Vault 1 | Nightgaunt | Makes no sound and never shows its plan |
| | Flying Polyp | Moves the light away from one player |
| | Hunting Horror | Grows while it is in the dark |
| **The White Waste** · Vault 2 | Wendigo | Hunts the player with the least Vigor |
| | Gnoph-Keh | Freezes the Guard of anyone standing alone |
| **The Warm Dark** · Vault 3 | Formless Spawn | Splits when hit by one big attack |
| | Serpent Man | Offers a real bribe to one player, in front of everyone |
| | Wizard | Turns one card in someone's hand to its god side |
| **The Place Between** · Vault 4 | Mutant | Looks like one of you until it is hit |
| | Abomination | Copies the last Chorus and uses it on you |
| | Spawn of Yog-Sothoth | Is in two rings at once |

**Guardians** are the High Priests of each region. They play from the same card pool you do, god side up. It teaches you what those cards become long before the first betrayal.

---

## 13. Cards

![The Drowned, both faces of every card](cards/drowned.jpg)

**One card is two designs.** 170 cards and 21 forbidden ones give 382 faces, and each costs one drafting decision instead of two. All of them are written, and each face has its own picture, posed and lit with the game's own figures.

| Set | Cards | See them |
| --- | --- | --- |
| Shared | 30 | [Sheet](cards/shared.jpg) |
| Drowned, Horned, Masked, Faceless | 20 each | [Drowned](cards/drowned.jpg) · [Horned](cards/horned.jpg) · [Masked](cards/masked.jpg) · [Faceless](cards/faceless.jpg) |
| Hungry, Sleeping, Key | 20 each | [Hungry](cards/hungry.jpg) · [Sleeping](cards/sleeping.jpg) · [Key](cards/key.jpg) |
| Forbidden, from betrayal | 21 | [Sheet](cards/forbidden.jpg) |
| Scars | 8 | [Sheet](cards/scars.jpg) |

The first test uses 30 of them: 12 shared and 6 from each of 3 cults.

**Your starting deck has 10 cards:** 4 Strike (6 damage), 4 Guard (6 Guard) and 2 cards from your cult. After each fight you pick 1 of 3, and your friends see what you were offered.

### Two inks

Each elite and each guardian leaves every player **one bottle of ink**, so 3 to 6 in a run. A bottle improves one face of one card. You choose which face.

- Everyone sees **which card** you inked. Nobody sees **which face**.
- Ink on the human face helps the table tonight. Ink on the god face does nothing at all until you turn.
- It leaves honest evidence. If you inked *Strike* and it still deals 6, somebody may notice.

Every other deckbuilder asks what makes your deck stronger. This asks who you are making it stronger for, and you have to answer in front of people.

### Words on the cards

| Word | Meaning |
| --- | --- |
| Bleed 3 | Lose 3 Vigor at the end of each round, then it drops by 1 |
| Exposed 2 | The next 2 hits on it deal half as much again |
| Shaken 2 | Its next attack deals 2 less |
| Burn | The card is gone until the fight ends |
| Your young | Ghouls (6 Vigor, hit for 3) and Dark Young (14 Vigor, hit for 7) |
| Lay | Play face down with only the Sign showing |
| A human | On a god face, anybody who is not you. That includes another god |

**How to design one**

1. Write a human side that helps someone else, if it can.
2. Write a god side that uses the same idea against them. *Shield a Friend* becomes *Hold Them Still*.
3. The best cards make a friend say "wait, why did you take that?"
4. If only one side is exciting, throw it away.

| Card | Cost · Sign | Human side | God side |
| --- | --- | --- | --- |
| Strike → Rend | 1 · Blade | Deal 6 | Deal 8 |
| Guard → Thick Skin | 1 · Ward | Gain 6 Guard | Gain 8 Guard. Keep it |
| Shield a Friend → Hold Them Still | 1 · Ward | Give a friend 8 Guard | That human cannot Guard this round |
| Knife in the Dark → Knife in the Back | 1 · Blade | Deal 6. If it is targeting a friend, deal 6 more | Deal 6 to a human. If it is the friend you healed most, deal 6 more |
| Borrowed Heart → Kept Heart | 0 · Blood | Lose 3 Vigor. A friend gains 1 Nerve | Steal 1 Nerve from the last friend you helped |
| Read the Stars → I Know Your Hand | 1 · Chant | Show every hidden plan this round | See one human's hand. Burn a card from it |
| Stand Together → Stand Apart | 2 · Ward | All three gain 5 Guard | Humans cannot help each other this round |
| Last Match → Lights Out | 1 · Chant | The light reaches one ring further this fight | Humans cannot see your Signs for 2 rounds |
| Low Tide → High Tide *(Drowned)* | 2 · Chant | Push every enemy at the Edge into the Dark | Everyone is at the Edge. Deal 9 to each |
| Drowned Hymn → Undertow *(Drowned)* | 1 · Chant | Draw 1. The next Chorus counts double | The next Chorus the humans make is yours |
| Milk and Honey → Suckle *(Horned)* | 1 · Blood | All three heal 4 | Each of your young heals you for 3 |
| Dress Rehearsal → Final Act *(Masked)* | 1 · Blade | Deal 4 now and 8 next round | Name a player. In 2 rounds, deal 20 to them |

### Relics

Relics are small lasting rules, one after each guardian. They sit on the table as real objects: the sea god idol, the grimoire, a skull, a pile of bones. The group is offered three, takes one, and has to decide who holds it.

**A relic turns with its holder.** Each has a second rule for a god's hands. Handing somebody the best relic is a real act of trust. There are [30 of them](cards/relics.jpg), 18 from the start and 12 unlocked.

### Scars

When you come back from Fading you carry a Scar, a dead card that takes up room. None of the 8 is only bad, and two of them go away when you help or stand beside a friend.

---

## 14. Story (spoilers)

<details>
<summary>Open only if you want the ending</summary>

You are three nobodies in 1926 who found a room under a chapel. It has a table, a candle and **four chairs**.

At first the voice seems to be the gods. Over the Vaults you learn that it is one voice doing all of them. The gods never wanted you. Something else is dealing the cards, and it needs exactly three people in the room.

- **Vault 1:** An older Ledger is found, in the same handwriting as yours. Three other friends were here before you.
- **Vault 2:** Their last page. All three turned on the same night.
- **Vault 3:** The voice slips. It repeats something one of you typed in the dark, weeks ago.
- **Vault 4:** The fourth chair is warm.
- **Vault 5:** The candle will not go out. The one who whispers sits down.

**The final boss is your own history.** The Dealer plays with the decks of every god that ever won in your Circle, with your names on them and the last words you typed. A group that betrayed each other often faces a monster of its own making. A group that never did faces a nearly empty hand, and the seven gods of the game step in to fill it.

**The last whisper is spoken out loud.** For the only time in the game, all three players see the same offer: everything, forever, to whichever one of you reaches first. The timer is long. Nobody has to say anything.

If all three refuse, the fourth chair is empty, and somebody opens a window. It has been morning for a while.

If anyone reaches, the night ends. The Ledger writes their name, and you try again tomorrow.

There is one ending. You reach it together or you do not reach it.

</details>

---

## 15. Look, sound and feel

### One look

- **One light source.** The candle lights the scene. Anything you can see, you see because of it.
- **Figures on a table.** Models stand and slide like game pieces, then come alive to strike. This is a style, and it also fits our animation set exactly: nobody has to walk.
- **Everybody acts.** On top of Idle, Attack, Hurt and Death there are 303 clips posed by hand for this game. People guard, chant in seven different ways, bleed for you, help, listen to the whisper, fade, get up again, stay and turn. Monsters have an entrance, a readable wind-up, a trick of their own and a stagger. Gods arrive, lay cards, gloat and get caught bluffing.
- **Colour means cult.** Green Drowned, red Horned, gold Masked, blue Faceless, white Hungry, orange Sleeping, violet Key.
- **Painted frames only.** Every panel, button and card uses the existing bronze, leather and vellum art. No plain boxes.

![Some of the new clips](img/animations.jpg)

### Where your existing work goes

| What you made | How many | Its job here |
| --- | --- | --- |
| Acolytes | 7 | The players, regions 1 and 2 |
| High Priests | 7 | The players in region 3, and every region's guardian |
| Gods | 9 | 7 player gods and true bosses, 2 unlockable forms |
| Monsters | 19 | Every normal enemy |
| Table props | 10 | Relics, Vault pieces and the room itself |
| Painted icons | 82 | Plans, Signs, relics, level-ups and cult seals |
| UI frames and materials | 20 | Cards, whispers, gauges, buttons and the table |
| Painted unit portraits | 42 | Ledger pages, cult select, the friend list |
| Smoke, ink, splash and blast effects | 5 | Attacks, drownings and the candle dying |
| Attack effects and summoning code | | God reveals. The summoning effect that knits a god from burning threads becomes the turn itself |

**Still to make:** the candle, the room, four chairs, the Vault door, a match, the black handprint, and models for the relics that only have an icon.

### Feel

- **A hit lands** with a short freeze, a shove, a flash and one heavy sound.
- **Chorus** is the loudest thing in the game: three bells, a choir and the whole table jumping.
- **Damage counts up** instead of just appearing.
- **Silence is a tool.** The game gets quieter as the candle burns down, so the end feels close before anything happens.

### Sound

Recorded sounds only, never generated. The whisperer never speaks actual words. You read the line while a voice murmurs just below understanding, slightly to the left of you if it is lying. Nobody is told about that. Somebody will find it.

### Comfort

- Reduced flashing and shaking, full text scaling, remappable keys.
- Signs have shapes as well as colours.
- A "dim, not black" option for players who cannot be in the dark.
- The whisperer uses only what happens inside the game. It never brings up anything from outside it.

---

## 16. Playing alone or with one friend

Bots fill empty seats and **choose in secret like everyone else**. Each bot has a hidden nature, drawn when you first meet it.

| Nature | How it behaves |
| --- | --- |
| Loyal | Refuses nearly everything. Turns only if you betrayed it before |
| Greedy | Takes gifts, but rarely turns |
| Ambitious | Turns when the Vault is rich |
| Wounded | Copies whatever you did to it last |
| Devout | Seems perfect. Has been waiting for one specific night |

They keep their names and their memories between runs. The solo story is about two strangers who slowly become people you trust, or should not have.

Bots play fair: they know only what a person in that seat would know. Runs with a bot pay Embers. Only a solo Circle, one person with the same two bots, may fill a Vault that way, so three-player groups cannot swap an unreliable friend for a machine.

---

## 17. Technology

Built on what already works in your browser version of Cthulhu Wars.

- **TypeScript and Three.js**, with all rules in one engine that runs without graphics. Same split as before: the screen only asks the engine what is allowed.
- **Cloudflare hosts the tables.** Join by link, no account.
- **The server keeps every secret.** Your browser never receives a friend's whisper, gift, note or choice until the reveal. A cheater reading network traffic finds nothing, not even a difference in message size or timing.
- **Runs replay exactly** from a seed and a list of actions. That gives us bug reports, the Ledger, saved gods and overnight bot testing for free.
- **Cards are data.** Each card is one line with two faces, in [`content/cards`](../content/cards). `node tools/cards/build.mjs` reads every sentence and stops if it meets a rule, name or picture it does not know. 244 of the 382 faces use only the 55 shared rules.
- **If someone leaves,** a bot takes the seat, stays loyal and finishes the run. Leaving after the reveal counts as a loss.
- **Target:** 60 frames a second at 1080p on an RTX 3050. A normal scene is ten figures and one god.

---

## 18. Build plan

Each step has one question to answer. If the answer is no, fix it before moving on.

| Step | Build | Question |
| --- | --- | --- |
| **1. Solo test** | One region, 3 cults, 30 two-sided cards, 5 enemies, 2 bots, whispers, the dark, and two finales: all loyal, and one god | Does your thumb hesitate in the dark? |
| **2. Three friends** | The same content online, with notes and Chorus | Do people keep talking about it after they close the tab? |
| **3. The long game** | Embers, Vault, Marks, saved gods, the Ledger | Does the group ask to play again after a betrayal? |
| **4. The full night** | 3 regions, all four finales, relics, crossroads | Is a run 35 minutes, and does the third region feel dark? |
| **5. Content** | All 7 cults and regions, 170 cards, the story | Are all 7 gods chosen? |
| **6. Launch** | Demo, store page, trailer | The trailer is one shot: a real group, in the dark, for twelve seconds |

### Where the solo test stands

Built, in `game/`. It plays one region in one night, so some numbers differ from the full game:

| | Full game | Solo test |
| --- | --- | --- |
| Wax | 36 | 20 for the region |
| Whispers | One per region fight | 3 |
| Boss Vigor | Not set yet | 230 before each god's own adjustment, plus 16 for every gift anyone took |
| Lone god Vigor | 110, plus 15 per gift | 220, plus 35 per gift, before each god's own adjustment |
| A god's round | 2 cards, 4 Nerve | 3 cards, 6 Nerve |
| Who can turn | Everyone | At most one |

Bots, 3000 nights for each finale: 55% wins against the boss (target 60%), 54% for a lone god (target 55%). A lone god with no gifts wins about 43%, and with three gifts about 73%. All of this is bots against bots. Whether a person feels tempted is still open.

### The solo test must prove

- A run through one region and a finale takes under 15 minutes.
- Bots playing thousands of games land near the targets: 60% for the boss fight, 55% for a lone god.
- You feel tempted at least once per run, and at least once you lie out loud to a bot.
- You can explain a loss. "I should have noticed" is a good loss. "That was random" is a bad one.

### What to measure from the first online game

Betrayals per run · win rate of each finale · Light per run · gifts per player · **how often a group starts another run within five minutes of a betrayal.** That last number decides whether this game works.

---

## 19. Risks

| Risk | What we do |
| --- | --- |
| Someone is truly hurt by a betrayal | Turning is never hidden as an accident, Marks clear after one run, forgiving is rewarded, and stolen progress can be won back |
| Groups agree to always stay loyal | They still get a strong co-op game. The whisperer works on each of them separately, and the fifth loyal win tests everyone |
| One skilled player gives all the orders | Private hands, hidden gifts, everyone plays at once, and the shrinking light gives each seat different information |
| Playing the god is too slow or too hard | Two face-down cards a round, and guardians teach god cards early |
| Two sides per card is too much to read | One line per side, the god side shown on hover, and the first run uses 12 simple cards |
| Needs three people | Bots with memories, and joining by link in seconds |
| Win rates drift from the targets | Overnight bot matches after every balance change |
| 382 faces are too many to balance by hand | The checker finds broken wording and wild prices today. Real balance needs the engine and overnight bots, so expect many numbers to move |
| 150 sentences need a rule of their own | The other rules are shared. Build those first, and cut one-of-a-kind cards that are not worth their code |

**Before selling it, settle these three:**

- **The name.** "Cthulhu Wars" belongs to Petersen Games, so this game must not look connected to it. *Cthulhu Camoliver* is fine as a project name. Store title ideas, none checked yet: *The Fourth Chair*, *Twelve Seconds Dark*, *One Candle Left*.
- **Creature names.** Lovecraft's own creations are generally treated as free to use, but several here came from later authors or other games. Get Tsathoggua, Ithaqua, Rhan-Tegoth, Gnoph-Keh, Byakhee and Dark Young checked, or rename them. The models can stay.
- **AI art.** Steam asks you to declare it. Say so plainly.

---

## 20. What we take from the greats

The longer version, with sources, is in [`research.md`](research.md).

| Game | What it proved | What we do with it |
| --- | --- | --- |
| Slay the Spire | Showing enemy plans turns luck into skill | We show them, then take them away as the candle burns |
| Inscryption | A card game can be a place with someone in it | The table, the room and the thing in the fourth chair |
| Balatro | Simple numbers can feel enormous | Chorus, and damage that counts up |
| Hades | Losing can move the story forward | Every ending adds a line to the Ledger and a reason to return |
| Darkest Dungeon | A dying torch is better than a timer | One candle for clock, light and fuse |
| Among Us | People are the best content | No assigned traitor. We only supply the reason |
| Undertale | A game that remembers is a game you respect | Marks, saved gods and a whisperer who quotes you |
| Hollow Knight | Fighting your own ghost for what you lost | The god who took the Vault is your friend's old self |
| Into the Breach | Perfect information makes great arguments | The first region is fully lit, so the last one hurts |
| Buckshot Roulette | One table and one awful choice is enough | Twelve seconds in the dark |

**What none of them did:** put real friendship at stake, over weeks, with a fair reason to break it and a better reason not to.

---

*Every other deckbuilder asks whether you can beat the boss. This one asks whether you will become it.*
