import { C } from './theme';

export const INITIAL_BOOKS = [
  {
    id: 1, name: "Family Classics", emoji: "🏡",
    color: C.bookOrange,
    members: ["Sarah", "Mom", "Jake"],
    recipes: [
      { id: 1, title: "Grandma's Shakshuka", time: "25 min", servings: 4, tags: ["breakfast","easy"], author: "Mom",
        ingredients: ["6 eggs","2 cans crushed tomatoes","1 red pepper","1 onion","3 garlic cloves","2 tsp cumin","1 tsp paprika","chili flakes","feta cheese","fresh parsley","olive oil","salt & pepper"],
        steps: [
          "Heat olive oil in a large skillet over medium heat. Saute the diced onion and pepper for 5 minutes until soft.",
          "Add garlic and spices, cook for 1 minute until fragrant.",
          "Pour in the tomatoes, season, and simmer for 10 minutes until thickened.",
          "Make 6 wells in the sauce and crack an egg into each. Cover and cook 5–8 min until whites are set.",
          "Crumble feta on top, scatter parsley, and serve with crusty bread.",
        ] },
      { id: 2, title: "Slow-Roast Lamb Shoulder", time: "4 hrs", servings: 6, tags: ["dinner","weekend"], author: "Sarah",
        ingredients: ["2kg lamb shoulder","8 garlic cloves","2 sprigs rosemary","1 lemon","olive oil","white wine 200ml","salt & pepper"],
        steps: [
          "Score the lamb and stud with slivers of garlic and rosemary.",
          "Rub all over with olive oil, lemon zest, salt and pepper.",
          "Place in a roasting tin, pour wine around it, cover tightly with foil.",
          "Roast at 160°C for 3.5 hours, then uncover for 30 min to colour.",
          "Rest 20 minutes before pulling apart with forks.",
        ] },
    ]
  },
  {
    id: 2, name: "Weeknight Dinners", emoji: "🌿",
    color: C.bookGreen,
    members: ["You", "Tom"],
    recipes: [
      { id: 3, title: "Lemon Butter Pasta", time: "20 min", servings: 2, tags: ["pasta","quick"], author: "You",
        ingredients: ["200g spaghetti","60g butter","1 lemon (zest + juice)","50g parmesan","2 garlic cloves","black pepper","parsley"],
        steps: [
          "Cook pasta in salted water until al dente, reserve 1 cup pasta water.",
          "Melt butter in a large pan, add garlic and cook 1 min.",
          "Add lemon zest and juice, a splash of pasta water.",
          "Toss in drained pasta, add parmesan and toss vigorously.",
          "Season generously with black pepper and serve.",
        ] },
    ]
  },
  {
    id: 3, name: "Baking Club", emoji: "🍞",
    color: C.bookYellow,
    members: ["You", "Lisa", "Noa", "Dana"],
    recipes: []
  },
];
