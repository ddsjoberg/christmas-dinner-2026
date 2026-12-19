// Menu (Overview tab) and cooking schedule (Schedule tab).
// `recipe` links to a recipe id in recipes.js. Items without one show as "recipe not added yet".

const MENU = {
  when: "Sunday, 4:00 PM",
  dishes: [
    { course: "Appetizer", title: "Charcuterie plate", noRecipe: true, plan: "Set out Sunday 3:30 PM" },
    { course: "Main", recipe: "brisket", plan: "Make Saturday · reheat Sunday 3:00 PM" },
    { course: "Main", recipe: "turkey", plan: "Oven bag Sunday 1:00 PM · out by 3:00 PM, gravy while it rests" },
    { course: "Side", recipe: "red-cabbage", plan: "Make Saturday · reheat on the stovetop Sunday 3:20 PM" },
    { course: "Side", recipe: "kale-salad", plan: "Pickle persimmons Saturday · dress kale Sunday 11:00 AM · toss at 3:45 PM" },
    { course: "Side", recipe: "mashed-potatoes", plan: "Make Sunday 1:00 PM · keep warm in the Instant Pot" },
    { course: "Dessert", recipe: "sweet-potato-pie", plan: "Make Saturday · serve chilled or at room temperature" },
    { course: "Dessert", recipe: "japanese-cheesecake", plan: "Make Saturday in the rice cooker · serve chilled" },
  ],
};

