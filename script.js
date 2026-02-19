// script.js - Handles user input form and local storage

// Function to load saved data from local storage and populate the form
function loadUserData() {
    const age = localStorage.getItem('age');
    const gender = localStorage.getItem('gender');
    const height = localStorage.getItem('height');
    const weight = localStorage.getItem('weight');
    const targetWeight = localStorage.getItem('targetWeight');
    const goal = localStorage.getItem('goal');
    const activity = localStorage.getItem('activity');
    const dietType = localStorage.getItem('dietType');
    
    if (age) document.getElementById('age').value = age;
    if (gender) document.getElementById('gender').value = gender;
    if (height) document.getElementById('height').value = height;
    if (weight) document.getElementById('weight').value = weight;
    if (targetWeight) document.getElementById('target-weight').value = targetWeight;
    if (goal) document.getElementById('goal').value = goal;
    if (activity) document.getElementById('activity').value = activity;
    
    // Handle diet type: Default to 'veg' if none saved, and ensure one is checked
    let selectedDiet = dietType || 'veg'; // Use saved value or default to 'veg'
    if (!dietType) {
        localStorage.setItem('dietType', 'veg'); // Save default if not present
    }
    document.querySelector(`input[name="diet-type"][value="${selectedDiet}"]`).checked = true;
    
    console.log('Loaded diet type:', selectedDiet); // For debugging (check browser console)
}

// Function to save form data to local storage
function saveUserData(event) {
    event.preventDefault(); // Prevent form from refreshing the page
    
    const formData = new FormData(document.getElementById('user-form'));
    const data = Object.fromEntries(formData);
    
    // Save each field to local storage
    localStorage.setItem('age', data.age);
    localStorage.setItem('gender', data.gender);
    localStorage.setItem('height', data.height);
    localStorage.setItem('weight', data.weight);
    localStorage.setItem('targetWeight', data['target-weight']);
    localStorage.setItem('goal', data.goal);
    localStorage.setItem('activity', data.activity);
    localStorage.setItem('dietType', data['diet-type']);
    
    // Show a success message
    document.getElementById('save-message').textContent = 'Details saved successfully!';
    setTimeout(() => {
        document.getElementById('save-message').textContent = '';
    }, 3000); // Message disappears after 3 seconds

    // Auto-update calculations and macros
    runCalculations();
    runMacroCalculations();
}

// Event listeners
document.addEventListener('DOMContentLoaded', loadUserData); // Load data when page loads
document.getElementById('user-form').addEventListener('submit', saveUserData); // Save data on form submit
// Function to calculate BMR using Mifflin-St Jeor formula
function calculateBMR(weight, height, age, gender) {
    if (gender === 'male') {
        return 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
        return 10 * weight + 6.25 * height - 5 * age - 161;
    }
}

// Function to get activity multiplier
function getActivityMultiplier(activity) {
    const multipliers = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        active: 1.725
    };
    return multipliers[activity] || 1.2;
}

// Function to calculate maintenance calories
function calculateMaintenanceCalories(bmr, activity) {
    return Math.round(bmr * getActivityMultiplier(activity));
}

// Function to calculate goal calories
function calculateGoalCalories(maintenance, goal) {
    if (goal === 'fat-loss') {
        return maintenance - 500; // Subtract 500 for fat loss
    } else if (goal === 'muscle-gain') {
        return maintenance + 400; // Add 400 for muscle gain
    } else {
        return maintenance; // Same for maintenance
    }
}

// Function to calculate BMI
function calculateBMI(weight, height) {
    const heightM = height / 100; // Convert cm to meters
    return (weight / (heightM * heightM)).toFixed(1);
}

// Function to get BMI category
function getBMICategory(bmi) {
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
}

// Function to calculate body fat % using Navy formula (approximation)
function calculateBodyFat(weight, height, age, gender) {
    const heightM = height / 100;
    if (gender === 'male') {
        return (86.010 * Math.log10(weight - (70.041 * heightM)) - 70.041 * Math.log10(heightM) + 36.76).toFixed(1);
    } else {
        return (163.205 * Math.log10(weight + height - 97.684) - 97.684 * Math.log10(height) - 78.387).toFixed(1);
    }
}

