/**
 * Main Application Orchestrator & UI Handler for AI Fitness Coach (Website Landing + Trial Plans + Left Sidebar Dashboard)
 */

document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

const firebaseConfig = {
  apiKey: "AIzaSyBiooactYRs7CwqRJqchjzm2WxhyEaGIPg",
  authDomain: "ai-fitness-coach-80e59.firebaseapp.com",
  databaseURL: "https://ai-fitness-coach-80e59-default-rtdb.firebaseio.com",
  projectId: "ai-fitness-coach-80e59",
  storageBucket: "ai-fitness-coach-80e59.firebasestorage.app",
  messagingSenderId: "652795177701",
  appId: "1:652795177701:web:40392996fcc76ccd88820c"
};

let firebaseApp = null;
let firebaseAuth = null;
let firebaseDb = null;
let firebaseReady = false;

let tempProfileData = {};
let tempSelectedGoal = 'Lose Weight';
let activeSelectedPlan = '7-Day Free Trial';
const ADMIN_EMAIL = 'admin@admin.com';
const ADMIN_PASSWORD = '12345678';

function initFirebase() {
  if (!window.firebase || firebaseReady) return;

  try {
    firebaseApp = firebase.apps.length ? firebase.apps[0] : firebase.initializeApp(firebaseConfig);
    firebaseAuth = firebase.auth();
    firebaseDb = firebase.database();
    firebaseReady = true;

    firebaseAuth.onAuthStateChanged((user) => {
      if (user) {
        const storedUser = StorageManager.getUser();
        if (!storedUser || storedUser.uid !== user.uid) {
          StorageManager.saveUser({
            uid: user.uid,
            name: user.displayName || (storedUser && storedUser.name) || user.email.split('@')[0],
            email: user.email,
            plan: activeSelectedPlan
          });
        }
      }
    });
  } catch (error) {
    console.warn('Firebase could not be initialized:', error);
  }
}

function setButtonLoading(button, isLoading) {
  if (!button) return;
  const originalText = button.dataset.originalText || button.innerText;
  if (isLoading) {
    button.dataset.originalText = originalText;
    button.disabled = true;
    button.innerText = 'Please wait...';
  } else {
    button.disabled = false;
    button.innerText = originalText;
  }
}

function isRunningFromFile() {
  return window.location.protocol === 'file:';
}

function handleFirebaseAuthError(error) {
  const errorCode = error && error.code ? error.code : '';
  const errorMessage = error && error.message ? error.message : '';

  if (isRunningFromFile()) {
    alert('Firebase Auth is not available from a file URL. Please open the app using localhost or Firebase Hosting, then try again.');
    return;
  }

  if (errorCode === 'auth/invalid-credential' || errorCode === 'auth/invalid-api-key') {
    alert('Firebase authentication failed. Please enable Email/Password in Firebase Console and verify that the web config is correct.');
    return;
  }

  if (errorCode === 'auth/network-request-failed') {
    alert('Network issue while connecting to Firebase. Check your internet connection and try again.');
    return;
  }

  alert(errorMessage || 'Firebase authentication failed. Please try again.');
}

async function syncAppDataToFirebase() {
  if (!firebaseReady || !firebaseAuth || !firebaseDb || !firebaseAuth.currentUser) return;

  try {
    const payload = {
      user: StorageManager.getUser(),
      profile: StorageManager.getProfile(),
      goal: StorageManager.getGoal(),
      metrics: StorageManager.getMetrics(),
      updatedAt: new Date().toISOString()
    };

    await firebaseDb.ref(`users/${firebaseAuth.currentUser.uid}`).set(payload);
  } catch (error) {
    console.warn('Firebase sync failed:', error);
  }
}

/**
 * App Initialization Flow
 */
function initApp() {
  initFirebase();

  setTimeout(() => {
    document.getElementById('splash-screen').classList.remove('active');
    
    const user = StorageManager.getUser();
    const profile = StorageManager.getProfile();
    const goal = StorageManager.getGoal();

    if (user && profile && goal) {
      showScreen('main-app-screen');
      loadDashboardData();
    } else if (user && (!profile || !goal)) {
      showScreen('profile-setup-screen');
    } else {
      showScreen('landing-screen');
    }
  }, 1400);
}

