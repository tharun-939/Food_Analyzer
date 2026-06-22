/* --- SMART FOODIE METABOLIC DATA & PRESETS CONFIG --- */

export const METABOLIC_GOALS = {
  balanced: {
    key: 'balanced',
    name: 'Balanced Nutrition',
    tagline: 'Standard metabolic maintenance',
    calories: 2000,
    protein: 120,
    carbs: 220,
    fats: 65,
    fiber: 25
  },
  muscle: {
    key: 'muscle',
    name: 'Hypertrophy / Muscle Gain',
    tagline: 'High protein for athletic tissue synthesis',
    calories: 2800,
    protein: 180,
    carbs: 300,
    fats: 80,
    fiber: 30
  },
  keto: {
    key: 'keto',
    name: 'Strict Ketogenic',
    tagline: 'Ultra-low carb fat adaptation profile',
    calories: 1800,
    protein: 110,
    carbs: 25,
    fats: 140,
    fiber: 20
  },
  diet: {
    key: 'diet',
    name: 'Calorie Deficit / Fat Loss',
    tagline: 'High fiber low density energy profile',
    calories: 1500,
    protein: 115,
    carbs: 130,
    fats: 45,
    fiber: 35
  }
};

export const FOOD_PRESETS = {
  salmon: {
    key: 'salmon',
    name: 'Grilled Salmon Quinoa Bowl',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
    calories: 620,
    protein: 42,
    carbs: 48,
    fats: 26,
    fiber: 9,
    score: 92,
    badgeClass: 'badge-healthy',
    statusText: 'Highly Healthy',
    statement: 'Exceptional Dietary Balance!',
    details: 'Outstanding density of Omega-3 heart-healthy fatty acids, clean muscle-building proteins, and complex fiber-rich wild grains. Highly recommended for daily longevity.'
  },
  burger: {
    key: 'burger',
    name: 'Double Cheeseburger & Fries',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
    calories: 1140,
    protein: 35,
    carbs: 112,
    fats: 58,
    fiber: 3,
    score: 38,
    badgeClass: 'badge-unhealthy',
    statusText: 'Highly Indulgent',
    statement: 'Excessive Sodium & Saturated Lipids',
    details: 'Exceeds standard limits for trans fats and highly refined simple carbs. Overconsumption may spike insulin. Try swapping for turkey patties and sweet potato bakes.'
  },
  toast: {
    key: 'toast',
    name: 'Avocado Sourdough Toast with Egg',
    image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600&auto=format&fit=crop&q=80',
    calories: 450,
    protein: 18,
    carbs: 38,
    fats: 24,
    fiber: 7,
    score: 78,
    badgeClass: 'badge-moderate',
    statusText: 'Balanced & Nutritious',
    statement: 'Great Daily Energy Booster',
    details: 'High availability of monounsaturated healthy fats from avocados coupled with high biological eggs. Excellent breakfast choice to maintain cognitive metabolic function.'
  }
};

export const CUSTOM_UPLOAD_POOL = [
  {
    name: 'Superfood Harvest Garden Salad',
    calories: 380,
    protein: 12,
    carbs: 28,
    fats: 22,
    fiber: 10,
    score: 88,
    badgeClass: 'badge-healthy',
    statusText: 'Highly Nutritious',
    statement: 'Highly Hydrating & Antioxidant Dense',
    details: 'Magnificent catalog of mineral-rich organic greens, dietary fibers, and olive oil lipids. Consider tossing in organic chicken strips or tofu to boost protein macros.'
  },
  {
    name: 'Spicy Crispy Chicken Quesadilla',
    calories: 740,
    protein: 32,
    carbs: 68,
    fats: 36,
    fiber: 4,
    score: 54,
    badgeClass: 'badge-moderate',
    statusText: 'Moderate Balance',
    statement: 'High Energy, Elevated Sodium Levels',
    details: 'Outstanding protein profile for muscle repair, though slightly dense in sodium and saturated dairy fats. Try flour substitution to multigrain wraps for optimized digestion.'
  },
  {
    name: 'Organic Berry Acai Protein Bowl',
    calories: 310,
    protein: 14,
    carbs: 54,
    fats: 5,
    fiber: 9,
    score: 84,
    badgeClass: 'badge-healthy',
    statusText: 'Highly Healthy',
    statement: 'Superb Cell Anti-Aging Boost',
    details: 'Packed with active flavonoids, digestive fiber, and organic energy. Adding natural nut butter will slow fructose digestion and maintain level glycemic metrics.'
  }
];