// Function to get body fat category
function getBodyFatCategory(bodyFat, gender) {
    if (gender === 'male') {
        if (bodyFat < 6) return 'Essential Fat';
        if (bodyFat < 14) return 'Athletes';
        if (bodyFat < 18) return 'Fitness';
        if (bodyFat < 25) return 'Average';
        return 'Obese';
    } else {
        if (bodyFat < 10) return 'Essential Fat';
        if (bodyFat < 18) return 'Athletes';
        if (bodyFat < 22) return 'Fitness';
        if (bodyFat < 31) return 'Average';
        return 'Obese';
    }
}

// Function to estimate goal achievement time
function estimateGoalTime(currentWeight, targetWeight, goal) {
    const weeklyLoss = goal === 'fat-loss' ? 0.5 : 0; // 0.5 kg/week for fat loss (realistic)
    const weeklyGain = goal === 'muscle-gain' ? 0.25 : 0; // 0.25 kg/week for muscle gain
    const weightDiff = Math.abs(targetWeight - currentWeight);
    let weeks;
    if (goal === 'fat-loss') {
        weeks = weightDiff / weeklyLoss;
    } else if (goal === 'muscle-gain') {
        weeks = weightDiff / weeklyGain;
    } else {
        weeks = 0; // No change for maintenance
    }
    const months = Math.round(weeks / 4.3); // Approximate months
    return weeks > 0 ? `${Math.round(weeks)} weeks (${months} months)` : 'Already at goal';
}

// Function to run all calculations and update the UI
function runCalculations() {
    const age = parseFloat(localStorage.getItem('age'));
    const gender = localStorage.getItem('gender');
    const height = parseFloat(localStorage.getItem('height'));
    const weight = parseFloat(localStorage.getItem('weight'));
    const targetWeight = parseFloat(localStorage.getItem('targetWeight'));
    const goal = localStorage.getItem('goal');
    const activity = localStorage.getItem('activity');
    
    if (!age || !gender || !height || !weight || !targetWeight || !goal || !activity) {
        // If data is missing, show message (already in HTML)
        return;
    }
    
    const bmr = calculateBMR(weight, height, age, gender);
    const maintenance = calculateMaintenanceCalories(bmr, activity);
    const goalCalories = calculateGoalCalories(maintenance, goal);
    const bmi = calculateBMI(weight, height);
    const bmiCategory = getBMICategory(bmi);
    const bodyFat = calculateBodyFat(weight, height, age, gender);
    const bodyFatCategory = getBodyFatCategory(bodyFat, gender);
    const timeEstimate = estimateGoalTime(weight, targetWeight, goal);
    
    // Update the results in the HTML
    document.getElementById('bmr-result').textContent = `${Math.round(bmr)} kcal/day`;
    document.getElementById('maintenance-result').textContent = `${maintenance} kcal/day`;
    document.getElementById('goal-result').textContent = `${goalCalories} kcal/day`;
    document.getElementById('bmi-result').textContent = `${bmi} (${bmiCategory})`;
    document.getElementById('bodyfat-result').textContent = `${bodyFat}% (${bodyFatCategory})`;
    document.getElementById('time-result').textContent = timeEstimate;
}

// Run calculations when the page loads (after data is loaded)
document.addEventListener('DOMContentLoaded', () => {
    loadUserData(); // Load user data first
    runCalculations(); // Then calculate and display results
});
// Function to calculate daily protein (2g per kg body weight)
function calculateProtein(weight) {
    const proteinG = weight * 2; // 2g per kg
    const proteinCal = proteinG * 4; // 4 calories per gram
    return { grams: Math.round(proteinG), calories: Math.round(proteinCal) };
}

// Function to calculate carbs (moderate, ~45% of goal calories)
function calculateCarbs(goalCalories) {
    const carbsCal = goalCalories * 0.45; // 45% of calories
    const carbsG = carbsCal / 4; // 4 calories per gram
    return { grams: Math.round(carbsG), calories: Math.round(carbsCal) };
}

// Function to calculate fats (balanced, ~25% of goal calories)
function calculateFats(goalCalories) {
    const fatsCal = goalCalories * 0.25; // 25% of calories
    const fatsG = fatsCal / 9; // 9 calories per gram
    return { grams: Math.round(fatsG), calories: Math.round(fatsCal) };
}

// Function to calculate total macro calories
function calculateTotalMacroCalories(proteinCal, carbsCal, fatsCal) {
    return proteinCal + carbsCal + fatsCal;
}