/**
 * Navigation & Screen Router
 */
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });
  const targetScreen = document.getElementById(screenId);
  if (targetScreen) {
    targetScreen.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function goToAuthPage(tab = 'signup', planName = '7-Day Free Trial') {
  activeSelectedPlan = planName;
  const badge = document.getElementById('auth-selected-plan-badge');
  if (badge) {
    badge.innerText = `Selected Plan: ${planName}`;
  }
  showScreen('auth-screen');
  switchAuthTab(tab);
}

function scrollToPricing() {
  const el = document.getElementById('pricing-section');
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

function switchAuthTab(tab) {
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const loginBtn = document.getElementById('tab-login-btn');
  const signupBtn = document.getElementById('tab-signup-btn');

  if (tab === 'login') {
    loginForm.style.display = 'block';
    signupForm.style.display = 'none';
    loginBtn.classList.add('active');
    signupBtn.classList.remove('active');
  } else {
    loginForm.style.display = 'none';
    signupForm.style.display = 'block';
    loginBtn.classList.remove('active');
    signupBtn.classList.add('active');
  }
}

function switchSidebarTab(tabName, element) {
  document.querySelectorAll('.tab-view').forEach(view => {
    view.style.display = 'none';
  });
  document.querySelectorAll('.sidebar-nav-item').forEach(item => {
    item.classList.remove('active');
  });

  const activeView = document.getElementById(`view-${tabName}`);
  if (activeView) {
    activeView.style.display = 'block';
  }
  if (element) {
    element.classList.add('active');
  }

  document.getElementById('app-sidebar').classList.remove('open');

  if (tabName === 'dashboard') loadDashboardData();
  if (tabName === 'workout') loadWorkoutView();
  if (tabName === 'progress') loadProgressView();
  if (tabName === 'profile') loadProfileView();
  if (tabName === 'admin') loadAdminPanel();
}

function toggleMobileSidebar() {
  document.getElementById('app-sidebar').classList.toggle('open');
}

/**
 * Auth Handlers
 */
async function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const submitButton = event.target.querySelector('button[type="submit"]');
  setButtonLoading(submitButton, true);

  try {
    const isAdmin = email === ADMIN_EMAIL && password === ADMIN_PASSWORD;

    if (isAdmin) {
      StorageManager.saveUser({
        name: 'Admin',
        email,
        plan: 'Admin Panel',
        role: 'admin'
      });
      StorageManager.saveProfile({ age: 30, gender: 'Other', height: 175, weight: 70, activity: 1.5 });
      StorageManager.saveGoal('Stay Healthy');
      StorageManager.saveMetrics({ bmi: 22.9, bmiCategory: 'Normal Weight', calories: 2200 });
      showScreen('main-app-screen');
      loadDashboardData();
      switchSidebarTab('dashboard', document.querySelector('.sidebar-nav-item'));
      return;
    }

    if (firebaseReady && firebaseAuth && !isRunningFromFile()) {
      const { user } = await firebaseAuth.signInWithEmailAndPassword(email, password);
      StorageManager.saveUser({
        uid: user.uid,
        name: user.displayName || email.split('@')[0],
        email: user.email,
        plan: activeSelectedPlan
      });
      await syncAppDataToFirebase();
    } else {
      StorageManager.saveUser({ name: email.split('@')[0], email, plan: activeSelectedPlan });
    }

    const profile = StorageManager.getProfile();
    if (profile) {
      showScreen('main-app-screen');
      loadDashboardData();
    } else {
      showScreen('profile-setup-screen');
    }
  } catch (error) {
    handleFirebaseAuthError(error);
    StorageManager.saveUser({ name: email.split('@')[0], email, plan: activeSelectedPlan });
    showScreen('profile-setup-screen');
  } finally {
    setButtonLoading(submitButton, false);
  }
}

async function handleSignUp(event) {
  event.preventDefault();
  const name = document.getElementById('signup-name').value;
  const email = document.getElementById('signup-email').value;
  const pass = document.getElementById('signup-password').value;
  const confirm = document.getElementById('signup-confirm').value;
  const submitButton = event.target.querySelector('button[type="submit"]');
  setButtonLoading(submitButton, true);

  if (pass !== confirm) {
    alert('Passwords do not match. Please check and try again.');
    setButtonLoading(submitButton, false);
    return;
  }

  try {
    if (firebaseReady && firebaseAuth && !isRunningFromFile()) {
      const { user } = await firebaseAuth.createUserWithEmailAndPassword(email, pass);
      await user.updateProfile({ displayName: name });
      StorageManager.saveUser({ uid: user.uid, name, email, plan: activeSelectedPlan });
      await syncAppDataToFirebase();
    } else {
      StorageManager.saveUser({ name, email, plan: activeSelectedPlan });
    }

    showScreen('profile-setup-screen');
  } catch (error) {
    handleFirebaseAuthError(error);
    StorageManager.saveUser({ name, email, plan: activeSelectedPlan });
    showScreen('profile-setup-screen');
  } finally {
    setButtonLoading(submitButton, false);
  }
}

/**
 * Profile Setup & Health Metrics Calculators
 */
async function handleProfileSetup(event) {
  event.preventDefault();
  tempProfileData = {
    age: parseInt(document.getElementById('setup-age').value),
    gender: document.getElementById('setup-gender').value,
    height: parseFloat(document.getElementById('setup-height').value),
    weight: parseFloat(document.getElementById('setup-weight').value),
    activity: parseFloat(document.getElementById('setup-activity').value)
  };

  StorageManager.saveProfile(tempProfileData);
  await syncAppDataToFirebase();
  showScreen('goal-selection-screen');
}

function selectGoalCard(cardElement) {
  document.querySelectorAll('.goal-card').forEach(card => card.classList.remove('selected'));
  cardElement.classList.add('selected');
  tempSelectedGoal = cardElement.getAttribute('data-goal');
}

function handleGoalSelectionSubmit() {
  StorageManager.saveGoal(tempSelectedGoal);
  calculateAndSaveHealthMetrics();
  showScreen('calculator-results-screen');
}

async function calculateAndSaveHealthMetrics() {
  const profile = StorageManager.getProfile() || tempProfileData;
  const goal = StorageManager.getGoal() || tempSelectedGoal;

  const heightInMeters = profile.height / 100;
  const bmi = (profile.weight / (heightInMeters * heightInMeters)).toFixed(1);

  let bmiCategory = 'Normal Weight';
  if (bmi < 18.5) bmiCategory = 'Underweight';
  else if (bmi >= 25 && bmi < 29.9) bmiCategory = 'Overweight';
  else if (bmi >= 30) bmiCategory = 'Obese';

  const genderFactor = profile.gender === 'Female' ? -161 : 5;
  const bmr = (10 * profile.weight) + (6.25 * profile.height) - (5 * profile.age) + genderFactor;
  let maintenanceCalories = bmr * (profile.activity || 1.375);

  let targetCalories = Math.round(maintenanceCalories);
  if (goal === 'Lose Weight') targetCalories -= 400;
  else if (goal === 'Gain Muscle') targetCalories += 350;

  const metrics = {
    bmi: parseFloat(bmi),
    bmiCategory,
    calories: targetCalories
  };

  StorageManager.saveMetrics(metrics);

  document.getElementById('calc-bmi-value').innerText = bmi;
  document.getElementById('calc-bmi-badge').innerText = bmiCategory;
  document.getElementById('calc-calories-value').innerText = targetCalories.toLocaleString();
  document.getElementById('calc-formula-text').innerHTML = 
    `BMI = ${profile.weight} kg ÷ (${heightInMeters.toFixed(2)} m)² = <strong>${bmi}</strong> (${bmiCategory})<br>` +
    `Daily Target = <strong>${targetCalories.toLocaleString()} kcal</strong> tailored for <em>${goal}</em>.`;

  await syncAppDataToFirebase();
}

async function finishOnboardingToGoToDashboard() {
  await syncAppDataToFirebase();
  showScreen('main-app-screen');
  loadDashboardData();
}

/**
 * Dashboard & Main Screen Engine
 */
function loadAdminPanel() {
  const adminView = document.getElementById('view-admin');
  if (!adminView) return;

  const user = StorageManager.getUser() || { name: 'Admin' };
  document.getElementById('admin-user-name').innerText = user.name || 'Admin';
  document.getElementById('admin-user-email').innerText = user.email || 'admin@admin.com';
  document.getElementById('admin-user-role').innerText = user.role || 'admin';
}

function loadDashboardData() {
  const user = StorageManager.getUser() || { name: 'Alex Student' };
  const goal = StorageManager.getGoal() || 'Lose Weight';
  const metrics = StorageManager.getMetrics() || { bmi: 22.9, calories: 2200 };
  const todayLog = StorageManager.getTodayLog();
  const streak = StorageManager.updateStreakLogic();

  document.getElementById('header-user-name').innerText = `Welcome Back, ${user.name}!`;
  document.getElementById('header-user-goal').innerText = `Goal: ${goal} (${user.plan || 'Free Trial'})`;
  document.getElementById('header-streak-count').innerText = `${streak.currentStreak} Days Streak`;

  document.getElementById('sidebar-user-name').innerText = user.name;
  document.getElementById('sidebar-user-goal').innerText = `Goal: ${goal}`;
  document.getElementById('sidebar-user-avatar').innerText = user.name ? user.name.charAt(0).toUpperCase() : 'A';

  const randomQuote = AppData.quotes[Math.floor(Math.random() * AppData.quotes.length)];
  document.getElementById('hero-quote-title').innerText = `"${randomQuote}"`;

  document.getElementById('dash-stat-streak').innerText = `${streak.currentStreak} Days`;
  document.getElementById('dash-stat-water').innerText = `${todayLog.water} / ${todayLog.targetWater} Glasses`;
  
  const mealsDoneCount = Object.values(todayLog.meals).filter(Boolean).length;
  document.getElementById('dash-stat-meals').innerText = `${mealsDoneCount} / 4`;
  document.getElementById('dash-stat-workout').innerText = todayLog.workoutCompleted ? 'Completed ✅' : 'Pending ⏳';

  const waterPercentage = Math.min(100, Math.round((todayLog.water / todayLog.targetWater) * 100));
  document.getElementById('water-fill-level').style.height = `${waterPercentage}%`;
  document.getElementById('water-counter-text').innerText = `${todayLog.water} / ${todayLog.targetWater} Glasses`;

  const diet = AppData.dietPlans[goal] || AppData.dietPlans['Lose Weight'];
  ['breakfast', 'lunch', 'snack', 'dinner'].forEach(mealKey => {
    const meal = diet[mealKey];
    document.getElementById(`meal-name-${mealKey}`).innerText = meal.name;
    document.getElementById(`meal-desc-${mealKey}`).innerText = `${meal.calories} | ${meal.protein} Protein`;
    
    const isChecked = todayLog.meals[mealKey] || false;
    document.getElementById(`chk-${mealKey}`).checked = isChecked;
    const card = document.getElementById(`meal-card-${mealKey}`);
    if (isChecked) card.classList.add('completed');
    else card.classList.remove('completed');
  });

  ['workout', 'water', 'healthyFood', 'sleep'].forEach(habitKey => {
    const isChecked = todayLog.habits[habitKey] || false;
    document.getElementById(`chk-habit-${habitKey}`).checked = isChecked;
    const card = document.getElementById(`habit-card-${habitKey}`);
    if (isChecked) card.classList.add('active');
    else card.classList.remove('active');
  });
}

/**
 * Daily Trackers Handlers
 */
function updateWaterCount(delta) {
  const todayLog = StorageManager.getTodayLog();
  todayLog.water = Math.max(0, todayLog.water + delta);
  if (todayLog.water >= todayLog.targetWater) {
    todayLog.habits.water = true;
  } else {
    todayLog.habits.water = false;
  }

  StorageManager.saveDailyLog(StorageManager.getTodayDateString(), todayLog);
  loadDashboardData();
}

function toggleMealCheck(mealKey, isChecked) {
  const todayLog = StorageManager.getTodayLog();
  todayLog.meals[mealKey] = isChecked;
  StorageManager.saveDailyLog(StorageManager.getTodayDateString(), todayLog);
  loadDashboardData();
}

function toggleHabitCheck(habitKey, isChecked) {
  const todayLog = StorageManager.getTodayLog();
  todayLog.habits[habitKey] = isChecked;
  if (habitKey === 'workout') {
    todayLog.workoutCompleted = isChecked;
  }
  StorageManager.saveDailyLog(StorageManager.getTodayDateString(), todayLog);
  loadDashboardData();
}

/**
 * Workout View Renderer
 */
function loadWorkoutView() {
  const goal = StorageManager.getGoal() || 'Lose Weight';
  const plan = AppData.workoutPlans[goal] || AppData.workoutPlans['Lose Weight'];
  const todayLog = StorageManager.getTodayLog();

  document.getElementById('workout-plan-title').innerText = `${goal} Workout Plan`;
  document.getElementById('workout-plan-desc').innerText = plan.description;
  document.getElementById('workout-level-badge').innerText = plan.level;

  const container = document.getElementById('workout-exercises-list');
  container.innerHTML = '';

  plan.exercises.forEach(ex => {
    const card = document.createElement('div');
    card.className = 'col-6';
    card.innerHTML = `
      <div class="glass-card stat-card">
        <div class="stat-icon">${ex.icon}</div>
        <div class="stat-info" style="flex: 1;">
          <h4>${ex.name}</h4>
          <div style="font-size: 0.9rem; color: var(--primary); font-weight: 700;">${ex.sets} × ${ex.reps}</div>
        </div>
      </div>
    `;
    container.appendChild(card);
  });

  const btn = document.getElementById('btn-complete-workout');
  if (todayLog.workoutCompleted) {
    btn.innerText = 'Workout Completed Today! 🔥';
    btn.style.background = 'var(--bg-card)';
    btn.style.color = 'var(--primary)';
    btn.style.border = '1px solid var(--primary)';
  } else {
    btn.innerText = "Complete Today's Workout & Increase Streak 🔥";
    btn.style.background = 'linear-gradient(135deg, var(--primary) 0%, #059669 100%)';
    btn.style.color = '#000';
  }
}

function markTodayWorkoutComplete() {
  const todayLog = StorageManager.getTodayLog();
  todayLog.workoutCompleted = true;
  todayLog.habits.workout = true;
  StorageManager.saveDailyLog(StorageManager.getTodayDateString(), todayLog);
  StorageManager.updateStreakLogic();

  alert('🎉 Workout Completed! Your streak has been updated!');
  loadWorkoutView();
  loadDashboardData();
}

/**
 * Progress View Renderer
 */
function loadProgressView() {
  const profile = StorageManager.getProfile() || { weight: 70 };
  const history = StorageManager.getProgress();
  const streak = StorageManager.getStreak();
  const allLogs = StorageManager.getAllDailyLogs();

  document.getElementById('prog-stat-weight').innerText = `${profile.weight} kg`;
  document.getElementById('prog-stat-workouts').innerText = `${Object.values(allLogs).filter(l => l.workoutCompleted).length + 5} Sessions`;
  document.getElementById('prog-stat-avgwater').innerText = `7.2 Glasses`;
  document.getElementById('prog-stat-beststreak').innerText = `${streak.highestStreak || 7} Days`;

  const chartContainer = document.getElementById('chart-weight-bars');
  chartContainer.innerHTML = '';

  const values = history.map(item => item.weight);
  const minWeight = Math.min(...values) - 0.5;
  const maxWeight = Math.max(...values) + 0.5;
  const width = 640;
  const height = 240;
  const padding = 36;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const points = values.map((value, index) => {
    const x = padding + (index / (values.length - 1 || 1)) * chartWidth;
    const y = padding + chartHeight - ((value - minWeight) / (maxWeight - minWeight || 1)) * chartHeight;
    return { x, y, value };
  });

  const linePath = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - padding} L ${points[0].x.toFixed(1)} ${height - padding} Z`;

  chartContainer.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="280" role="img" aria-label="Weight trend chart">
      <defs>
        <linearGradient id="weightTrendFill" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="rgba(0,242,254,0.35)" />
          <stop offset="100%" stop-color="rgba(0,242,254,0.02)" />
        </linearGradient>
      </defs>
      <line x1="${padding}" y1="${height - padding}" x2="${width - padding}" y2="${height - padding}" stroke="rgba(255,255,255,0.16)" stroke-width="1" />
      <line x1="${padding}" y1="${padding}" x2="${padding}" y2="${height - padding}" stroke="rgba(255,255,255,0.16)" stroke-width="1" />
      <path d="${areaPath}" fill="url(#weightTrendFill)"></path>
      <path d="${linePath}" fill="none" stroke="var(--primary)" stroke-width="3" stroke-linecap="round"></path>
      ${points.map(point => `
        <circle cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="5.5" fill="var(--cyan)"></circle>
      `).join('')}
      ${points.map(point => `
        <text x="${point.x.toFixed(1)}" y="${height - 10}" text-anchor="middle" fill="var(--text-muted)" font-size="11">${point.value.toFixed(1)}</text>
      `).join('')}
    </svg>
  `;
}

