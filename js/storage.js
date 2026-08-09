/**
 * LocalStorage Data Management Engine for Fitness App
 */

const STORAGE_KEYS = {
  USER: 'fitness_user',
  PROFILE: 'fitness_profile',
  GOAL: 'fitness_goal',
  METRICS: 'fitness_metrics',
  PLAN: 'fitness_plan',
  DAILY_LOGS: 'fitness_daily_logs',
  STREAK: 'fitness_streak',
  PROGRESS: 'fitness_progress'
};

const StorageManager = {
  // Helper to format date as YYYY-MM-DD
  getTodayDateString() {
    const today = new Date();
    return today.toISOString().split('T')[0];
  },

  getYesterdayDateString() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
  },

  // User Auth
  getUser() {
    const data = localStorage.getItem(STORAGE_KEYS.USER);
    return data ? JSON.parse(data) : null;
  },

  saveUser(userData) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
  },

  // User Demographics Profile
  getProfile() {
    const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
    return data ? JSON.parse(data) : null;
  },

  saveProfile(profileData) {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profileData));
  },

  // Selected Goal
  getGoal() {
    return localStorage.getItem(STORAGE_KEYS.GOAL) || null;
  },

  saveGoal(goalStr) {
    localStorage.setItem(STORAGE_KEYS.GOAL, goalStr);
  },

  // Calculated Metrics (BMI & Calories)
  getMetrics() {
    const data = localStorage.getItem(STORAGE_KEYS.METRICS);
    return data ? JSON.parse(data) : null;
  },

  saveMetrics(metricsData) {
    localStorage.setItem(STORAGE_KEYS.METRICS, JSON.stringify(metricsData));
  },

  // Workout & Diet Plan Selection
  getPlan() {
    const data = localStorage.getItem(STORAGE_KEYS.PLAN);
    return data ? JSON.parse(data) : null;
  },

  savePlan(planData) {
    localStorage.setItem(STORAGE_KEYS.PLAN, JSON.stringify(planData));
  },

  // Daily Tracker Logs (keyed by YYYY-MM-DD)
  getAllDailyLogs() {
    const data = localStorage.getItem(STORAGE_KEYS.DAILY_LOGS);
    return data ? JSON.parse(data) : {};
  },

  getTodayLog() {
    const logs = this.getAllDailyLogs();
    const today = this.getTodayDateString();
    if (!logs[today]) {
      logs[today] = {
        water: 0,
        targetWater: 8,
        meals: {
          breakfast: false,
          lunch: false,
          dinner: false,
          snack: false
        },
        habits: {
          workout: false,
          water: false,
          healthyFood: false,
          sleep: false
        },
        workoutCompleted: false
      };
      this.saveDailyLog(today, logs[today]);
    }
    return logs[today];
  },

  saveDailyLog(dateStr, logData) {
    const logs = this.getAllDailyLogs();
    logs[dateStr] = logData;
    localStorage.setItem(STORAGE_KEYS.DAILY_LOGS, JSON.stringify(logs));
  },

  // Streak Engine
  getStreak() {
    const data = localStorage.getItem(STORAGE_KEYS.STREAK);
    return data ? JSON.parse(data) : { currentStreak: 0, lastCompletedDate: null, highestStreak: 0 };
  },

  saveStreak(streakData) {
    localStorage.setItem(STORAGE_KEYS.STREAK, JSON.stringify(streakData));
  },

  updateStreakLogic() {
    const today = this.getTodayDateString();
    const yesterday = this.getYesterdayDateString();
    const todayLog = this.getTodayLog();
    const streak = this.getStreak();

    // Condition for completing today's target: workout completed OR (water >= 4 AND 2 meals checked)
    const mealsDoneCount = Object.values(todayLog.meals).filter(Boolean).length;
    const isTodayCompleted = todayLog.workoutCompleted || (todayLog.water >= 4 && mealsDoneCount >= 2);

    if (isTodayCompleted) {
      if (streak.lastCompletedDate === today) {
        // Already updated today
        return streak;
      }

      if (streak.lastCompletedDate === yesterday) {
        // Consecutive day!
        streak.currentStreak += 1;
      } else {
        // New or reset streak
        streak.currentStreak = 1;
      }

      streak.lastCompletedDate = today;
      if (streak.currentStreak > streak.highestStreak) {
        streak.highestStreak = streak.currentStreak;
      }

      this.saveStreak(streak);
    }
    return streak;
  },

  // Progress Data History
  getProgress() {
    const data = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    if (!data) {
      // Default sample progress dataset for dynamic charts
      const defaultHistory = [
        { date: '2026-08-03', weight: 72.5, workouts: 1, water: 6 },
        { date: '2026-08-04', weight: 72.2, workouts: 1, water: 7 },
        { date: '2026-08-05', weight: 71.9, workouts: 0, water: 5 },
        { date: '2026-08-06', weight: 71.7, workouts: 1, water: 8 },
        { date: '2026-08-07', weight: 71.4, workouts: 1, water: 8 },
        { date: '2026-08-08', weight: 71.0, workouts: 1, water: 7 },
        { date: '2026-08-09', weight: 70.8, workouts: 1, water: 8 }
      ];
      localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(defaultHistory));
      return defaultHistory;
    }
    return JSON.parse(data);
  },

  saveProgress(progressList) {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progressList));
  },

  // Clear all app data
  resetAllData() {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  }
};