// Function to run macro calculations and update the UI
function runMacroCalculations() {
    const weight = parseFloat(localStorage.getItem('weight'));
    const goal = localStorage.getItem('goal');
    const activity = localStorage.getItem('activity');
    const age = parseFloat(localStorage.getItem('age'));
    const gender = localStorage.getItem('gender');
    const height = parseFloat(localStorage.getItem('height'));
    
    if (!weight || !goal || !activity || !age || !gender || !height) {
        // If data is missing, show message (already in HTML)
        return;
    }
    
    // Get goal calories from previous calculations
    const bmr = calculateBMR(weight, height, age, gender);
    const maintenance = calculateMaintenanceCalories(bmr, activity);
    const goalCalories = calculateGoalCalories(maintenance, goal);
    
    const protein = calculateProtein(weight);
    const carbs = calculateCarbs(goalCalories);
    const fats = calculateFats(goalCalories);
    const totalMacroCal = calculateTotalMacroCalories(protein.calories, carbs.calories, fats.calories);
    
    // Update the results in the HTML
    document.getElementById('protein-result').textContent = `${protein.grams}g (${protein.calories} kcal)`;
    document.getElementById('carbs-result').textContent = `${carbs.grams}g (${carbs.calories} kcal)`;
    document.getElementById('fats-result').textContent = `${fats.grams}g (${fats.calories} kcal)`;
    document.getElementById('total-macro-result').textContent = `${totalMacroCal} kcal`;
}

// Run macro calculations when the page loads (after data is loaded)
document.addEventListener('DOMContentLoaded', () => {
    loadUserData(); // Load user data first
    runCalculations(); // Run basic calculations
    runMacroCalculations(); // Then run macro calculations
});
// Array to store added foods (in memory for this session)
let mealFoods = [];

// Function to calculate scaled values based on quantity
function calculateScaledValue(per100g, quantity) {
    return (per100g * quantity / 100).toFixed(1);
}

// Function to add a food item
function addFood(event) {
    event.preventDefault();
    
    const name = document.getElementById('food-name').value;
    const quantity = parseFloat(document.getElementById('quantity').value);
    const caloriesPer100 = parseFloat(document.getElementById('calories-per-100').value);
    const proteinPer100 = parseFloat(document.getElementById('protein-per-100').value);
    const carbsPer100 = parseFloat(document.getElementById('carbs-per-100').value);
    const fatsPer100 = parseFloat(document.getElementById('fats-per-100').value);
    const fiberPer100 = parseFloat(document.getElementById('fiber-per-100').value) || 0;
    const vitaminCPer100 = parseFloat(document.getElementById('vitamin-c-per-100').value) || 0;
    const ironPer100 = parseFloat(document.getElementById('iron-per-100').value) || 0;
    
    const food = {
        name,
        quantity,
        calories: parseFloat(calculateScaledValue(caloriesPer100, quantity)),
        protein: parseFloat(calculateScaledValue(proteinPer100, quantity)),
        carbs: parseFloat(calculateScaledValue(carbsPer100, quantity)),
        fats: parseFloat(calculateScaledValue(fatsPer100, quantity)),
        fiber: parseFloat(calculateScaledValue(fiberPer100, quantity)),
        vitaminC: parseFloat(calculateScaledValue(vitaminCPer100, quantity)),
        iron: parseFloat(calculateScaledValue(ironPer100, quantity))
    };
    
    mealFoods.push(food);
    updateMealDisplay();
    
    // Clear the form
    document.getElementById('food-form').reset();
}