// tag: which dish the step belongs to (matches a recipe id, or "turkey" / "all").
// oven: shown as a badge, for steps that put something in the oven or change its temperature.
// key: true highlights the step on the Overview tab.
const SCHEDULE = [
  {
    id: "sat",
    day: "Saturday",
    subtitle: "Make ahead: pies, brisket, red cabbage, cheesecake and pickles",
    note: "Times assume a 9:00 AM start. Shift the whole day if you like; the order is what matters. Turkey frozen? It needs about 3 days to thaw in the fridge, so move it there by Thursday morning.",
    oven: [
      ["9:40 AM", "Heat to 350°F"],
      ["10:05 – 11:05 AM", "350°F · pies"],
      ["11:05 AM – 12:35 PM", "350°F · brisket, first bake"],
      ["12:50 – about 3:00 PM", "325°F · brisket, second bake"],
    ],
    items: [
      { time: "9:00 AM", tag: "sweet-potato-pie", text: "Put the sweet potatoes on to boil, 40 to 50 minutes." },
      { time: "9:15 AM", tag: "kale-salad", text: "While the potatoes boil: peel and slice the persimmons, boil the pickling brine and pour it over. Cool, then cover and refrigerate." },
      { time: "9:40 AM", tag: "sweet-potato-pie", oven: "350°F", text: "Heat the oven to 350°F." },
      { time: "9:50 AM", tag: "sweet-potato-pie", text: "Drain and peel the potatoes, make the filling and fill both crusts." },
      { time: "10:05 AM", tag: "sweet-potato-pie", oven: "350°F", key: true, text: "Pies into the oven on a rimmed baking sheet, 55 to 65 minutes." },
      { time: "10:05 AM", tag: "brisket", text: "While the pies bake: slice 16 onions, season and flour the brisket, sear both pieces, cook the onions and assemble both pans. About 45 minutes of stovetop work." },
      { time: "11:05 AM", tag: "sweet-potato-pie", text: "Pies out once a knife in the center comes out clean. Cool completely on a rack, at least 2 hours." },
      { time: "11:05 AM", tag: "brisket", oven: "350°F", key: true, text: "Brisket into the oven on two racks, covered tightly, for 1½ hours. Swap the pans at about 11:50." },
      { time: "12:35 PM", tag: "brisket", oven: "→ 325°F", text: "Brisket out. Slice across the grain, shingle the slices back into the pans and cover. Turn the oven down to 325°F." },
      { time: "12:50 PM", tag: "brisket", oven: "325°F", text: "Brisket back in for 1¾ to 2½ hours, swapping the pans halfway. Start checking for fork-tender at 2:35 PM." },
      { time: "1:00 PM", tag: "red-cabbage", text: "Red cabbage on the stovetop while the brisket bakes: cook the onions and speck, wilt in the cabbage, then simmer covered 30 to 40 minutes." },
      { time: "1:30 PM", tag: "sweet-potato-pie", text: "Pies are cool: cover and refrigerate." },
      { time: "1:30 PM", tag: "japanese-cheesecake", text: "Set the cream cheese, eggs and cream out on the counter to warm up for 30 minutes." },
      { time: "2:00 PM", tag: "red-cabbage", text: "Cabbage is soft: season it, let it cool, then refrigerate in airtight containers." },
      { time: "2:00 PM", tag: "japanese-cheesecake", text: "Grease the rice cooker pot, make the batter and meringue, fold together and pour into the pot. About 30 minutes." },
      { time: "2:30 PM", tag: "japanese-cheesecake", key: true, text: "Cheesecake into the rice cooker on Cake (or Brown Rice), about 80 to 90 minutes. Start checking at 3:50 PM." },
      { time: "≈ 3:00 PM", tag: "brisket", oven: "off", text: "Brisket is fork-tender. Take it out and let it cool on the counter for about 1 hour." },
      { time: "≈ 4:00 PM", tag: "brisket", key: true, text: "Cover the brisket pans and refrigerate overnight." },
      { time: "≈ 4:00 PM", tag: "japanese-cheesecake", text: "Cheesecake done (skewer comes out clean): lid open, leave it in the pot 15 minutes." },
      { time: "≈ 4:15 PM", tag: "japanese-cheesecake", text: "Flip the cheesecake onto a plate and cool on the counter about 1 hour." },
      { time: "≈ 5:15 PM", tag: "japanese-cheesecake", text: "Wrap the cheesecake and refrigerate overnight. Done for the day." },
    ],
  },
  {
    id: "sun",
    day: "Sunday",
    subtitle: "Dinner at 4:00 PM",
    note: "The turkey roasts in its oven bag from 1:00 to about 3:00 PM, then rests while the brisket reheats. If the turkey is done early, keep it tented; it stays hot for up to an hour.",
    oven: [
      ["12:30 PM", "Heat to 350°F, rack in the lowest position"],
      ["1:00 – ≈ 3:00 PM", "350°F · turkey in oven bag, 1½ to 2 hr"],
      ["3:00 – 3:45 PM", "300°F · brisket, reheat"],
    ],
    items: [
      { time: "11:00 AM", tag: "kale-salad", key: true, text: "Make the dressing, massage it into the kale with the cranberries, cover and refrigerate. Toast the pumpkin seeds and slice the onions." },
      { time: "12:15 PM", tag: "turkey", text: "Remove the neck and giblets and pat the turkey dry. Mix the rub, shake 1 Tbsp flour in the oven bag and set it in a roasting pan with the sliced celery and onion." },
      { time: "12:30 PM", tag: "turkey", oven: "350°F", text: "Move a rack to the lowest position and heat the oven to 350°F. Oil and season the turkey, tie the legs and tuck the wings." },
      { time: "1:00 PM", tag: "turkey", oven: "350°F", key: true, text: "Turkey into the bag, tie it, cut six ½-inch slits, and into the oven for 1½ to 2 hours. No basting." },
      { time: "1:00 PM", tag: "mashed-potatoes", text: "Peel and cut the potatoes (skip if you did it Saturday). Take the sour cream out of the fridge." },
      { time: "1:30 PM", tag: "mashed-potatoes", text: "Potatoes into cold salted water and bring to a boil, then cook 15 to 20 minutes until tender. Warm the milk and butter meanwhile." },
      { time: "2:00 PM", tag: "brisket", text: "Take the brisket out of the fridge and lift off the hardened fat while it's still cold." },
      { time: "2:15 PM", tag: "mashed-potatoes", key: true, text: "Drain, mash, stir in the milk, butter and sour cream and season. Into the Instant Pot on Keep Warm, lid on." },
      { time: "2:30 PM", tag: "turkey", text: "Start checking the turkey through a slit: 165°F in the thickest part of the thigh and the breast, not touching bone." },
      { time: "2:45 PM", tag: "mashed-potatoes", text: "Stir the potatoes; add a splash of milk if stiff. Repeat about every 30 minutes." },
      { time: "≈ 3:00 PM", tag: "turkey", oven: "→ 300°F", key: true, text: "Turkey out; let it rest in the closed bag for 15 minutes. Turn the oven down to 300°F and open the door for a minute to let the heat out." },
      { time: "3:00 PM", tag: "brisket", oven: "300°F", key: true, text: "Brisket into the oven, covered, on two racks, about 45 minutes until hot all the way through. Add a splash of water if the sauce is thick." },
      { time: "3:00 PM", tag: "sweet-potato-pie", text: "Take the pies out of the fridge if you'd like them at room temperature for dessert." },
      { time: "3:15 PM", tag: "turkey", text: "Cut the bag open, move the turkey to a board and tent with foil. Pour the juices into a measuring cup, skim the fat, and make the gravy (about 15 minutes)." },
      { time: "3:20 PM", tag: "red-cabbage", text: "Red cabbage back in the pot, covered, over low heat, stirring now and then, 20 to 30 minutes. Add a splash of water if it looks dry." },
      { time: "3:30 PM", tag: "charcuterie", text: "Set out the charcuterie plate." },
      { time: "3:45 PM", tag: "kale-salad", text: "Drain the pickled persimmons and toss them into the kale with the onions and pumpkin seeds." },
      { time: "3:45 PM", tag: "brisket", text: "Check the brisket is hot in the middle; give it longer if not. Carve the turkey." },
      { time: "4:00 PM", tag: "all", key: true, text: "Dinner! Sprinkle the brisket with parsley, pull the cinnamon sticks out of the cabbage, top the potatoes with butter and parsley, and serve." },
      { time: "4:30 PM", tag: "japanese-cheesecake", text: "Take the cheesecake out of the fridge so it's ready 30 minutes later." },
      { time: "After the main course", tag: "sweet-potato-pie", text: "Slice the pies: 8 per pie, or 10 for more leftovers." },
      { time: "After the main course", tag: "japanese-cheesecake", text: "Dust the cheesecake with powdered sugar or top with berries and cream, and cut into 8 slices." },
      { time: "Within 2 hours", tag: "all", text: "Refrigerate the leftovers." },
    ],
    backup: "Oven running late? The brisket can be reheated covered on the stovetop over low heat, stirring the sauce gently now and then.",
  },
];
