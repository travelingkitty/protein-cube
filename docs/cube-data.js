/* The Protein Cube, culinary invitational. Each ingredient has two singleton printings. */
(() => {
  "use strict";

  // Ingredient | signature preparation | ingredient flavor | signature flavor.
  const sets = [
    {
      color: "W", type: "Poultry & Eggs",
      abilities: ["Vigilance. Save a portion.", "Flying until the lid comes off.", "Ward—bring a side.", "Make a 1/1 Gravy token.", "First strike at brunch.", "Untap your skillet."],
      menu: `
Chicken Breast|Lemon-Pepper Chicken Breast|The safe pick has a surprisingly high ceiling.|A squeeze of lemon is technically a combat trick.
Chicken Thigh|Crispy-Skin Chicken Thigh|The breast got the endorsement deal. The thigh got picked.|The crackle can be heard three seats to the left.
Chicken Wing|Buffalo Chicken Wings|The napkin count is a known downside.|The ranch is in the sideboard.
Chicken Drumstick|Honey-Glazed Drumstick|Comes with its own equipment handle.|A reckless keep with sticky hands.
Chicken Tenderloin|Buttermilk Chicken Tenders|No one at the children's table has ever passed one.|The fourth dipping sauce is a splash.
Chicken Liver|Chicken Liver Pâté|A little alarming to see in pack one.|The toast is merely a delivery vehicle.
Chicken Heart|Chicken Heart Yakitori|A whole lot of courage for one little bite.|Every skewer has a point.
Chicken Gizzard|Pepper-Fried Gizzards|Table talk calls it chewy. Scouting calls it resilient.|Even the crumbs have toughness.
Turkey Breast|Sage-Roast Turkey Breast|It's a first pick if Grandma is in your pod.|There is always room for one more slice.
Turkey Thigh|Cider-Braised Turkey Thigh|Thanksgiving's least disputed wheel.|A long, slow win in a covered pot.
Turkey Leg|Fairground Turkey Leg|A walking meal with a very real clock.|The entire renaissance fair is cheering.
Turkey Wing|Smothered Turkey Wing|Flying is a generous interpretation.|The gravy has grounded it indefinitely.
Turkey Neck|Creole Turkey Necks|Hours in the pot make a persuasive argument.|The gravy finished first in the pod.
Duck Breast|Cherry-Glazed Duck Breast|Someone at the table is counting the score marks.|A perfect fan of rosy slices. The judge approves.
Duck Leg|Duck Leg Confit|This strategy has been developing for several hours.|It arrived in its own reserve of treasure.
Duck Egg|Soy-Cured Duck Egg|The yolk takes up most of the text box.|One golden counter, cured to perfection.
Goose Breast|Juniper Goose Breast|Dressed in its holiday best.|The juniper was a late pick with excellent synergy.
Goose Leg|Goose Leg Confit|A very patient bird enters the battlefield.|Suddenly the potatoes are playing for second.
Quail|Spatchcocked Quail|Small enough to table two at once.|Looks much bigger with both wings spread.
Quail Egg|Marbled Quail Eggs|An entire clutch fits in one booster.|The tiny shells hide the fanciest swirls.
Pheasant|Cider-Roasted Pheasant|The plumage was all reminder text.|The orchard had exactly the right pairing.
Partridge|Pear-Glazed Partridge|Draft the bird. Hope the tree wheels.|The famous pairing finally came together.
Cornish Hen|Herbed Cornish Hen|A personal-sized build-around.|Everyone gets their own tiny feast.
Guinea Fowl|Guinea Fowl Suprême|Speckled armor, respectable stats.|The chef saved the pan drippings.
Ostrich Steak|Pepper-Crusted Ostrich|The card frame says bird. The center says steak.|First strike from the tallest seat.
Emu Steak|Rosemary Emu Steak|Flightless with a very convincing ground game.|The rosemary signed up as a combat trick.
Squab|Five-Spice Squab|A little bird with restaurant reservations.|Five spices, one exceedingly small bird.
Chicken Egg|Jammy Ramen Egg|Breakfast began with a single white source.|A soft center is its entire strategy.
Turkey Egg|Chive Turkey Omelet|Some rares never reach the grocery case.|The skillet has room for precisely one.
Goose Egg|Skillet Goose Egg|Enters the pan with a considerable splash.|The yolk has claimed the entire toast.`
    },
    {
      color: "U", type: "Seafood",
      abilities: ["Flash. Serve immediately.", "Scry the next course.", "Islandwalk to the raw bar.", "Return a side to hand.", "Ward—squeeze a lemon.", "Draw a card, discard a shell."],
      menu: `
Atlantic Salmon|Cedar-Plank Salmon|The whole table knows that pink is a blue signal.|The plank leaves play smelling magnificent.
Sockeye Salmon|Maple-Glazed Sockeye|Upstream is a perfectly sensible draft direction.|The glaze has moved it up the pick order.
Yellowfin Tuna|Sesame-Crusted Yellowfin|Give it a moment on each side. Exactly a moment.|The crust drew a neat little border.
Bluefin Tuna|Bluefin Sashimi|The knife work costs more than the mana.|An entire tasting menu in one red slice.
Albacore|Peppered Albacore|A white-fleshed fish committed to the blue deck.|Just enough heat to make a point.
Cod|Beer-Battered Cod|Flakes under pressure, in the best possible way.|The crunch resolves before the vinegar.
Halibut|Brown-Butter Halibut|Heavyweight fish, remarkably delicate finish.|The butter browned while you were reading.
Haddock|Smoked Haddock|A solid foundation for a chowder deck.|The smoke made the pick obvious.
Pollock|Panko Pollock|Quietly carries the entire fish-stick archetype.|A childhood staple gets a crisp new frame.
Tilapia|Crispy Whole Tilapia|Wheels until the dipping sauce shows up.|The fins make excellent corner pieces.
Rainbow Trout|Almond-Crusted Trout|One iridescent stripe is enough to signal blue.|The almond player is claiming a splash.
Arctic Char|Dill-Roasted Arctic Char|Chilly waters built a very warm-colored fillet.|The dill arrived just before the pass.
Mackerel|Miso Mackerel|A striped flash in a very deep pack.|The marinade came with a long-term plan.
Sardines|Grilled Sardines|A school of one-drops, packed tight.|The grill promoted the whole school.
Anchovies|Marinated Anchovies|One is enough to change everybody's dinner.|The vinegar called for reinforcements.
Herring|Pickled Herring|A little silver fish with a northern accent.|The jar has excellent late-game inevitability.
Swordfish|Chargrilled Swordfish|Declined equipment. Already brought a sword.|The grill marks are a convincing battle record.
Mahi Mahi|Blackened Mahi Mahi|So good they printed the name twice.|The spice crust earns its second mention.
Sea Bass|Salt-Baked Sea Bass|A quiet bomb from the deep table.|Crack the shell to reveal your rare.
Red Snapper|Lime-Roasted Snapper|Color identity is a matter of much debate.|The lime settles the debate at dinner.
Shrimp|Garlic Butter Shrimp|The little curve fits any curve.|A whole swarm answered the garlic trigger.
Lobster|Lobster Thermidor|Opens like a mythic. Requires equipment.|The shell is doing double duty as the baking dish.
Snow Crab|Steamed Snow Crab|Six hands are reaching for the crackers.|The butter dish has become contested territory.
Scallops|Brown-Butter Scallops|One clean sear makes the pick.|Golden on both sides, gone in one turn.
Oysters|Oysters Rockefeller|A pearl is possible. A first pick is certain.|The breadcrumb lid conceals an expensive secret.
Mussels|Mussels Marinière|Opens up when the table gets warm.|White wine makes every shell a tiny bowl.
Clams|Garlic Littleneck Clams|The best draws come out of a steaming pot.|The bread player knows exactly what to do.
Octopus|Charred Octopus|Eight arms and still only one pick.|The suckers held onto every bit of char.
Squid|Crispy Calamari|A school of edible equipment rings.|The last tentacle disappears while you count.
Crawfish|Cajun Crawfish Boil|The best value comes by the bucket.|Someone has covered the entire table in newspaper.`
    },
    {
      color: "B", type: "Game & Offal",
      abilities: ["Menace. Dare the table.", "Return a leftover to hand.", "Deathtouch at the buffet.", "Sacrifice a garnish: draw a card.", "Drain one gravy counter.", "Escape from the stockpot."],
      menu: `
Venison Loin|Juniper Venison Loin|A woodland rare with an exceptionally lean line.|A juniper berry signals the forest splash.
Elk Steak|Cast-Iron Elk Steak|A serious entry from the big-game bracket.|The pan needs both hands.
Moose Steak|Smoked Moose Steak|The portion size is more guideline than rule.|The smokehouse dedicated a whole shelf.
Bison Heart|Bison Heart Skewers|The heart of the deck, literally.|Four chambers made a full playset.
Wild Boar|Wild Boar Ragù|Never block a hungry boar with a salad.|By turn eight, the whole pot is tender.
Rabbit|Mustard-Braised Rabbit|The rabbit player likes a fast start.|The Dijon deck finally found its finisher.
Hare|Red-Wine Jugged Hare|Always racing the clock on the oven.|The jug has been holding priority all afternoon.
Beef Liver|Liver and Onions|A deeply polarizing build-around.|It found its partner in the next pack.
Beef Heart|Beef Heart Anticuchos|One big muscle with remarkable ambition.|The charcoal makes a strong opening argument.
Beef Tongue|Lengua Tacos|Table talk is built right into the cut.|Two tortillas are the correct number of sleeves.
Beef Kidney|Steak and Kidney Pie|A very traditional graveyard strategy.|The pastry has sealed the deal.
Beef Tripe|Honeycomb Tripe Stew|Its texture has spawned several house rules.|A slow simmer is the secret handshake.
Beef Oxtail|Red-Wine Oxtail|The tail end of the animal is front of the pack.|Someone brought bread for the sticky sauce.
Beef Sweetbreads|Crisp Sweetbreads|Neither word gives away the pick.|The crust knows exactly what it is doing.
Beef Cheeks|Barbacoa Beef Cheeks|All that chewing led to this.|A spoon is the only equipment required.
Pork Liver|Country Pork Terrine|Its best work happens behind a crust.|The picnic basket has a surprise rare.
Pork Heart|Herb-Stuffed Pork Heart|It takes heart to force an archetype.|A fistful of herbs filled the open slot.
Pork Kidney|Mustard Pork Kidneys|For the drafter with a very specific plan.|The mustard means business.
Pork Trotters|Soy-Braised Trotters|Four feet, infinite patience.|A glossy sauce rewards the slowest seat.
Pork Jowl|Charred Pork Jowl|The cheekiest pick in the whole cube.|Crisp edges are a compelling tiebreaker.
Lamb Liver|Sage Lamb Liver|A butcher's counter regular with a loyal following.|The sage makes this a seasoned veteran.
Lamb Heart|Rosemary Lamb Heart|Humble stats, tremendous heart.|The herb garden was in on the plan.
Lamb Kidney|Devilled Lamb Kidneys|Breakfast has taken a decidedly dark turn.|Even the toast is feeling bold.
Goat Meat|Curried Goat|The goat player has been waiting for this pack.|The best bite is still on the bone.
Goat Heart|Grilled Goat Heart|A rare pickup for the adventurous seat.|The grill rewards a decisive pick.
Goat Liver|Spiced Goat Liver|The table passed. The butcher smiled.|Toasted spices just changed the pick order.
Alligator|Cajun Alligator Bites|Swampwalk seems like a fair assumption.|The fryer has tamed the whole swamp.
Frog Legs|Garlic Frog Legs|A surprisingly springy splash card.|The parsley is the only green requirement.
Beef Tendon|Slow-Braised Beef Tendon|Absolutely requires a long game.|Six turns in, the texture is perfect.
Pig Ears|Crispy Pig Ears|They heard you were drafting snacks.|The crunch can hear itself.`
    },
    {
      color: "R", type: "Butcher's Cuts",
      abilities: ["Haste. Hit the grill.", "First strike on the sear.", "Trample the side dishes.", "Deal 2 heat to the skillet.", "Create a Smoke token.", "Double strike at dinner."],
      menu: `
Ribeye|Butter-Basted Ribeye|In response, I order the ribeye.|The butter is technically a second pick.
New York Strip|Peppercorn Strip Steak|A classic first pick on either coast.|The pepper mill has declared attackers.
Filet Mignon|Bacon-Wrapped Filet|Small footprint, mythic expectations.|Two proteins entered the same sleeve.
T-Bone|Flame-Grilled T-Bone|Two steaks sharing a single text box.|Tap the bone for either half.
Porterhouse|Dry-Aged Porterhouse|Big enough to be its own draft pod.|Patience improved an already enormous threat.
Flank Steak|Chimichurri Flank Steak|Slice against the grain for the best draw.|The herbs make an excellent green splash.
Skirt Steak|Carne Asada Skirt Steak|It goes wide. Slice accordingly.|The tortillas are already queuing up.
Hanger Steak|Shallot Hanger Steak|The butcher intended to keep this one.|The pan sauce convinced the butcher otherwise.
Flat Iron|Cast-Iron Flat Iron|The cut and the pan have an understanding.|Double iron. Very little irony.
Tri-Tip|Santa Maria Tri-Tip|Three corners, one correct first pick.|The red oak brought the local meta.
Sirloin|Garlic Sirloin|A familiar face in a fiercely contested lane.|Garlic never stays open for long.
Brisket|Pepper-Bark Brisket|Untaps in approximately twelve hours.|The smoke ring is its collector's stamp.
Short Ribs|Gochujang Short Ribs|Short on ribs. Long on value.|The glaze has haste and it shows.
Chuck Roast|Pot-Roasted Chuck|Builds its board state over a whole afternoon.|The carrots came along for the ride.
Beef Shank|Braised Beef Shank|There's a little treasure in the middle.|The marrow gets a separate pick order.
Picanha|Fire-Roasted Picanha|A fat cap with a very vocal fan base.|The skewer presented the rare first.
Denver Steak|Coffee-Rubbed Denver Steak|An underdrafted name with marbling to spare.|Even the rub was up before breakfast.
Bison Ribeye|Sage Bison Ribeye|A heavyweight enters the grill lane.|The sage stayed close to the prairie.
Pork Chop|Apple-Cider Pork Chop|A bone-in answer to the whole pack.|The orchard has joined combat.
Pork Tenderloin|Mustard Pork Tenderloin|A fast pick with a short clock.|Mustard committed to the entire length.
Pork Belly|Five-Spice Pork Belly|Layers upon layers of bad decisions.|The crackling wins on tiebreakers.
Pork Shoulder|Hickory Pulled Pork|It plans to go very, very long.|Two forks declared a double block.
Pork Ribs|Sticky Barbecue Ribs|A full rack counts as one pick.|The playmat may never recover.
Pork Loin|Fennel-Crusted Pork Loin|A whole roast is a table commitment.|The fennel knew a good lane when it saw one.
Lamb Chop|Rosemary Lamb Chops|A little handle for a very big swing.|The herb crust is fully attached.
Lamb Shank|Red-Wine Lamb Shank|Starts tough and finishes on a spoon.|The bone conceded before dessert.
Rack of Lamb|Herb-Crusted Rack of Lamb|It brought its own crown.|The entire table noticed its entrance.
Lamb Shoulder|Slow-Roast Lamb Shoulder|The patient drafter eats last and best.|It fell apart exactly on schedule.
Veal Cutlet|Veal Milanese|Plays surprisingly wide for a single card.|The crispy edge is the part everyone drafts.
Veal Chop|Sage-Butter Veal Chop|A fine-dining first pick with a bone handle.|Brown butter won the bidding war.`
    },
    {
      color: "G", type: "Plant Proteins",
      abilities: ["Reach across the table.", "Ramp into the main course.", "Create a 1/1 Sprout token.", "Add one green garnish.", "Trample with extra crunch.", "Grow a seasoning counter."],
      menu: `
Firm Tofu|Crispy Salt-Pepper Tofu|A blank canvas with excellent fixing.|The corners have become a contested resource.
Silken Tofu|Chilled Ginger Silken Tofu|Handle this rare with a spoon.|The whole block quivers at sorcery speed.
Tempeh|Maple-Glazed Tempeh|The beans have formed a coalition.|A sweet glaze has unified the faction.
Edamame|Chili-Garlic Edamame|A tiny green ramp package.|The empty pods track the turn count.
Seitan|Seitan Shawarma|The wheat player has a surprisingly meaty curve.|The spit keeps turning even during cleanup.
Chickpeas|Crispy Harissa Chickpeas|There's a falafel deck in here somewhere.|The bottom of the bowl is all spice.
Black Beans|Cuban Black Beans|Untaps all adjacent rice.|The simmer was worth the wait.
Pinto Beans|Refried Pinto Beans|A speckled two-drop with excellent staying power.|The second fry was a calculated risk.
Kidney Beans|Rajma Masala|A bright red bean with a green frame.|Rice has been waiting for this pairing.
Cannellini Beans|Tuscan Cannellini Beans|A silky little white bean with a flexible cost.|Rosemary knows exactly what seat it wants.
Lima Beans|Butter-Braised Lima Beans|The most debated pick at the childhood table.|Butter has reopened negotiations.
Mung Beans|Coconut Mung Dal|A tiny green seed with a big board presence.|The coconut knows how to support a slow plan.
Adzuki Beans|Sweet Adzuki Paste|A dessert pivot is always available.|The sweet course has its very own build-around.
Fava Beans|Minted Fava Beans|Shell once. Then shell again.|The mint showed up right on curve.
Navy Beans|Molasses Baked Beans|Named for the fleet. Still drafted in green.|The pot has been holding priority since noon.
Black-Eyed Peas|Hoppin' John|A lucky pick to start the year.|Rice and peas resolved together.
Split Peas|Smoky Split Pea Soup|Each half is still a whole strategy.|The spoon is standing up on its own.
Red Lentils|Red Lentil Dal|Fast mana for the weeknight kitchen.|Dinner resolved in one pot.
Green Lentils|French Lentil Salad|Holds its shape under pressure.|The vinaigrette got picked up on the wheel.
Beluga Lentils|Balsamic Beluga Lentils|Dresses like caviar on a bean budget.|The glaze polished every little bead.
Lupini Beans|Citrus Lupini Beans|Patience is literally baked into the pick.|The bar snack has entered the draft.
Peanuts|Boiled Peanuts|The legume pretending to draft with the nuts.|A roadside pot with an impressive record.
Almonds|Smoked Almonds|A reliable opening hand of crunch.|The whole tin smells like a campfire.
Pistachios|Sumac Pistachios|Every nut comes in its own booster.|The shell pile tracks your storm count.
Cashews|Curry-Roasted Cashews|Curved for easy snacking.|The last handful has the most seasoning.
Walnuts|Candied Walnuts|Looks like it has been thinking ahead.|Caramel is a dangerous splash.
Hemp Seeds|Hemp Seed Pesto|Tiny seeds with enormous sprinkle range.|The basil player saw this coming.
Pumpkin Seeds|Chile-Lime Pepitas|The pumpkin's best late pick.|An entire handful resolves at once.
Sunflower Seeds|Tamari Sunflower Seeds|A full stadium cannot be wrong.|The tamari clings to the smallest details.
Quinoa|Herbed Quinoa Pilaf|The tiny spiral is the set symbol now.|A forkful is its own little garden.`
    },
    {
      color: "C", type: "Dairy & Crafted",
      abilities: ["Equip a cracker for 1.", "Affinity for snacks.", "Tap: create a Snack token.", "Flash from the pantry.", "Crew the cheese board.", "Ward—bring a spoon."],
      menu: `
Greek Yogurt|Honeyed Greek Yogurt|Thick enough to hold the spoon upright.|The honey found the only available swirl.
Skyr|Blueberry Skyr|A very solid pick from the cold section.|One spoon turns the whole bowl purple.
Cottage Cheese|Peppered Cottage Cheese|The curds have formed a small but loyal faction.|A turn of pepper silenced the skeptics.
Ricotta|Whipped Ricotta|A soft pick with a surprisingly high ceiling.|The toast is barely supporting the stack.
Mozzarella|Basil Bocconcini|Elastic enough to stretch the food budget.|Every little sphere got its own basil leaf.
Parmesan|Parmesan Frico|The rind is a free spell for future soup.|One ingredient. One entire crispy disc.
Cheddar|Clothbound Cheddar|Sharpness counts as an ability here.|The cloth sleeve is legal in this format.
Gouda|Smoked Gouda|A wax seal worthy of a mythic.|The smoke reaches the table a turn early.
Feta|Baked Feta|Crumbles under pressure, by design.|An entire tray of vegetables joined the deck.
Halloumi|Chargrilled Halloumi|Refuses to melt under the heat of competition.|The grill marks are practically a signature.
Swiss Cheese|Raclette-Style Swiss|The holes are strictly cosmetic.|The potatoes have requested priority.
Paneer|Paneer Tikka|Has yet to meet a sauce it cannot support.|The tandoor gives every cube an edge.
Quark|Herbed Quark|A tiny name for a generously spooned rare.|The chives have established a foothold.
Kefir|Strawberry Kefir|A very cultured pick from the fridge.|The breakfast table took a pink splash.
Milk|Malted Milk|A classic colorless source.|The malt made a convincing case for seconds.
Whey Isolate|Vanilla Whey Shake|Tap one shaker bottle.|The wire ball has finally stopped rattling.
Casein Powder|Chocolate Casein Pudding|The slowest draw engine in the cupboard.|Dessert has picked up a training plan.
Soy Protein|Soy Protein Nuggets|One plant, several possible endgames.|The breading did some serious deckbuilding.
Pea Protein|Cocoa Pea Shake|The peas are playing the long powder game.|No one guessed the secret green splash.
Hemp Protein|Hemp Protein Smoothie|A very earthy colorless source.|The blender performed the final shuffle.
Protein Bar|Chocolate Peanut Protein Bar|The foil wrapper counts as a card sleeve.|Dessert counters have reached critical mass.
Beef Jerky|Peppercorn Beef Jerky|Excellent shelf life. Questionable table life.|The last strip has all the pepper.
Turkey Jerky|Teriyaki Turkey Jerky|A road-trip staple in the artifact slot.|The glaze keeps this one from wheeling.
Biltong|Coriander Biltong|Dry-aged patience in pocket-sized slices.|The coriander is pulling more than its weight.
Luncheon Meat|Crispy Musubi|The can opens with an unmistakable trigger.|Rice and seaweed assembled around the rare.
Sardine Tin|Lemon Sardine Tin|The fish came pre-sleeved.|Pull the tab to start the draft.
Cricket Flour|Cricket Flour Crackers|The pantry has an unexpected creature count.|The crunch has a surprisingly loud fan base.
Mycoprotein|Mycoprotein Cutlets|The fungus player has entered the pod.|The crisp coating turned a few heads.
Textured Vegetable Protein|TVP Taco Crumbles|A splash of broth changes the whole board.|The tortilla is still asking what happened.
Nutritional Yeast|Nooch-Dusted Popcorn|The last sprinkle wins the taste test.|The kernels are wearing little gold coats.`
    }
  ];

  window.CUBE_CARDS = sets.flatMap((set, setIndex) => {
    return set.menu.trim().split("\n").flatMap((entry, ingredientIndex) => {
      const [ingredient, signature, baseFlavor, signatureFlavor] = entry.trim().split("|");
      const artStem = "art/" + set.color.toLowerCase() + "-" + String(ingredientIndex + 1).padStart(2, "0");
      return [ingredient, signature].map((name, printing) => {
        const id = setIndex * 60 + ingredientIndex * 2 + printing;
        const rank = (ingredientIndex * 7 + printing * 13 + setIndex * 3) % 30;
        const rarity = rank < 2 ? "Mythic" : rank < 8 ? "Rare" : rank < 17 ? "Uncommon" : "Common";
        const cost = 1 + ((ingredientIndex + setIndex + printing) % 5);
        const power = 1 + ((ingredientIndex * 3 + setIndex + printing) % 6);
        const toughness = 1 + ((ingredientIndex + setIndex * 2 + printing * 3) % 6);
        return {
          id, name, color: set.color, type: set.type, rarity,
          ability: set.abilities[(ingredientIndex + printing * 3) % set.abilities.length],
          flavor: printing ? signatureFlavor : baseFlavor,
          cost, power: power + "/" + toughness,
          art: artStem + (printing ? "-prepared" : "") + ".webp"
        };
      });
    });
  });
})();
