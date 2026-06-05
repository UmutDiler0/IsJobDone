import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth } from '../firebaseConfig';
import { signOut, User, sendPasswordResetEmail, deleteUser } from 'firebase/auth';

interface AuthState {
  isFirstLaunch: boolean | null;
  isAuthenticated: boolean;
  user: User | any | null; // Support mock or real user
  localPhotoURL: string | null;
  checkFirstLaunch: () => Promise<void>;
  setFirstLaunchCompleted: () => Promise<void>;
  setUser: (user: User | any | null) => void;
  logout: () => Promise<void>;
  updateProfilePhoto: (uri: string) => Promise<void>;
  loadLocalPhoto: () => Promise<void>;
  sendPasswordReset: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  listenToAuthChanges: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isFirstLaunch: null,
  isAuthenticated: false,
  user: null,
  localPhotoURL: null,

  listenToAuthChanges: () => {
    import('firebase/auth').then(({ onAuthStateChanged }) => {
      onAuthStateChanged(auth, (user) => {
        set({ user, isAuthenticated: !!user });
      });
    });
  },

  checkFirstLaunch: async () => {
    try {
      const hasLaunched = await AsyncStorage.getItem('hasLaunched');
      if (hasLaunched === null) {
        set({ isFirstLaunch: true });
      } else {
        set({ isFirstLaunch: false });
      }
    } catch (error) {
      set({ isFirstLaunch: false }); // safe fallback
    }
  },

  setFirstLaunchCompleted: async () => {
    try {
      await AsyncStorage.setItem('hasLaunched', 'true');
      set({ isFirstLaunch: false });
    } catch (error) {
      console.error('Failed to set first launch status', error);
    }
  },

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  updateProfilePhoto: async (uri: string) => {
    try {
      await AsyncStorage.setItem('localPhotoURL', uri);
      set({ localPhotoURL: uri });
    } catch (error) {
      console.error('Failed to save profile photo', error);
    }
  },

  loadLocalPhoto: async () => {
    try {
      const uri = await AsyncStorage.getItem('localPhotoURL');
      if (uri) {
        set({ localPhotoURL: uri });
      }
    } catch (error) {
      console.error('Failed to load local profile photo', error);
    }
  },

  sendPasswordReset: async () => {
    const user = get().user;
    if (user?.email && auth) {
      await sendPasswordResetEmail(auth, user.email);
    }
  },

  deleteAccount: async () => {
    const user = get().user;
    if (user && auth) {
      try {
        await deleteUser(auth.currentUser!);
        set({ user: null, isAuthenticated: false, localPhotoURL: null });
        await AsyncStorage.removeItem('localPhotoURL');
      } catch (error) {
        console.error('Failed to delete user:', error);
        throw error;
      }
    } else {
      // Mock user deletion
      set({ user: null, isAuthenticated: false, localPhotoURL: null });
      await AsyncStorage.removeItem('localPhotoURL');
    }
  },

  logout: async () => {
    try {
      await signOut(auth);
      set({ user: null, isAuthenticated: false, localPhotoURL: null });
      await AsyncStorage.removeItem('localPhotoURL');
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback for UI if firebase is not configured
      set({ user: null, isAuthenticated: false, localPhotoURL: null });
      await AsyncStorage.removeItem('localPhotoURL');
    }
  }
}));