// Function to update the meal list and totals
function updateMealDisplay() {
    const foodItemsList = document.getElementById('food-items');
    foodItemsList.innerHTML = '';
    
    let totalCalories = 0, totalProtein = 0, totalCarbs = 0, totalFats = 0, totalFiber = 0, totalVitaminC = 0, totalIron = 0;
    
    mealFoods.forEach((food, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            ${food.name} (${food.quantity}g) - ${food.calories} kcal, ${food.protein}g protein, ${food.carbs}g carbs, ${food.fats}g fats, ${food.fiber}g fiber, ${food.vitaminC}mg vitamin C, ${food.iron}mg iron
            <button onclick="removeFood(${index})">Remove</button>
        `;
        foodItemsList.appendChild(li);
        
        totalCalories += food.calories;
        totalProtein += food.protein;
        totalCarbs += food.carbs;
        totalFats += food.fats;
        totalFiber += food.fiber;
        totalVitaminC += food.vitaminC;
        totalIron += food.iron;
    });
    
    document.getElementById('total-calories').textContent = `Calories: ${totalCalories.toFixed(1)} kcal`;
    document.getElementById('total-protein').textContent = `Protein: ${totalProtein.toFixed(1)}g`;
    document.getElementById('total-carbs').textContent = `Carbs: ${totalCarbs.toFixed(1)}g`;
    document.getElementById('total-fats').textContent = `Fats: ${totalFats.toFixed(1)}g`;
    document.getElementById('total-fiber').textContent = `Fiber: ${totalFiber.toFixed(1)}g`;
    document.getElementById('total-vitamin-c').textContent = `Vitamin C: ${totalVitaminC.toFixed(1)}mg`;
    document.getElementById('total-iron').textContent = `Iron: ${totalIron.toFixed(1)}mg`;
}

// Function to remove a food item
function removeFood(index) {
    mealFoods.splice(index, 1);
    updateMealDisplay();
}

// Event listener for the food form
document.getElementById('food-form').addEventListener('submit', addFood);
// Food database with macros per 100g (approximate values for allowed foods)
const foodData = {
    'rolled oats': { cal: 379, pro: 13.2, carb: 66.3, fat: 6.9 },
    'apple': { cal: 52, pro: 0.3, carb: 13.8, fat: 0.2 },
    'banana': { cal: 89, pro: 1.1, carb: 22.8, fat: 0.3 },
    'papaya': { cal: 43, pro: 0.5, carb: 10.8, fat: 0.3 },
    'pineapple': { cal: 50, pro: 0.5, carb: 13.1, fat: 0.1 },
    'grapes': { cal: 69, pro: 0.7, carb: 18.1, fat: 0.2 },
    'paneer': { cal: 265, pro: 18.3, carb: 3.6, fat: 20.8 },
    'tofu': { cal: 76, pro: 8.1, carb: 1.9, fat: 4.8 },
    'eggs': { cal: 155, pro: 12.6, carb: 1.1, fat: 10.6 },
    'dal': { cal: 116, pro: 7.6, carb: 20.1, fat: 0.4 },
    'rice': { cal: 130, pro: 2.7, carb: 28.2, fat: 0.3 },
    'whole wheat bread': { cal: 247, pro: 12.6, carb: 41.3, fat: 3.2 },
    'chia seeds': { cal: 486, pro: 16.5, carb: 42.1, fat: 30.7 },
    'pumpkin seeds': { cal: 446, pro: 18.6, carb: 53.8, fat: 19.4 },
    'sunflower seeds': { cal: 584, pro: 20.8, carb: 20.0, fat: 51.5 },
    'almonds': { cal: 579, pro: 21.2, carb: 21.6, fat: 49.9 },
    'raisins': { cal: 299, pro: 3.1, carb: 79.2, fat: 0.5 },
    'dates': { cal: 282, pro: 2.5, carb: 75.0, fat: 0.4 },
    'milk': { cal: 61, pro: 3.2, carb: 4.8, fat: 3.3 },
    'buttermilk': { cal: 40, pro: 3.3, carb: 4.9, fat: 0.9 },
    'chicken': { cal: 165, pro: 25.0, carb: 0.0, fat: 3.6 },
    'salad': { cal: 15, pro: 1.4, carb: 3.0, fat: 0.2 },
    'turmeric milk': { cal: 70, pro: 3.5, carb: 5.5, fat: 3.5 },
    'ashwagandha': { cal: 10, pro: 0.5, carb: 2.0, fat: 0.1 },
    'fish oil': { cal: 40, pro: 0.0, carb: 0.0, fat: 4.5 }
};

// Function to generate a diet plan
function generateDietPlan() {
    const goal = localStorage.getItem('goal');
    const dietType = localStorage.getItem('dietType');
    const weight = parseFloat(localStorage.getItem('weight'));
    const activity = localStorage.getItem('activity');
    const age = parseFloat(localStorage.getItem('age'));
    const gender = localStorage.getItem('gender');
    const height = parseFloat(localStorage.getItem('height'));
    
    if (!goal || !dietType || !weight || !activity || !age || !gender || !height) {
        document.getElementById('diet-plan-output').textContent = 'Please save your details first.';
        return;
    }
    
    // Calculate goal calories
    const bmr = calculateBMR(weight, height, age, gender);
    const maintenance = calculateMaintenanceCalories(bmr, activity);
    const goalCalories = calculateGoalCalories(maintenance, goal);
    
    // Define meal structure and approximate calorie distribution
    const mealCalories = {
        breakfast: goalCalories * 0.25,
        brunch: goalCalories * 0.15,
        lunch: goalCalories * 0.30,
        dinner: goalCalories * 0.25,
        beforeBed: goalCalories * 0.05
    };
    
    // Sample plan based on diet type (adjust portions to match calories)
    let plan = '';
    let totalCal = 0, totalPro = 0, totalCarb = 0, totalFat = 0;
    
    // Breakfast
    plan += 'Breakfast\n';
    const breakfastFoods = dietType === 'non-veg' ? ['rolled oats', 'eggs', 'milk'] : ['rolled oats', 'banana', 'milk'];
    const breakfast = buildMeal(breakfastFoods, mealCalories.breakfast);
    plan += breakfast.items;
    plan += `Breakfast Total\n${breakfast.total.cal} kcal, ${breakfast.total.pro}g protein, ${breakfast.total.carb}g carbs, ${breakfast.total.fat}g fat\n\n`;
    totalCal += breakfast.total.cal; totalPro += breakfast.total.pro; totalCarb += breakfast.total.carb; totalFat += breakfast.total.fat;
    
    // Brunch
    plan += 'Brunch\n';
    const brunchFoods = ['apple', 'paneer'];
    const brunch = buildMeal(brunchFoods, mealCalories.brunch);
    plan += brunch.items;
    plan += `Brunch Total\n${brunch.total.cal} kcal, ${brunch.total.pro}g protein, ${brunch.total.carb}g carbs, ${brunch.total.fat}g fat\n\n`;
    totalCal += brunch.total.cal; totalPro += brunch.total.pro; totalCarb += brunch.total.carb; totalFat += brunch.total.fat;
    
    // Lunch
    plan += 'Lunch\n';
    const lunchFoods = dietType === 'non-veg' ? ['dal', 'rice', 'chicken', 'salad'] : ['dal', 'rice', 'tofu', 'salad'];
    const lunch = buildMeal(lunchFoods, mealCalories.lunch);
    plan += lunch.items;
    plan += `Lunch Total\n${lunch.total.cal} kcal, ${lunch.total.pro}g protein, ${lunch.total.carb}g carbs, ${lunch.total.fat}g fat\n\n`;
    totalCal += lunch.total.cal; totalPro += lunch.total.pro; totalCarb += lunch.total.carb; totalFat += lunch.total.fat;
    
    // Dinner
    plan += 'Dinner\n';
    const dinnerFoods = ['whole wheat bread', 'paneer', 'salad'];
    const dinner = buildMeal(dinnerFoods, mealCalories.dinner);
    plan += dinner.items;
    plan += `Dinner Total\n${dinner.total.cal} kcal, ${dinner.total.pro}g protein, ${dinner.total.carb}g carbs, ${dinner.total.fat}g fat\n\n`;
    totalCal += dinner.total.cal; totalPro += dinner.total.pro; totalCarb += dinner.total.carb; totalFat += dinner.total.fat;
    
    // Before Bed
    plan += 'Before Bed\n';
    const beforeBedFoods = ['turmeric milk'];
    const beforeBed = buildMeal(beforeBedFoods, mealCalories.beforeBed);
    plan += beforeBed.items;
    plan += `Before Bed Total\n${beforeBed.total.cal} kcal, ${beforeBed.total.pro}g protein, ${beforeBed.total.carb}g carbs, ${beforeBed.total.fat}g fat\n\n`;
    totalCal += beforeBed.total.cal; totalPro += beforeBed.total.pro; totalCarb += beforeBed.total.carb; totalFat += beforeBed.total.fat;
    
    // Full Day Total
    plan += `Full Day Total\nTotal Calories ${Math.round(totalCal)}\nProtein: ${Math.round(totalPro)}g\nCarbs: ${Math.round(totalCarb)}g\nFat: ${Math.round(totalFat)}g`;
    
    document.getElementById('diet-plan-output').textContent = plan;
}

// Helper function to build a meal with adjusted portions
function buildMeal(foods, targetCal) {
    let items = '';
    let total = { cal: 0, pro: 0, carb: 0, fat: 0 };
    const portions = foods.map(() => Math.max(50, targetCal / foods.length / 2)); // Base portions, adjust for calories
    
    foods.forEach((food, i) => {
        const qty = Math.round(portions[i]);
        const data = foodData[food];
        const cal = (data.cal * qty / 100).toFixed(0);
        const pro = (data.pro * qty / 100).toFixed(1);
        const carb = (data.carb * qty / 100).toFixed(1);
        const fat = (data.fat * qty / 100).toFixed(1);
        items += `• ${food.replace(/^\w/, c => c.toUpperCase())} (${qty} g) – ${cal} kcal, ${pro}g protein, ${carb}g carbs, ${fat}g fat\n`;
        total.cal += parseFloat(cal); total.pro += parseFloat(pro); total.carb += parseFloat(carb); total.fat += parseFloat(fat);
    });
    total.cal = Math.round(total.cal); total.pro = Math.round(total.pro); total.carb = Math.round(total.carb); total.fat = Math.round(total.fat);
    return { items, total };
}

// Event listener for the generate button
document.getElementById('generate-plan-btn').addEventListener('click', generateDietPlan);
// Function to generate a workout plan
function generateWorkoutPlan() {
    const goal = localStorage.getItem('goal');
    
    if (!goal) {
        document.getElementById('workout-plan-output').textContent = 'Please save your details first.';
        return;
    }
    
    let plan = '';
    
    if (goal === 'fat-loss') {
        plan = `Weekly Workout Plan for Fat Loss (Beginner-Friendly, Home-Based)

Monday: Cardio Focus
- 30 minutes brisk walking or jogging in place
- 3 sets of 10 bodyweight squats
- 3 sets of 10 push-ups (knee or wall if needed)
- Rest or light stretching

Tuesday: Strength Training
- 3 sets of 12 lunges per leg
- 3 sets of 15 plank holds (20-30 seconds)
- 3 sets of 10 burpees
- Rest

Wednesday: Cardio Focus
- 30 minutes running or jumping jacks
- 3 sets of 10 mountain climbers
- 3 sets of 15 bicycle crunches
- Rest or light stretching

Thursday: Strength Training
- 3 sets of 12 glute bridges
- 3 sets of 10 pull-ups (assisted or inverted rows if no bar)
- 3 sets of 15 leg raises
- Rest

Friday: Cardio Focus
- 30 minutes interval training (1 min high intensity, 1 min rest)
- 3 sets of 10 jumping squats
- 3 sets of 20 arm circles
- Rest or light stretching

Saturday: Full Body Mix
- 3 sets of 10 push-ups
- 3 sets of 12 squats
- 3 sets of 15 planks
- 20 minutes cardio (choice)

Sunday: Rest Day
- Light walk or complete rest

Note: Warm up for 5 minutes before each session. Cool down with stretching. Increase intensity as you progress.`;
    } else if (goal === 'muscle-gain') {
        plan = `Weekly Workout Plan for Muscle Gain (Beginner-Friendly, Home-Based)

Monday: Upper Body Strength
- 3 sets of 10 push-ups
- 3 sets of 12 pike push-ups (for shoulders)
- 3 sets of 15 wall sits (for arms endurance)
- Rest

Tuesday: Lower Body Strength
- 3 sets of 12 squats
- 3 sets of 10 lunges per leg
- 3 sets of 15 calf raises
- Rest

Wednesday: Core Focus
- 3 sets of 20 crunches
- 3 sets of 15 leg raises
- 3 sets of 30-second planks
- Rest

Thursday: Upper Body Strength
- 3 sets of 10 diamond push-ups
- 3 sets of 12 tricep dips (using chair)
- 3 sets of 15 shoulder taps
- Rest

Friday: Lower Body Strength
- 3 sets of 12 glute bridges
- 3 sets of 10 step-ups (using stairs)
- 3 sets of 15 donkey kicks per leg
- Rest

Saturday: Full Body Mix
- 3 sets of 10 burpees
- 3 sets of 12 mountain climbers
- 3 sets of 15 bicycle crunches
- 10 minutes light cardio

Sunday: Rest Day
- Light walk or complete rest

Note: Focus on form. Use weights if available (e.g., water bottles). Eat protein-rich meals post-workout.`;
    } else { // maintenance
        plan = `Weekly Workout Plan for Maintenance (Beginner-Friendly, Home-Based)

Monday: Cardio and Light Strength
- 20 minutes walking or jogging
- 3 sets of 10 bodyweight squats
- 3 sets of 10 push-ups
- Rest

Tuesday: Strength Training
- 3 sets of 12 lunges per leg
- 3 sets of 15 plank holds
- Rest

Wednesday: Cardio Focus
- 25 minutes running or jumping jacks
- 3 sets of 10 burpees
- Rest

Thursday: Strength Training
- 3 sets of 12 glute bridges
- 3 sets of 10 pull-ups (assisted)
- Rest

Friday: Cardio and Core
- 20 minutes interval training
- 3 sets of 20 crunches
- 3 sets of 15 leg raises
- Rest

Saturday: Full Body Mix
- 3 sets of 10 push-ups
- 3 sets of 12 squats
- 3 sets of 15 planks
- 15 minutes cardio

Sunday: Rest Day
- Light walk or complete rest

Note: Maintain consistency. Adjust based on energy levels. Include stretching daily.`;
    }
    
    document.getElementById('workout-plan-output').textContent = plan;
}

// Event listener for the generate button
document.getElementById('generate-workout-btn').addEventListener('click', generateWorkoutPlan);
// Function to auto-fill macro fields based on food name
function autoFillMacros() {
    const foodName = document.getElementById('food-name').value.toLowerCase().trim();
    const data = foodData[foodName];
    
    if (data) {
        document.getElementById('calories-per-100').value = data.cal;
        document.getElementById('protein-per-100').value = data.pro;
        document.getElementById('carbs-per-100').value = data.carb;
        document.getElementById('fats-per-100').value = data.fat;
        document.getElementById('fiber-per-100').value = data.fiber || 0;
        document.getElementById('vitamin-c-per-100').value = data.vitaminC || 0;
        document.getElementById('iron-per-100').value = data.iron || 0;
    } else {
        // Clear fields for custom foods
        document.getElementById('calories-per-100').value = '';
        document.getElementById('protein-per-100').value = '';
        document.getElementById('carbs-per-100').value = '';
        document.getElementById('fats-per-100').value = '';
        document.getElementById('fiber-per-100').value = '';
        document.getElementById('vitamin-c-per-100').value = '';
        document.getElementById('iron-per-100').value = '';
    }
}

// Function to calculate and display scaled macros in real-time (optional preview)
function calculateRealTimeMacros() {
    const quantity = parseFloat(document.getElementById('quantity').value) || 0;
    const caloriesPer100 = parseFloat(document.getElementById('calories-per-100').value) || 0;
    const proteinPer100 = parseFloat(document.getElementById('protein-per-100').value) || 0;
    const carbsPer100 = parseFloat(document.getElementById('carbs-per-100').value) || 0;
    const fatsPer100 = parseFloat(document.getElementById('fats-per-100').value) || 0;
    const fiberPer100 = parseFloat(document.getElementById('fiber-per-100').value) || 0;
    const vitaminCPer100 = parseFloat(document.getElementById('vitamin-c-per-100').value) || 0;
    const ironPer100 = parseFloat(document.getElementById('iron-per-100').value) || 0;
    
    // Calculate scaled values
    const calories = calculateScaledValue(caloriesPer100, quantity);
    const protein = calculateScaledValue(proteinPer100, quantity);
    const carbs = calculateScaledValue(carbsPer100, quantity);
    const fats = calculateScaledValue(fatsPer100, quantity);
    const fiber = calculateScaledValue(fiberPer100, quantity);
    const vitaminC = calculateScaledValue(vitaminCPer100, quantity);
    const iron = calculateScaledValue(ironPer100, quantity);
    
    // Optional: Display a preview (you can add a div for this if wanted, but for now, it's just for the add function)
    // For simplicity, we'll rely on the add button, but this function ensures values are ready
}

// Event listeners for auto-fill and calculation
document.getElementById('food-name').addEventListener('input', autoFillMacros);
document.getElementById('quantity').addEventListener('input', calculateRealTimeMacros);

// Update the addFood function to ensure it uses the current values
// (No change needed to addFood itself, as it already reads from the form)