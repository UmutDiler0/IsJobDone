

https://github.com/user-attachments/assets/43a92bb5-7574-45f0-b81c-b4833159e07a

# IsJobDone 🎯

IsJobDone is a highly engaging, offline-first productivity and task management app built with React Native and Expo. It transforms the mundane process of checking off to-do lists into a gamified experience, complete with XP tracking, level-ups, and daily streaks.

## 🚀 Features

- **Gamification Engine**: Earn XP for completing tasks, level up your profile, and maintain a daily login streak.
- **Smart Sub-Tasks**: Break complex tasks into manageable sub-tasks. Each sub-task completion grants bonus XP!
- **Priority-Based Rewards**: High, Medium, and Low priority tasks grant different amounts of XP.
- **100% Offline Capable**: All task data, stats, and preferences are stored locally on the device for zero-latency interactions and complete privacy.
- **Persistent Authentication**: Powered by Firebase Auth with React Native persistence to keep users logged in seamlessly.
- **Internationalization (i18n)**: Fully localized using `react-i18next`.
- **Beautiful UI**: Styled completely with NativeWind (TailwindCSS for React Native), featuring a seamless dark/light mode integration.
- **Local Notifications**: Automated reminders via `expo-notifications` if you have unfinished tasks.

---

## 🏗️ Architecture: MVVM (Model-View-ViewModel)

The application follows a modern React adaptation of the **MVVM architecture**:

- **Model**: Data structures and interfaces (e.g., `Task`, `SubTask`, `User`) define the shape of the data.
- **ViewModel (Zustand Stores)**: The core business logic resides in custom hooks (`useTaskStore`, `useAuthStore`). These stores act as the ViewModel—they manage the state, calculate gamification metrics (like XP thresholds and streak logic), interact with the local database (`AsyncStorage`), and expose clean methods to the UI.
- **View**: The UI layer built with Expo Router (inside the `app/` directory). The views simply observe the state from the ViewModel and trigger actions, completely decoupled from data-fetching or complex logic.

---

## 🛠️ Technology Stack

### Core
- **Framework**: [React Native](https://reactnative.dev/) & [Expo](https://expo.dev/)
- **Routing**: [Expo Router](https://docs.expo.dev/router/introduction/) (File-based routing)
- **Language**: TypeScript

### State Management & Architecture
- **Global State**: [Zustand](https://github.com/pmndrs/zustand)
- **Local Storage**: `@react-native-async-storage/async-storage` (Used as the primary offline database for tasks and stats)

### Styling & UI
- **Styling**: [NativeWind](https://www.nativewind.dev/) (Tailwind CSS for React Native)
- **Icons**: `@expo/vector-icons` (MaterialIcons)
- **Animations & Gestures**: `react-native-reanimated`, `react-native-gesture-handler`, `react-native-confetti-cannon`

### Backend Services (Firebase)
- **Authentication**: `firebase/auth` 
  - *Note*: Firebase is initialized using `getReactNativePersistence(AsyncStorage)` to ensure users stay logged in across app sessions without relying on browser-based persistence.
- *Firestore was initially used but deprecated in favor of a 100% offline local-storage approach to ensure maximum speed and privacy.*

### Utilities
- **Localization**: `react-i18next` & `i18next`
- **Notifications**: `expo-notifications`
- **Image Picking**: `expo-image-picker`

---

## 📂 Project Structure

```text
IsJobDone/
├── app/                      # Expo Router views (The "View" layer)
│   ├── (auth)/               # Authentication screens (Login, Register)
│   ├── (tabs)/               # Main bottom-tab screens (Tasks, Dashboard, Profile)
│   ├── _layout.tsx           # Global app layout, boot sequence, and Level-Up modal
│   ├── add-task.tsx          # Task creation/editing modal
│   └── onboarding.tsx        # First-launch welcome screen
├── hooks/                    # Business Logic (The "ViewModel" layer)
│   ├── useTaskStore.ts       # Manages Task CRUD, XP, Levels, and AsyncStorage
│   └── useAuthStore.ts       # Manages Firebase Auth state and user profiles
├── i18n/                     # Internationalization config and translation files
├── firebaseConfig.ts         # Firebase initialization and persistence setup
├── global.css                # NativeWind Tailwind entry point
├── tailwind.config.js        # Tailwind theme and custom color palette config
└── package.json              # Project dependencies and scripts
```

---

## 🚦 Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Firebase**:
   Open `firebaseConfig.ts` and replace the dummy configuration with your actual Firebase Project keys.

3. **Run the app**:
   ```bash
   npx expo start
   ```
   *Press `a` to open in Android emulator, or `i` for iOS simulator.*
