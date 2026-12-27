// Garvey game content, shared by the player view (/garvey/play/) and the DM view (/garvey/dm/).
// Places sit on the world map (viewBox 1600 x 1000). Right-path places carry the puzzles from the old Right Path deck;
// every right-path map from the cabin to the Stone Door has 2 wrong exits: one hard stop on its own map ("A"),
// and one that runs 2 or 3 wrong maps and hard-stops on the last one ("B"). Anything under `dm` is DM-only.
window.GARVEY=(()=>{
const RULE_ROLL='The kid says the plan, the plan picks the stat. Roll a d6: Easy 2+, Normal 3+, Hard 4+, Very hard 5+. +1 if it uses the kid\'s best stat. A buddy helping = roll twice, keep the better. A kid with 6 in that stat wins one job of that kind per stop with no roll.';
const STOP6='Any climb, jump, push, break or dig here fails, even on a 6. Say it kindly: "You give it everything, but it won\'t budge."';

const items={
  lincoln:{name:'Shadow Cat',hear:'A black cat with glowing eyes',pic:'items/lincoln',at:'cabin',
    fight:'Bonus action every turn: the cat scratches one monster for 2.',trail:'Squeezes into gaps, sniffs out hidden things, leads Lincoln in the dark.'},
  meili:{name:'Moon Owl',hear:'A silver owl that lands on Meili\'s shoulder',pic:'items/meili',at:'cabin',
    fight:'Swoop (bonus action): one monster misses its next attack, then the owl rests 3 rounds. Owl\'s Eye (free, once every 3 rounds): the owl circles one monster and everyone sees if it is at full health, hurt, or below half.',
    trail:'Spots things from up high, flies a vine across the Broken Bridge, spots thin ice, lights one cave tunnel.'},
  duncan:{name:'Bow of Artemis',hear:'A tiger-striped bow with a golden paw print',pic:'items/duncan',at:'cabin',
    fight:'Each of Duncan\'s 2 arrows does +1. Once a fight, in place of both shots, a Moon Arrow: d6 + 3 at any range (kills 2 critters of a swarm).',trail:'Shoots a rope arrow across gaps, knocks down things out of reach.'},
  melody:{name:'Windrunner Boots',hear:'Shiny boots with wings',pic:'items/melody',at:'bridge',
    fight:'Once a fight: double move.',trail:'Snow and ice never slow Melody, who can pull a friend out of a crack or a hole.'},
  mack:{name:'Dragonfang Blade',hear:'A heavy old sword',pic:'items/mack',at:'bridge',
    fight:'Every hit Mack lands does +2: bolt, Fireball or a swing.',trail:'Chops, pries, breaks; cuts nets and ropes.'},
  teagan:{name:'Mjolnir',hear:'A stubby hammer with lightning on it',pic:'items/teagan',at:'hollow',
    fight:'Thunder Strike every 3rd turn ("the hammer needs to recharge"): 2d6 on the target, plus a d6 to every monster within 2 tiles, kills d6 critters. Other turns: hit for d6 + 1, or throw it 6 tiles and it comes back.',trail:'Smashes rock and ice.'},
  london:{name:'Stormsong Dagger',hear:'A dagger that hums like a wand',pic:'items/london',at:'hollow',
    fight:'Stab next to London for d6 + 2, or a spark bolt up to 6 tiles for d6 + 2 that also does 2 to everything next to the target.',trail:'Glows near hidden things, cuts ropes and vines, lights 2 tiles in the dark cave.'},
  calen:{name:'Spark Mouse',hear:'A tiny yellow mouse with a zigzag tail and red cheeks',pic:'items/calen',at:'hollow',
    fight:'Once a turn, roll a d6: on 4 to 6 it zaps a monster for 1, and that monster does 2 less on its next attack.',trail:'Senses the right Stone Door number: solves one dial free, once per puzzle.'}
};

// pic: [key, label]; key 'treasure' shows the item cards of `treasure`, 'signs' and 'dials' are drawn in the page
const P=(k,l)=>({k,l});
const places=[
{id:'intro',name:'The Mystery of the Missing Dinosaur',kind:'intro',x:800,y:880,
 pics:[P('title','Title'),P('meet','Meet Garvey')],
 dm:{say:'Garvey, our friendly dinosaur, was last seen chasing off a band of goblins, and he never came back. He\'s been gone a long time. It\'s cold out there, he\'s hungry, and he\'s probably scared and lonely. Keep your eyes open for anything that could warm him up, fill his tummy or cheer him up. And watch for treasures along the way, because they\'ll help you on your quest and in battle.',
  steps:['Read the hook above.','Introductions, oldest to youngest: hero name, best stat (Strong, Quick or Smart), one fun thing.','Set buddies: London + Duncan, Lincoln + Calen, Meili + Melody, Mack + Teagan.','Every kid rolls a d6 once for turn order and keeps it all game. Type the rolls on the Fight tab, Setup.','Explain how to play (Game tab). Then move the party to the cabin.']}},

// ---------------- right path ----------------
{id:'cabin',name:'Garvey\'s Cabin',num:1,kind:'right',time:'Evening',x:800,y:870,
 pics:[P('cabin','The cabin'),P('lockbox','The locked box'),P('treasure','Treasure')],
 treasure:['lincoln','meili','duncan'],fights:[['raccoons','Only on a 3rd wrong try at the lockbox']],
 exits:[{to:'woods',label:'Into the woods'},{to:'cabinA',label:'The town road',nameless:1},{to:'cabinB1',label:'The dark pines'}],
 dm:{say:'You reach Garvey\'s cabin. The door is open and the place is a mess. Chairs are tipped over, a big bookshelf is lying on the floor, and upstairs something has scratched the balcony rail. On the kitchen table there\'s a locked box with three dials, and next to it, Garvey\'s journal.',
  steps:['Let them search. Every kid who searches finds something.','They MUST read the journal: "Garvey drags his tail when he\'s sad" and "Garvey won\'t go near ice since he slipped last winter." Both lines matter at the Snowy Trail.','Snack (dino crackers) in the kitchen. His favorite toy is upstairs on his bed. Remind them once: Garvey will be cold, hungry and scared.','Open the lockbox (2-7-3). Inside is the map scrap pointing into the woods.'],
  jobs:['STRONG: lift the toppled bookshelf. Under it: the 2nd food bowl (bowl dial = 2) and the Shadow Cat, hiding.','QUICK: climb to the upstairs balcony. The rail has 3 scratches (paw dial = 3) and the Moon Owl is perched on it.','SMART: read the journal, and notice the wall clock stopped at 7 (clock dial = 7). The Bow of Artemis hangs right under the clock.'],
  answer:'Lockbox 2-7-3. Bowl = 2 (one bowl in the kitchen, one under the bookshelf). Clock = 7. Paw = 3 (balcony scratches).',
  hints:['Miss 1: "Something big knocked that bookshelf over."','Miss 2: "Did anyone hear that? Something under the bookshelf just meowed."','Miss 3: 3 raccoon bandits burst out of the pantry (1-round mini fight). One drops a bowl as it runs, which gives the bowl number.'],
  treasureNote:'The three treasures sit where the three dial numbers are: the cat under the bookshelf, the owl on the balcony rail, the bow under the clock. So finding a number finds a treasure. Kids hear only the description; say "Hold onto it. You\'ll figure out what it can do."',
  notes:['Fixed: the old brief let the Shadow Cat find the bowl and the Moon Owl read the dials, but the kids only get those treasures by doing these jobs. Here the treasures are the reward, not the help.']}},

{id:'woods',name:'Into the Woods',kind:'right',time:'Dusk',x:720,y:735,
 pics:[P('woods','The woods'),P('footprint','A three-toed footprint'),P('stream','Following the stream')],
 exits:[{to:'bridge',label:'Follow the stream'},{to:'woodsA',label:'The fox track'},{to:'woodsB1',label:'The old mill road'}],
 dm:{say:'The map scrap shows a trail into the woods. Not far from the cabin you find a huge footprint in the mud with three big toes. A stream runs beside the trail.',
  steps:['The FIRST 3-toe print. Garvey has 3 toes (bears have 5). It\'s the clue they compare against later. No roll needed.','The prints follow the stream toward a bridge. Keep it quick.'],
  jobs:['STRONG: push through the thick bushes along the stream.','QUICK: hop along the stream stones without getting wet.','SMART: match the print to the size of Garvey\'s food bowl.']}},

{id:'bridge',name:'The Broken Bridge',num:2,kind:'right',time:'Dusk',x:820,y:600,
 pics:[P('bridge','The Broken Bridge'),P('crabs','River crabs'),P('campfire','The campfire'),P('treasure','Treasure')],
 treasure:['melody','mack'],fights:[['rcrabs','Only on a 3rd miss getting across']],rest:'Short rest 1 at the campfire on the far bank: every kid gets 4 HP back, knocked-down kids stand up, treasures recharge.',
 exits:[{to:'hill',label:'Up the hill'},{to:'bridgeA',label:'Downstream'},{to:'bridgeB1',label:'The birch grove'}],
 dm:{say:'The old bridge is broken. There\'s a gap in the middle, the planks look loose, and the water below is cold and fast. How will you get across?',
  steps:['Any one way across works. Then the campfire on the far bank: short rest 1.','At the campfire: Melody finds the Windrunner Boots drying by the fire, Mack finds the Dragonfang Blade stuck in a stump.','The wrong exits leave from the campfire side, after the rest.'],
  jobs:['STRONG: carry a log over the gap.','QUICK: hop the stepping stones.','SMART: spot the dry stones.'],
  hints:['Each miss: the kid slips into the cold water, 2 damage.','Miss 1: the planks are loose, so walking the bridge won\'t work.','Miss 2: "Teagan, that dead tree by the bank looks weak."','Miss 3: 3 river crabs climb out (mini fight).','Treasure help: Meili\'s Moon Owl (found at the cabin) can fly a vine to the far bank and tie it off, so the kids swing across. Duncan\'s bow can shoot a rope arrow across.']}},

{id:'hill',name:'Up the Hill',kind:'right',time:'Night falls',x:930,y:470,
 pics:[P('hill','Up the hill'),P('mountain','Toward the mountain')],
 exits:[{to:'snowy',label:'Toward the mountain'},{to:'hillA',label:'The steep gully'},{to:'hillB1',label:'The hunter\'s trail'}],
 dm:{say:'The trail climbs up and up. The trees get smaller, the air gets colder, and soon there\'s snow under your feet.',
  steps:['Quick and calm. Let a kid or two say how their hero handles the cold.','If they left the snack or the toy at the cabin, mention Garvey must be getting cold and hungry.','The 3-toe prints keep climbing toward the mountain.'],
  jobs:['STRONG: break a path through the deep snow.','QUICK: race up the slope.','SMART: notice the prints and the tail drag go toward the mountain.']}},

{id:'snowy',name:'The Snowy Trail',num:3,kind:'right',time:'Night, snow falling',x:860,y:350,
 pics:[P('fork','The Snowy Trail'),P('signs','Three paths')],
 fights:[['lucky','Lucky pick only: 2 snow goblins, then straight into Fight 1 at Pine Hollow']],
 exits:[{to:'hollow',label:'Pine Hollow'},{to:'snowyA',label:'Windy Ridge'},{to:'snowyB1',label:'Frozen Pond'}],
 dm:{say:'The trail splits three ways. Each path has a sign, but the wind has knocked them crooked. Which way did Garvey go?',
  steps:['Windy Ridge: 3-toe prints, but NO tail drag (Garvey is sad, he\'d drag his tail). Wrong, hard stop at a cliff.','Frozen Pond: prints AND tail drag, but it crosses ice (Garvey won\'t go near ice). Wrong, the trick path; runs 2 maps.','Pine Hollow: prints, tail drag, an orange scale on a branch, no ice. RIGHT. Something small and yellow sits in that branch (Calen\'s Spark Mouse).'],
  answer:'Pine Hollow.',
  hints:['Clues: the print matches the one in the woods; the journal (sad = tail drag, scared of ice); if they skipped the journal, a torn page blows up the trail with both lines.','Each miss: snow covers one clue.','Hint 1: "These look just like the one by the cabin."','Hint 2: "What did the journal say Garvey is scared of?"','Treasure help (all found by now): the Shadow Cat sniffs out the orange scale, the Moon Owl spots the ice on the pond path.','Lucky pick (right with no reason): they keep their treasure, but 2 snow goblins jump out at Pine Hollow right after the treasure, then straight into Fight 1, no breather.'],
  notes:['Cut from four signs to three so this map has 2 wrong paths like every other one. The old Broken Sign goblin trap is now map 2 of the Frozen Pond path.']}},

{id:'hollow',name:'Pine Hollow',kind:'right',time:'Night',x:990,y:270,
 pics:[P('hollow','The sheltered path'),P('treasure','Treasure'),P('wolves','Wolves!'),P('troll','The Frost Troll!')],
 treasure:['teagan','london','calen'],fights:[['warmup','Fight 1, right after the treasure']],
 exits:[{to:'door',label:'Up to the mountain'},{to:'hollowA',label:'The fallen pine'},{to:'hollowB1',label:'The lantern path'}],
 dm:{say:'The prints and the tail drag lead into the sheltered pines. An orange scale is caught on a branch, something small and yellow is sitting next to it, and something shiny is half buried in the snow.',
  steps:['Treasure FIRST: Teagan finds Mjolnir half buried in the snow under the pine, London finds the Stormsong Dagger stuck in the trunk, Calen\'s Spark Mouse hops down from the branch.','Then Fight 1, the ambush: "The howling gets louder. Wolves come out of the trees, and behind them something huge stomps through the snow."','Fight 1 (about 5 rounds): round 1 4 wolves; round 2 Frost Troll + 1 ogre; round 3 2 more wolves (hold these back if they struggle); round 4 finish the troll.','Every monster beaten counts toward the Stone Door tally.'],
  jobs:['STRONG: pull the hammer out of the frozen snow.','QUICK: catch the little mouse before it runs off.','SMART: notice the humming coming from the tree trunk.']}},

{id:'door',name:'The Stone Door',num:4,kind:'right',time:'Night',x:1120,y:175,
 pics:[P('door','The Stone Door'),P('dials','The four dials')],
 fights:[['door','Goblin guards jump out first']],rest:'Short rest 2, just past the door on a sheltered ledge: 4 HP back, treasures recharge. A thick wool BLANKET is folded in a corner (Garvey\'s cold fix).',
 exits:[{to:'cave',label:'Through the door'},{to:'doorA',label:'The cliff ledge'},{to:'doorB1',label:'Down the ravine'}],
 dm:{say:'In the side of the mountain is a giant stone door with four dials on it. But first, goblin guards jump out to stop you!',
  steps:['Door fight: 5 goblin guards. They drop a sack: a TALLY STICK, a MAP WITH 3 X\'s, a SKETCH OF A 3-TOE FOOT. Hand them over one at a time as hints. Add the 5 goblins to the tally.','Then the dials. "Words glow over each dial as you touch it."','The wrong exits are along the mountain. If they wander off before the dials, any monsters they beat out there count for dial 4 when they come back.'],
  answer:'1) Heroes at the door = 8. 2) Toes = 3. 3) Numbered stops passed = 3 (the cabin, the bridge, the Snowy Trail: the circles 1, 2 and 3 on the map; the door is 4). If they say 4, nudge, don\'t fail. 4) Monsters fallen = your tally (Game tab), door goblins included.',
  hints:['Miss 1: hand over the toe sketch or the 3-X map.','Miss 2: hand over the tally stick. Green gas puts 1 kid to sleep.','Miss 3: 2 more kids fall asleep. Sleepers wake when the door opens.','Full fail: forced short rest (1-minute huddle), Garvey\'s roar sounds fainter, the next fight gets +1 monster, then the dials reset. Goblin stragglers poke for 1 if they stall.','Treasure help: Calen\'s Spark Mouse (found at Pine Hollow) senses one right number, once per puzzle. No critter swarm at the door.'],
  notes:['Dial 3 now matches the map: only the big stops have numbered circles (1 cabin, 2 bridge, 3 Snowy Trail, 4 this door), so the kids can count them.']}},

{id:'cave',name:'Echo Cave',num:5,kind:'right',time:'Night, pitch dark inside',x:1275,y:125,
 pics:[P('rest2','A safe spot to rest'),P('cave','Echo Cave'),P('tunnels','Four tunnels'),P('cage','Garvey in a cage!'),P('free','Garvey is free!')],
 fights:[['swarm','On the way in, before the tunnels'],['bear','Bear den tunnel (wrong)'],['decoy','Decoy horn tunnel (wrong)']],
 exits:[{to:'gate',label:'The new cave exit'}],
 dm:{say:'Inside the mountain it\'s completely dark. Far away you hear a sad roar echoing off the walls. It sounds like Garvey!',
  steps:['Short rest 2 happens first, just inside the door (the blanket is here).','LIGHT: London\'s dagger lights 2 tiles, the Moon Owl lights one tunnel, the Shadow Cat lets Lincoln see. With no light, each move roll a d6: 1-2 = bump into something, 1 damage.','CAVE SWARM on the way in (about 2 rounds): 20 critters + 2 goblin lookouts. Keep it light: bruised, not badly hurt.','FOUR TUNNELS (number them how you like): RIGHT = 3-toe prints, chain links, orange scales, goblin prints going IN only. BEAR DEN = 5-toe prints, a cave bear wakes (fight), then back. DRIPPING MINE CART = drips like footsteps, dead end, one kid slips for 1. GOBLIN DECOY HORN = echoes like a roar, 2 goblins come running (fight).','THE CAGE: "There he is! Garvey is locked in a cage, shivering. He looks so happy to see you. How will you get him out?" Any one plan on a 3+: lift the cage (Strong), pick the lock (Quick), pull the right lever of three (Smart). Each miss, the Cave King\'s laugh echoes closer; on a 3rd miss the ambush comes early: Garvey stays caged for finale round 1 and breaks out in round 2.','GARVEY\'S NEEDS once he\'s out: blanket (cold) = +1 on each heal; snack (hungry) = each attack does 4; toy or a song (scared) = +1 to a heal or an attack, your pick.','Garvey joins: roll his d6 initiative. They head out by a new cave exit.'],
  hints:['Tunnels: each wrong tunnel is a miss. Hint 1: "Garvey has three toes." Hint 2: "Goblins carried him in. Look for prints that only go one way."','Full fail (3 wrong tunnels): forced short rest, roar fainter, the finale gets +1 monster.'],
  notes:['The cave keeps its own four tunnels (the in-cave puzzle). The 2-wrong-paths rule covers the maps from the cabin up to the Stone Door.']}},

{id:'gate',name:'The Cave King\'s Gate',kind:'right',time:'Night',x:1430,y:215,
 pics:[P('king','The Cave King!')],fights:[['finale','The finale: four waves, about 7 rounds']],
 exits:[{to:'home',label:'The way home'}],
 dm:{say:'You squeeze out of a new cave exit into the cold night air. Waiting in the snow is the Cave King, with his whole crew behind him!',
  steps:['Garvey\'s happy roar heals every kid to full. Used charges stay used unless you give them back.','Waves (25 critters each): 1 hard at the start (King, 4 runts, 3 warriors, 2 beetles); 2 medium at King 140; 3 hard at 100; 4 medium at 60. 3 rounds with no wave = the next wave anyway. A wave\'s critters scatter when its last runt, warrior or beetle falls.','Add 1 Goblin Warrior to wave 1 per full retreat. Save the King\'s last hit point for a kid.','Garvey (you): heal 2 times, protect 2 kids, attack 3 targets. Tail Swipe when things look dire. Mjolnir too strong? "The hammer needs to recharge."']}},

{id:'home',name:'Back Home',num:6,kind:'end',time:'Just before sunrise',x:860,y:905,
 pics:[P('bridgehome','Over the bridge'),P('home','Back home'),P('theend','The End')],
 dm:{say:'With the Cave King beaten, Garvey lets out a huge happy roar. You walk him out of the cave, down the mountain and back over the bridge, just as the sun comes up. Back at the cabin, Garvey curls up on the porch, warm and full and safe. You did it, heroes!',
  steps:['Ask everyone: "What did your hero do that you\'re proud of?"','Garvey gives each kid a thank-you (a hug, a roar, a lick).','Celebrate. Everyone wins together.']}},

// ---------------- wrong paths ----------------
// Cabin A: hard stop on its own map
{id:'cabinA',name:'The Town Road',kind:'wrong',from:'cabin',stop:true,x:1015,y:935,pics:[P('w-snowbank','The town road')],
 dm:{say:'A wide road runs downhill toward town. It\'s buried in fresh snow, and there isn\'t a single footprint on it.',
  turn:['Say: "The map scrap points into the woods, not down the road."','Say: "Garvey\'s big prints start at the back door, not the front."','Do: a crow flaps back over the cabin toward the woods and caws.'],
  stop:'A snowplow pushed all the snow into one huge wall across the road, taller than the cabin. It crumbles under every hand and boot.',
  back:'They walk back to the cabin. No cost.'}},
// Cabin B: 2 maps
{id:'cabinB1',name:'The Dark Pines',kind:'wrong',from:'cabin',path:'cabinB',step:1,of:2,x:600,y:925,pics:[P('pines','Deeper into the pines'),P('eyes','Eyes in the trees')],
 dm:{say:'The trail winds into thick, dark pines. Branches block the sky. The prints you followed fade under fresh snow. Only big boot prints go on ahead.',
  turn:['Say: "That little dinosaur moan sounds farther away than before."','Say: "Somebody look for three-toed prints. Any here?" (none)','Do: something watches them from the dark. Ask "What do you do?"'],
  jobs:['STRONG: climb a tree to look around (only more trees).','QUICK: sneak past the rustling bushes.','SMART: notice there are no three-toed prints anywhere.']}},
{id:'cabinB2',name:'The Bramble Wall',kind:'wrong',from:'cabinB1',path:'cabinB',step:2,of:2,stop:true,x:430,y:880,pics:[P('brambles','Dead end! Wolves!')],
 fights:[['w1','3 wolves at the dead end (1 or 2 rounds, the easiest wrong-path fight)']],
 dm:{say:'The trail ends at a wall of thorny brambles taller than a house. Three wolves step out of the thorns.',
  turn:['Say: "There are no footprints past the thorns at all."','Say: "Through the trees you can still see the cabin\'s light behind you."'],
  stop:'The bramble wall. Cut a hole and it grows back before anyone can step through.',
  back:'A white rabbit hops out of the thorns and leads them back to the cabin. Offer the rabbit\'s short rest if the wolves hurt them.'}},

// Woods A
{id:'woodsA',name:'The Fox Track',kind:'wrong',from:'woods',stop:true,x:905,y:770,pics:[P('w-ravine','The ravine')],
 dm:{say:'A narrow track leads to a gully. Small prints go in and out of a burrow.',
  turn:['Say: "Count the toes. These have four. How many did the big print have?"','Say: "These prints are tiny. Garvey is BIG."','Do: the stream gurgles off to the side, away from this track.'],
  stop:'The gully drops into a deep ravine. The only way over is a rotten log that crumbles when a foot touches it. Even Duncan\'s rope arrow pulls out of the soft dirt.',
  back:'They walk back to the woods. No cost.'}},
// Woods B: 3 maps
{id:'woodsB1',name:'The Old Mill Road',kind:'wrong',from:'woods',path:'woodsB',step:1,of:3,x:560,y:675,pics:[P('w-millroad','The old mill road')],
 dm:{say:'A wide road with old cart tracks leads away from the stream. A broken wagon wheel lies in the snow.',
  turn:['Say: "The stream\'s getting quieter. You can barely hear it now."','Say: "Only boot prints and cart tracks. No tail drag."','Do: Lincoln\'s cat sits down in the road and won\'t walk any farther.'],
  jobs:['STRONG: lift the wagon wheel (nothing under it).','QUICK: run ahead to look (the road keeps going, no prints).','SMART: notice the tracks are wheels and boots, not toes.']}},
{id:'woodsB2',name:'The Crooked Cabin',kind:'wrong',from:'woodsB1',path:'woodsB',step:2,of:3,x:400,y:705,pics:[P('crooked','An old cabin'),P('cellar','Into the cellar!')],
 fights:[['w2','Zombies in the cellar (2 rounds)']],
 dm:{say:'A crooked old cabin sits in the snow. One window glows. The boot prints go right up to the door... and none of them are three-toed. When they step inside: CRACK! The rotten floor breaks and they tumble into the cellar, landing softly on old sacks.',
  turn:['Say: "That is NOT a dinosaur moan." (the zombies)','Say: "The jars down here say HUNTER on them, not Garvey."','Do: after the fight, the stairs creak up to one more room. Ask "Are you sure?"'],
  jobs:['STRONG: shove the barrels off the bottom of the stairs.','QUICK: dodge a rolling barrel.','SMART: read the KEEP OUT sign and spot that the prints are all boots.']}},
{id:'woodsB3',name:'Upstairs',kind:'wrong',from:'woodsB2',path:'woodsB',step:3,of:3,stop:true,x:250,y:665,pics:[P('upstairs','Upstairs')],
 dm:{say:'The stairs creak up to a dusty room. Moonlight comes through the window. On the floor is a dinosaur... but it\'s a plastic toy, not Garvey!',
  turn:['Say: "Out the window, the stream and the woods are far behind you now."'],
  stop:'The only other door is nailed shut with iron bars, and the window looks down a cliff. There\'s nowhere left to go.',
  back:'A white rabbit sits on the windowsill, hops down the stairs and leads them all the way back to the woods. Offer the rabbit\'s short rest if they fought.'}},

// Bridge A
{id:'bridgeA',name:'Downstream',kind:'wrong',from:'bridge',stop:true,x:1075,y:610,pics:[P('w-waterfall','The waterfall')],
 dm:{say:'A slippery path follows the river away from the bridge. The rocks along it are shiny with ice.',
  turn:['Say: "Ice everywhere. What did the journal say about Garvey and ice?"','Say: "The three-toed prints go up the hill, not along the water."','Do: the roar ahead gets louder and louder. It\'s water, not a dinosaur.'],
  stop:'The path ends at a roaring waterfall. The rocks beside it are glassy ice. Melody\'s boots keep her from slipping on flat ice, but this is a straight drop.',
  back:'They walk back to the campfire. No cost.'}},
// Bridge B: 2 maps
{id:'bridgeB1',name:'The Birch Grove',kind:'wrong',from:'bridge',path:'bridgeB',step:1,of:2,x:640,y:520,pics:[P('w-birches','The birch grove')],
 dm:{say:'White trees stand close together like a crowd of ghosts. The path between them is smooth, with no prints at all.',
  turn:['Say: "No prints. No tail drag. Nothing."','Say: "Garvey is huge. Could he even squeeze between these trees?"','Do: the mountain disappears behind the trees.'],
  jobs:['STRONG: bend two trees apart to look through.','QUICK: run to the next clearing (more birches).','SMART: notice the trees are too close together for a big dinosaur.']}},
{id:'bridgeB2',name:'The Dead-End Canyon',kind:'wrong',from:'bridgeB1',path:'bridgeB',step:2,of:2,stop:true,x:470,y:470,pics:[P('w-canyon','The canyon')],
 dm:{say:'The birches open into a narrow canyon. Tall rock walls rise up on both sides, and the end of the canyon is a flat wall of stone.',
  turn:['Say: "Your voice echoes back at you. No roar answers."'],
  stop:'The canyon\'s back wall: smooth, icy rock, too high to see over. Even Mack\'s sword just bounces off.',
  back:'A white rabbit hops out from behind a rock and leads them back to the campfire. No fight here.'}},

// Hill A
{id:'hillA',name:'The Steep Gully',kind:'wrong',from:'hill',stop:true,x:1110,y:505,pics:[P('w-rockslide','The rockslide')],
 dm:{say:'A steep gully cuts up the side of the hill. Loose rocks clatter down as you climb.',
  turn:['Say: "The big prints went the other way, toward the mountain."','Say: "Hear that rumble? That\'s the rocks, not Garvey."'],
  stop:'A rockslide fills the gully wall to wall. The rocks shift and roll whenever anyone climbs. Mack\'s sword can\'t chop rock.',
  back:'They walk back down to the hill path. No cost.'}},
// Hill B: 3 maps
{id:'hillB1',name:'The Hunter\'s Trail',kind:'wrong',from:'hill',path:'hillB',step:1,of:3,x:1150,y:420,pics:[P('w-huntertrail','The hunter\'s trail')],
 dm:{say:'A trail of boot prints leads off the hill. A lantern hangs from a post, and a sign points to a lodge.',
  turn:['Say: "Boots, boots and more boots. Who are we following?"','Say: "The mountain is behind you now."','Do: Meili\'s owl lands on the sign and turns its head back toward the mountain.'],
  jobs:['STRONG: pull the sign post out (it says LODGE).','QUICK: grab the lantern down.','SMART: count the boot prints (two people, no dinosaur).']}},
{id:'hillB2',name:'The Old Lodge',kind:'wrong',from:'hillB1',path:'hillB',step:2,of:3,x:1300,y:440,pics:[P('ogre','The ogre wakes up!')],
 fights:[['w3','2 goblins and an ogre, then a 2nd ogre (2 rounds)']],
 dm:{say:'A big dusty lodge. Little eyes blink in the dark... and then something huge snores in the wardrobe.',
  turn:['Say: "That\'s a goblin hideout, not a dinosaur\'s."','Say: "There\'s a hallway, but no prints go down it."'],
  jobs:['STRONG: hold the wardrobe door shut.','QUICK: dash past the sleeping ogre.','SMART: notice the goblin map shows the mountain the other way.']}},
{id:'hillB3',name:'The Lodge Hall',kind:'wrong',from:'hillB2',path:'hillB',step:3,of:3,stop:true,x:1460,y:400,pics:[P('hall','The haunted hall')],
 dm:{say:'A long hallway stretches into green light. The eyes in the old paintings follow you. At the end, a door glows. A dusty note on the wall says: TURN BACK.',
  turn:['Say: "TURN BACK. Garvey went the other way."'],
  stop:'The glowing door at the end of the hall. No handle, no hinges, and it won\'t move an inch.',
  back:'A white rabbit hops out from under a painting and leads them back to the hill path. Offer the rabbit\'s short rest.'}},

// Snowy A
{id:'snowyA',name:'Windy Ridge',kind:'wrong',from:'snowy',stop:true,x:690,y:300,pics:[P('w-cliff','A cliff edge!')],
 fights:[['ridge','2 wolves wait in the rocks']],
 dm:{say:'The prints lead up onto a windy ridge... and end at a cliff edge. Two wolves are waiting in the rocks.',
  turn:['Say: "Look behind the prints. Is there a tail drag?" (no)','Say: "What did the journal say Garvey does when he\'s sad?"'],
  stop:'The ridge ends in empty air: a straight drop into the dark. These prints were made by something that jumped. Garvey can\'t.',
  back:'They walk back to the three signs. Every wolf beaten counts toward the Stone Door tally.'}},
// Snowy B: 2 maps
{id:'snowyB1',name:'Frozen Pond',kind:'wrong',from:'snowy',path:'snowyB',step:1,of:2,x:700,y:410,pics:[P('pond','The ice cracks!')],
 fights:[['pond','2 ice crabs climb out of the hole (only if they walk on the ice)']],
 dm:{say:'The prints AND a tail drag lead to a frozen pond... and straight across the ice.',
  turn:['Say: "Garvey slipped on ice last winter. Would he really walk across a frozen pond?"','Do: Meili\'s owl swoops low and spots thin ice in the middle.','Do: if they walk on it, the ice cracks and one kid is frozen in place. A Strong roll or Melody\'s boots pull them out.'],
  jobs:['STRONG: pull a frozen friend out.','QUICK: run across before it cracks.','SMART: notice the tail drag is a goblin dragging a sack.']}},
{id:'snowyB2',name:'The Goblin Trap',kind:'wrong',from:'snowyB1',path:'snowyB',step:2,of:2,stop:true,x:545,y:380,pics:[P('net','A goblin trap!')],
 fights:[['sign','3 snow goblins come to collect their catch']],
 dm:{say:'Past the pond, a broken sign leans in the snow. A goblin note is nailed to it: TRAP SET. WHOOSH! A net drops on the group.',
  turn:['Say: "The goblins made those fake prints to trick you!"','Anyone can cut out of the net; Mack\'s sword cuts it at once.'],
  stop:'Behind the goblin camp is a frozen waterfall, a straight wall of ice. Nothing gets over it.',
  back:'A white rabbit hops out of the goblin camp and leads them back to the three signs. Offer the rabbit\'s short rest. Every goblin counts toward the tally.'}},

// Hollow A
{id:'hollowA',name:'The Fallen Pine',kind:'wrong',from:'hollow',stop:true,x:890,y:195,pics:[P('w-gap','The fallen pine')],
 dm:{say:'A narrow path leads to a gap between two cliffs. A giant pine has fallen across it like a bridge.',
  turn:['Say: "The orange scales stop back at the hollow."','Say: "That trunk is creaking. Is it safe?"'],
  stop:'The fallen pine is rotten and iced over. It snaps the moment anyone steps on it, and the gap is far too wide to jump. There\'s no tree on the far side for a rope arrow.',
  back:'They walk back to Pine Hollow. No cost.'}},
// Hollow B: 2 maps
{id:'hollowB1',name:'The Lantern Path',kind:'wrong',from:'hollow',path:'hollowB',step:1,of:2,x:1100,y:330,pics:[P('w-lanterns','The lantern path')],
 dm:{say:'Little lanterns glow along a path between the trees, like someone wants you to follow.',
  turn:['Say: "London, your dagger is humming. It doesn\'t like this."','Say: "Who hangs lanterns way out here?"','Do: the sad roar comes from behind them, up the mountain.'],
  jobs:['STRONG: lift a lantern down (goblin-made).','QUICK: race to the next lantern.','SMART: notice the lanterns lead away from the mountain.']}},
{id:'hollowB2',name:'The Lantern Trap',kind:'wrong',from:'hollowB1',path:'hollowB',step:2,of:2,stop:true,x:1220,y:345,pics:[P('w-crevasse','The crevasse')],
 dm:{say:'The lanterns end at the edge of a huge crack in the ice. The goblins hung them to lead travelers here.',
  turn:['Say: "It\'s a goblin trick. Garvey isn\'t here."'],
  stop:'The crevasse: a crack in the ice too wide to jump and too deep to see the bottom. Teagan\'s hammer only makes it crack wider.',
  back:'A white rabbit hops along the edge and leads them back to Pine Hollow.'}},

// Door A
{id:'doorA',name:'The Cliff Ledge',kind:'wrong',from:'door',stop:true,x:990,y:110,pics:[P('w-ledge','The cliff ledge')],
 dm:{say:'A thin ledge runs along the mountainside, away from the Stone Door.',
  turn:['Say: "The sad roar is coming from INSIDE the mountain, right behind that door."','Say: "The goblins were guarding the door. Why would they guard it if Garvey wasn\'t inside?"'],
  stop:'The ledge gets thinner and thinner until it ends at a sheer cliff. Not even Teagan\'s hammer can break a mountain.',
  back:'They walk back to the Stone Door. No cost.'}},
// Door B: 2 maps
{id:'doorB1',name:'Down the Ravine',kind:'wrong',from:'door',path:'doorB',step:1,of:2,x:1250,y:255,pics:[P('swamp','The swamp')],
 dm:{say:'A ravine leads down off the mountain into a swamp. Cold mud squishes under your boots. Green mist floats over the water. You listen for Garvey... and hear nothing at all.',
  turn:['Say: "This is as far from the sad roar as you can get."','Say: "No three-toed prints. No orange scales."','Do: frogs go quiet. Something big is out there.'],
  jobs:['STRONG: pull a friend out of the sticky mud.','QUICK: hop across the lily pads.','SMART: listen hard: no roar at all out here.']}},
{id:'doorB2',name:'The Bog Witch\'s Pool',kind:'wrong',from:'doorB1',path:'doorB',step:2,of:2,stop:true,x:1380,y:330,pics:[P('witch','The Bog Witch!'),P('rabbit','Follow the rabbit!')],
 fights:[['w5','The Bog Witch, wolves and a brute (about 5 rounds, the hardest wrong-path fight)']],
 dm:{say:'In the middle of the swamp is a dark pool, and rising out of it is the Bog Witch!',
  turn:['Say: "She\'s guarding a swamp, not a dinosaur."'],
  stop:'Past the witch\'s pool the swamp turns into deep sucking mud with reeds too thick to see through. Every step sinks to the knees.',
  back:'The Witch splashes into the bog. A friendly white rabbit hops out of the reeds and leads them back to the Stone Door. Offer the rabbit\'s short rest. Everything they beat counts toward the tally.'}}
];

const game={
 clock:'Evening at the cabin, dusk on the trail, night from the Snowy Trail on, home just before sunrise.',
 buddies:[['London','Duncan'],['Lincoln','Calen'],['Meili','Melody'],['Mack','Teagan']],
 sections:[
  ['How to play (say it plainly)',['"This is your story. Tell me what you want to do, and I\'ll tell you what happens. If it could go wrong, you roll the die."',RULE_ROLL,'All-rounders (3 or more in every stat) can reroll one die each fight, and on puzzles too.','Fights: move up to your tiles, do one thing (your role\'s attack, or pick up a downed friend next to you, which takes the whole turn), and use your treasure. Kids\' attacks always hit. 10 seconds to pick, or the monsters go next.']],
  ['Roles',['Ranger (Quick): 2 shots a turn up to 6 tiles, each half a d6 rounded up. A 5 or 6 on the 2nd shot does 6.','Melee (Strong): hit next to you for d6 + 1. Monsters hit you for 1 less. Once a round, jump in front of your buddy and take their hit. A 5 or 6 splashes half onto everything next to the target.','Mage (Smart): bolt up to 4 tiles for a d6. Every 3rd turn a Fireball: 2d6 on one target; if its first die is 5 or 6, roll a new d6 and everything next to the target takes half.','Swarm: any normal hit kills 1 critter, a crit kills 2, a Fireball or Thunder Strike kills a d6. Every 5 critters left = 1 damage spread over the kids.']],
  ['Down, rests and crits',['At 0 HP a kid is down: a buddy next to them spends their whole turn to pick them up at 2 HP, and the kid skips their next turn. Down twice in a fight = out until it ends, then full HP. Garvey can\'t heal a downed kid.','Short rests only: 4 HP back, knocked-down kids stand, treasures recharge. Rest 1 at the campfire, rest 2 past the Stone Door, and the white rabbit\'s rest once after a wrong-path fight.','Monster crit on a hidden 6: normal hit + an effect until the end of the kid\'s next turn. Knocked down (wolf, beetle, bear; ogre and troll also push 2). Slowed (goblins, crabs; the Cave King\'s roar slows the 2 nearest). Stuck (zombies, brute). Weakened (Bog Witch). Shake it off: d6 on the matching stat; stat 5-6 needs 3+, 3-4 needs 4+, 1-2 needs 5+.']],
  ['Wrong paths',['Every right-path map from the cabin to the Stone Door has 2 wrong exits. One stops on its own map; the other runs 2 or 3 maps and stops on the last one.','Use the turn-back lines on each wrong map, lightest first. If they keep going, let them: the hard stop on the last map can\'t be passed.','Hard stop: '+STOP6,'No Garvey clue ever turns up on a wrong path. Every monster beaten counts toward the Stone Door tally.']],
  ['Garvey\'s needs (your secret)',['Blanket (cold): past the Stone Door. +1 on each heal.','Snack (hungry): the cabin kitchen. Each attack does 4.','Toy or a song (scared): upstairs at the cabin. +1 to a heal or an attack, your pick.']]
 ],
 stop6:STOP6
};

return{items,places,game,byId:Object.fromEntries(places.map(p=>[p.id,p]))};
})();