/**
 * PulseBot Chatbot Handler
 */
function sendChatPrompt(category) {
  const responses = AppData.chatbotResponses[category];
  const responseText = responses[Math.floor(Math.random() * responses.length)];

  const container = document.getElementById('chat-messages-container');
  
  const userBubble = document.createElement('div');
  userBubble.className = 'chat-bubble user';
  userBubble.innerText = category.toUpperCase() + ' TIPS';
  container.appendChild(userBubble);

  setTimeout(() => {
    const botBubble = document.createElement('div');
    botBubble.className = 'chat-bubble bot';
    botBubble.innerHTML = responseText;
    container.appendChild(botBubble);
    container.scrollTop = container.scrollHeight;
  }, 400);
}

function sendCustomChatMessage(event) {
  event.preventDefault();
  const input = document.getElementById('chat-input');
  const message = input.value.trim();
  if (!message) return;

  const container = document.getElementById('chat-messages-container');

  const userBubble = document.createElement('div');
  userBubble.className = 'chat-bubble user';
  userBubble.innerText = message;
  container.appendChild(userBubble);

  const lowerMessage = message.toLowerCase();
  let responseText = '💡 I can help with workouts, meals, hydration, or motivation. Try asking something like “give me a workout plan” or “remind me to drink water.”';

  if (lowerMessage.includes('workout') || lowerMessage.includes('exercise') || lowerMessage.includes('train')) {
    responseText = AppData.chatbotResponses.workout[Math.floor(Math.random() * AppData.chatbotResponses.workout.length)];
  } else if (lowerMessage.includes('diet') || lowerMessage.includes('meal') || lowerMessage.includes('food') || lowerMessage.includes('protein')) {
    responseText = AppData.chatbotResponses.diet[Math.floor(Math.random() * AppData.chatbotResponses.diet.length)];
  } else if (lowerMessage.includes('water') || lowerMessage.includes('hydration') || lowerMessage.includes('drink')) {
    responseText = AppData.chatbotResponses.water[Math.floor(Math.random() * AppData.chatbotResponses.water.length)];
  } else if (lowerMessage.includes('motivation') || lowerMessage.includes('motivate') || lowerMessage.includes('inspire') || lowerMessage.includes('focus')) {
    responseText = AppData.chatbotResponses.motivation[Math.floor(Math.random() * AppData.chatbotResponses.motivation.length)];
  }

  setTimeout(() => {
    const botBubble = document.createElement('div');
    botBubble.className = 'chat-bubble bot';
    botBubble.innerHTML = responseText;
    container.appendChild(botBubble);
    container.scrollTop = container.scrollHeight;
  }, 400);

  input.value = '';
  input.focus();
}

