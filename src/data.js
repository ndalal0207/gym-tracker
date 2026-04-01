export const MEAL_PLAN = [
  {
    id: "breakfast",
    time: "8:30 AM",
    label: "Breakfast",
    items: "50g Oats + 0.5L Full-Fat Milk + 1 Scoop Whey + 2 tbsp Peanut Butter (shake)",
    calories: 800,
    protein: 53,
  },
  {
    id: "lunch",
    time: "1:00 PM",
    label: "Lunch",
    items: "4 Rotis + 1 Large Bowl Dal/Sabji + 1 tbsp Ghee + Multivitamin + Fish Oil",
    calories: 550,
    protein: 15,
  },
  {
    id: "snack",
    time: "4:30 PM",
    label: "Office Snack",
    items: "~50g Roasted Chana & Peanuts",
    calories: 250,
    protein: 10,
  },
  {
    id: "preworkout",
    time: "7:00 PM",
    label: "Pre-Workout Meal",
    items: "3–4 Rotis + 250g Dahi + 1 tbsp Ghee",
    calories: 550,
    protein: 18,
  },
  {
    id: "postworkout",
    time: "9:30 PM",
    label: "Post-Workout",
    items: "1 Scoop Whey in Water",
    calories: 120,
    protein: 25,
  },
  {
    id: "dinner",
    time: "10:00 PM",
    label: "Dinner",
    items: "5 Whole Eggs (scrambled) + 1 Medium Bowl White Rice",
    calories: 610,
    protein: 35,
  },
];

export const TOTAL_CALORIES = MEAL_PLAN.reduce((s, m) => s + m.calories, 0);
export const TOTAL_PROTEIN = MEAL_PLAN.reduce((s, m) => s + m.protein, 0);
