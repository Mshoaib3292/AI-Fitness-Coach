/**
 * Predefined Fitness Data, Workout Plans, Diet Plans, and Chatbot Knowledge Base
 */

const AppData = {
  workoutPlans: {
    'Lose Weight': {
      level: 'Beginner / Cardio Burn',
      description: 'High calorie burn, moderate intensity circuit designed for fat loss.',
      exercises: [
        { name: 'Jumping Jacks', sets: '3 sets', reps: '45 seconds', icon: '🏃' },
        { name: 'Bodyweight Squats', sets: '3 sets', reps: '15 reps', icon: '🦵' },
        { name: 'Mountain Climbers', sets: '3 sets', reps: '30 seconds', icon: '🧗' },
        { name: 'Push-ups (or Knee Push-ups)', sets: '3 sets', reps: '10-12 reps', icon: '💪' },
        { name: 'High Knees', sets: '3 sets', reps: '45 seconds', icon: '🔥' },
        { name: 'Plank Hold', sets: '3 sets', reps: '40 seconds', icon: '🧘' }
      ]
    },
    'Gain Muscle': {
      level: 'Intermediate / Strength Hypertrophy',
      description: 'Focus on progressive overload and compound strength movements.',
      exercises: [
        { name: 'Bulgarian Split Squats', sets: '4 sets', reps: '10 reps/leg', icon: '🦵' },
        { name: 'Standard Push-ups', sets: '4 sets', reps: '12-15 reps', icon: '💪' },
        { name: 'Dumbbell / Backpack Rows', sets: '4 sets', reps: '12 reps', icon: '🏋️' },
        { name: 'Pike Push-ups (Shoulders)', sets: '3 sets', reps: '10 reps', icon: '🙆' },
        { name: 'Glute Bridges', sets: '4 sets', reps: '15 reps', icon: '🍑' },
        { name: 'Plank to Push-up', sets: '3 sets', reps: '10 reps', icon: '🔥' }
      ]
    },
    'Stay Healthy': {
      level: 'All Levels / General Fitness',
      description: 'Balanced full-body mobility, core stabilization, and mild cardio.',
      exercises: [
        { name: 'Brisk Walk or Light Jog', sets: '1 round', reps: '15 mins', icon: '🚶' },
        { name: 'Bodyweight Squats', sets: '3 sets', reps: '12 reps', icon: '🦵' },
        { name: 'Incline Push-ups', sets: '3 sets', reps: '12 reps', icon: '💪' },
        { name: 'Cat-Cow Stretch & Cobra', sets: '2 sets', reps: '60 seconds', icon: '🧘' },
        { name: 'Bird-Dog Core Stability', sets: '3 sets', reps: '10 reps/side', icon: '🐕' }
      ]
    },
    'Improve Fitness': {
      level: 'Advanced / Functional Athleticism',
      description: 'High intensity interval training (HIIT) for stamina & speed.',
      exercises: [
        { name: 'Burpees', sets: '4 sets', reps: '12 reps', icon: '💥' },
        { name: 'Jump Squats', sets: '4 sets', reps: '15 reps', icon: '🦵' },
        { name: 'Decline Push-ups', sets: '4 sets', reps: '12 reps', icon: '💪' },
        { name: 'Russian Twists', sets: '3 sets', reps: '20 reps', icon: '🌀' },
        { name: 'Speed Skater Jumps', sets: '4 sets', reps: '40 seconds', icon: '⚡' },
        { name: 'Plank Hold', sets: '3 sets', reps: '60 seconds', icon: '🛡️' }
      ]
    }
  },

  dietPlans: {
    'Lose Weight': {
      breakfast: { name: 'Oatmeal with Berries & Chia Seeds', calories: '350 kcal', protein: '12g' },
      lunch: { name: 'Grilled Chicken / Tofu Salad with Olive Oil', calories: '450 kcal', protein: '35g' },
      snack: { name: 'Greek Yogurt with Sliced Almonds', calories: '180 kcal', protein: '15g' },
      dinner: { name: 'Baked Salmon / Paneer with Steamed Broccoli', calories: '420 kcal', protein: '30g' }
    },
    'Gain Muscle': {
      breakfast: { name: '3 Scrambled Eggs on Whole Wheat Toast + Banana', calories: '550 kcal', protein: '28g' },
      lunch: { name: 'Chicken Breast / Paneer Rice Bowl with Avocados', calories: '680 kcal', protein: '45g' },
      snack: { name: 'Protein Shake + Peanut Butter Toast', calories: '350 kcal', protein: '30g' },
      dinner: { name: 'Lean Beef / Soy Chunks Curry with Sweet Potato', calories: '600 kcal', protein: '40g' }
    },
    'Stay Healthy': {
      breakfast: { name: 'Avocado Toast with Poached Egg', calories: '380 kcal', protein: '14g' },
      lunch: { name: 'Quinoa & Chickpea Mediterranean Bowl', calories: '480 kcal', protein: '18g' },
      snack: { name: 'Handful of Mixed Nuts & Green Tea', calories: '200 kcal', protein: '6g' },
      dinner: { name: 'Lentil Soup with Brown Rice & Fresh Salad', calories: '450 kcal', protein: '20g' }
    },
    'Improve Fitness': {
      breakfast: { name: 'Smoothie Bowl (Banana, Spinach, Protein Powder)', calories: '420 kcal', protein: '25g' },
      lunch: { name: 'Turkey Breast / Tofu Wrap with Whole Grain Tortilla', calories: '520 kcal', protein: '32g' },
      snack: { name: 'Apple Slices with Almond Butter', calories: '220 kcal', protein: '6g' },
      dinner: { name: 'Grilled Fish / Sprouts Salad with Roasted Veggies', calories: '480 kcal', protein: '34g' }
    }
  },

  chatbotResponses: {
    workout: [
      "💪 **Workout Tip**: Always warm up for 5 minutes before heavy exercise! Dynamic stretches get your joints lubricated and prevent injuries.",
      "🏋️ **Form First**: Focus on proper posture over speed or weight. Quality reps yield much faster strength gains than sloppy fast reps.",
      "⚡ **Progressive Overload**: Every week, try to add 1 extra rep or 5 seconds of hold time to keep challenging your muscles."
    ],
    diet: [
      "🥗 **Diet Tip**: Aim for 1.6g to 2.2g of protein per kg of body weight if you're building muscle, or keep a high protein intake to retain lean mass while cutting!",
      "🍏 **Calorie Balance**: Weight loss requires a modest caloric deficit (300-500 kcal below maintenance), while muscle gain requires a small surplus (200-400 kcal).",
      "🥑 **Whole Foods**: 80% of your nutrition should come from whole, single-ingredient foods like vegetables, lean meats, eggs, oats, and nuts."
    ],
    water: [
      "💧 **Hydration Reminder**: Drink 1 full glass of water right after waking up to kickstart your metabolism and flush toxins!",
      "🥤 **Water Target**: Aim for 8 glasses (approx. 2 to 2.5 Liters) of water daily. If you train hard, add an extra 500ml for every 30 mins of sweat.",
      "✨ **Energy Boost**: Dehydration is the #1 hidden cause of afternoon fatigue. Take a sip right now!"
    ],
    motivation: [
      "🔥 **Daily Drive**: 'Small daily improvements over time lead to stunning results.' Keep up your streak!",
      "🌟 **Mindset**: You don't have to be extreme, just consistent. Showing up today is already a victory!",
      "🏆 **Focus**: Remember why you started! Your future self will thank you for today's effort."
    ]
  },

  quotes: [
    "The only bad workout is the one that didn't happen.",
    "Action creates motivation, not the other way around.",
    "Your health is an investment, not an expense.",
    "Consistency beats intensity every single time.",
    "Strive for progress, not perfection."
  ]
};