/**
 * Profile & Settings View
 */
function loadProfileView() {
  const user = StorageManager.getUser() || {};
  const profile = StorageManager.getProfile() || {};
  const metrics = StorageManager.getMetrics() || {};

  document.getElementById('prof-name').innerText = user.name || 'Alex Student';
  document.getElementById('prof-email').innerText = user.email || 'student@edu.com';
  document.getElementById('prof-age').innerText = `${profile.age || 22} yrs`;
  document.getElementById('prof-gender').innerText = profile.gender || 'Male';
  document.getElementById('prof-height').innerText = `${profile.height || 175} cm`;
  document.getElementById('prof-weight').innerText = `${profile.weight || 70} kg`;
  document.getElementById('prof-bmi').innerText = metrics.bmi || '22.9';
  document.getElementById('prof-calories').innerText = `${(metrics.calories || 2200).toLocaleString()} kcal`;
}

function openEditProfileModal() {
  const profile = StorageManager.getProfile() || {};
  document.getElementById('edit-age').value = profile.age || 22;
  document.getElementById('edit-height').value = profile.height || 175;
  document.getElementById('edit-weight').value = profile.weight || 70;
  document.getElementById('modal-edit-profile').classList.add('active');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
}

function handleSaveEditProfile(event) {
  event.preventDefault();
  const profile = StorageManager.getProfile() || {};
  profile.age = parseInt(document.getElementById('edit-age').value);
  profile.height = parseFloat(document.getElementById('edit-height').value);
  profile.weight = parseFloat(document.getElementById('edit-weight').value);

  StorageManager.saveProfile(profile);
  calculateAndSaveHealthMetrics();
  closeModal('modal-edit-profile');
  loadProfileView();
  loadDashboardData();
  alert('Profile details updated and metrics recalculated!');
}

function openChangeGoalModal() {
  showScreen('goal-selection-screen');
}

function confirmResetData() {
  if (confirm('Are you sure you want to reset all fitness data? This will clear local storage and start fresh.')) {
    StorageManager.resetAllData();
    alert('All data reset successfully!');
    location.reload();
  }
}

function handleLogout() {
  StorageManager.resetAllData();
  if (window.firebase && firebase.auth) {
    try {
      firebase.auth().signOut();
    } catch (error) {
      console.warn('Firebase sign-out warning:', error);
    }
  }
  window.location.href = 'index.html';
}
