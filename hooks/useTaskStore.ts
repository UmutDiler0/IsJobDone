import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  name: string;
  description?: string;
  subTasks?: SubTask[];
  status: 'not started' | 'ongoing' | 'completed' | 'suspended' | 'failed';
  label: 'School' | 'Job' | 'Daily' | string;
  priority: 'low' | 'medium' | 'high';
  createdAt: number;
  completedAt?: number;
}

interface TaskState {
  tasks: Task[];
  searchQuery: string;
  confettiTrigger: number;
  notificationsEnabled: boolean;
  
  // Gamification State
  userXP: number;
  userLevel: number;
  dailyStreak: number;
  lastActiveDate: string | null;
  showLevelUp: boolean;

  setSearchQuery: (query: string) => void;
  setTasks: (tasks: Task[]) => void;
  loadTasks: () => Promise<void>;
  saveTasks: (tasks: Task[]) => Promise<void>;
  addTask: (task: Task) => void;
  updateTaskStatus: (id: string, status: Task['status']) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  updateSubTask: (taskId: string, subTaskId: string, completed: boolean) => void;
  deleteTask: (id: string) => void;
  
  triggerConfetti: () => void;
  dismissLevelUp: () => void;
  syncNotifications: () => Promise<void>;
  toggleNotifications: (enabled: boolean) => Promise<void>;
  loadNotificationPreferences: () => Promise<void>;
  
  // Gamification Methods
  loadGamification: () => Promise<void>;
  awardXP: (amount: number) => Promise<void>;
  checkStreak: () => Promise<void>;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  searchQuery: '',
  confettiTrigger: 0,
  notificationsEnabled: true,
  
  userXP: 0,
  userLevel: 1,
  dailyStreak: 0,
  lastActiveDate: null,
  showLevelUp: false,

  setSearchQuery: (query) => set({ searchQuery: query }),
  setTasks: (tasks) => {
    set({ tasks });
    get().syncNotifications();
  },
  triggerConfetti: () => set((state) => ({ confettiTrigger: state.confettiTrigger + 1 })),
  dismissLevelUp: () => set({ showLevelUp: false }),

  loadTasks: async () => {
    try {
      const storedTasks = await AsyncStorage.getItem('tasks');
      if (storedTasks) {
        set({ tasks: JSON.parse(storedTasks) });
      }
    } catch (e) {
      console.warn("Failed to load tasks:", e);
    }
  },

  saveTasks: async (newTasks: Task[]) => {
    set({ tasks: newTasks });
    get().syncNotifications();
    try {
      await AsyncStorage.setItem('tasks', JSON.stringify(newTasks));
    } catch (e) {
      console.warn("Failed to save tasks:", e);
    }
  },
  
  loadNotificationPreferences: async () => {
    try {
      const val = await AsyncStorage.getItem('notificationsEnabled');
      if (val !== null) {
        set({ notificationsEnabled: val === 'true' });
      }
    } catch (e) {
      console.warn("Failed to load notification preference:", e);
    }
  },

  toggleNotifications: async (enabled: boolean) => {
    try {
      await AsyncStorage.setItem('notificationsEnabled', enabled.toString());
      set({ notificationsEnabled: enabled });
      get().syncNotifications();
    } catch (e) {
      console.warn("Failed to save notification preference:", e);
    }
  },

  syncNotifications: async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      
      if (!get().notificationsEnabled) return;

      const { tasks } = get();
      const hasUnfinished = tasks.some(t => t.status === 'not started' || t.status === 'ongoing');
      
      if (hasUnfinished) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: "Tasks Waiting! 📋",
            body: "You didn't start or finish some tasks. Would you like to start them?",
          },
          trigger: {
            hour: 9,
            minute: 0,
            repeats: true,
          },
        });
      }
    } catch (e) {
      console.warn("Notification sync error:", e);
    }
  },

  loadGamification: async () => {
    try {
      const xp = await AsyncStorage.getItem('userXP');
      const level = await AsyncStorage.getItem('userLevel');
      const streak = await AsyncStorage.getItem('dailyStreak');
      const lastDate = await AsyncStorage.getItem('lastActiveDate');
      
      set({
        userXP: xp ? parseInt(xp) : 0,
        userLevel: level ? parseInt(level) : 1,
        dailyStreak: streak ? parseInt(streak) : 0,
        lastActiveDate: lastDate,
      });

      get().checkStreak();
    } catch (e) {
      console.warn("Failed to load gamification:", e);
    }
  },

  checkStreak: async () => {
    const { lastActiveDate, dailyStreak } = get();
    const today = new Date().toDateString();

    if (lastActiveDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      if (lastActiveDate === yesterday.toDateString()) {
        // Logged in yesterday, increment streak
        const newStreak = dailyStreak + 1;
        set({ dailyStreak: newStreak, lastActiveDate: today });
        await AsyncStorage.setItem('dailyStreak', newStreak.toString());
      } else if (lastActiveDate !== null) {
        // Missed a day, reset streak
        set({ dailyStreak: 0, lastActiveDate: today });
        await AsyncStorage.setItem('dailyStreak', '0');
      } else {
        // First time
        set({ dailyStreak: 1, lastActiveDate: today });
        await AsyncStorage.setItem('dailyStreak', '1');
      }
      await AsyncStorage.setItem('lastActiveDate', today);
    }
  },

  awardXP: async (amount: number) => {
    const currentXP = get().userXP;
    const currentLevel = get().userLevel;
    
    let newXP = currentXP + amount;
    let newLevel = currentLevel;
    
    // Simple leveling formula: Level * 100 XP needed to level up
    const xpNeeded = currentLevel * 100;
    
    let leveledUp = false;
    if (newXP >= xpNeeded) {
      newLevel += 1;
      newXP -= xpNeeded;
      leveledUp = true;
    }

    set({ 
      userXP: newXP, 
      userLevel: newLevel,
      ...(leveledUp && { showLevelUp: true, confettiTrigger: get().confettiTrigger + 1 })
    });
    
    await AsyncStorage.setItem('userXP', newXP.toString());
    await AsyncStorage.setItem('userLevel', newLevel.toString());
  },

  addTask: async (task) => {
    const newTasks = [task, ...get().tasks];
    get().saveTasks(newTasks);
  },

  updateTaskStatus: async (id, status) => {
    const task = get().tasks.find(t => t.id === id);
    if (!task) return;

    const updates: Partial<Task> = { status };
    if (status === 'completed' && task.status !== 'completed') {
      updates.completedAt = Date.now();
      // Award XP based on priority
      let xpAward = 10;
      if (task.priority === 'medium') xpAward = 30;
      if (task.priority === 'high') xpAward = 50;
      get().awardXP(xpAward);
    }
    get().updateTask(id, updates);
  },

  updateTask: async (id, updates) => {
    const task = get().tasks.find(t => t.id === id);
    if (!task) return;
    
    // If completing the task manually through updateTask, ensure completedAt is set
    if (updates.status === 'completed' && !updates.completedAt && !task.completedAt) {
      updates.completedAt = Date.now();
      
      let xpAward = 10;
      if (task.priority === 'medium') xpAward = 30;
      if (task.priority === 'high') xpAward = 50;
      get().awardXP(xpAward);
    }

    const newTasks = get().tasks.map((t) => t.id === id ? { ...t, ...updates } : t);
    get().saveTasks(newTasks);
  },

  updateSubTask: async (taskId, subTaskId, completed) => {
    const task = get().tasks.find(t => t.id === taskId);
    if (!task || !task.subTasks) return;

    const updatedSubTasks = task.subTasks.map(st => 
      st.id === subTaskId ? { ...st, completed } : st
    );

    const newTasks = get().tasks.map((t) => t.id === taskId ? { ...t, subTasks: updatedSubTasks } : t);
    get().saveTasks(newTasks);
    
    if (completed) {
      get().awardXP(5); // 5 XP per subtask completed
    }
  },

  deleteTask: async (id) => {
    const newTasks = get().tasks.filter((t) => t.id !== id);
    get().saveTasks(newTasks);
  },
}));
