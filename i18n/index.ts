import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORE_LANGUAGE_KEY = 'settings.lang';

const resources = {
  en: {
    translation: {
      hello: "Hello,",
      letsGetThingsDone: "Let's get things done!",
      dailyProgression: "Daily Progression",
      completed: "completed",
      ongoingTasks: "Ongoing Tasks",
      noOngoingTasks: "You don't have any ongoing tasks. Ready to tackle something new?",
      addTask: "Add a Task",
      taskLedger: "Task Ledger",
      searchTasks: "Search tasks...",
      noTasksFound: "No tasks found.",
      newTask: "New Task",
      editTask: "Edit Task",
      taskName: "Task Name",
      taskNamePlaceholder: "e.g. Finish Math Homework",
      description: "Description",
      descriptionPlaceholder: "Add task details or notes (optional)",
      label: "Label",
      status: "Status",
      saveTask: "Save Task",
      updateTask: "Update Task",
      dashboard: "Dashboard",
      totalTasks: "Total Tasks",
      completionRate: "Completion Rate",
      weeklyVelocity: "Weekly Velocity",
      dailyVelocity: "Daily Velocity",
      monthlyVelocity: "Monthly Velocity",
      profile: "Profile",
      settings: "Settings",
      preferences: "Preferences",
      account: "Account",
      support: "Support",
      taskReminders: "Task Reminders",
      changePassword: "Change Password",
      deleteAccount: "Delete Account",
      contactUs: "Contact Us",
      appVersion: "App Version",
      testNotification: "Test Notification",
      darkMode: "Dark Mode",
      theme: "Theme",
      language: "Language",
      logout: "Log Out",
      all: "All",
      notStarted: "Not Started",
      ongoing: "Ongoing",
      suspended: "Suspended",
      failed: "Failed",
      school: "School",
      job: "Job",
      daily: "Daily",
      other: "Other"
    }
  },
  tr: {
    translation: {
      hello: "Merhaba,",
      letsGetThingsDone: "Hadi işleri halledelim!",
      dailyProgression: "Günlük İlerleme",
      completed: "tamamlandı",
      ongoingTasks: "Devam Eden Görevler",
      noOngoingTasks: "Devam eden göreviniz yok. Yeni bir şeyler yapmaya hazır mısınız?",
      addTask: "Görev Ekle",
      taskLedger: "Görev Defteri",
      searchTasks: "Görevlerde ara...",
      noTasksFound: "Görev bulunamadı.",
      newTask: "Yeni Görev",
      editTask: "Görevi Düzenle",
      taskName: "Görev Adı",
      taskNamePlaceholder: "Örn: Matematik Ödevini Bitir",
      description: "Açıklama",
      descriptionPlaceholder: "Görev detaylarını veya notlarını ekle (isteğe bağlı)",
      label: "Etiket",
      status: "Durum",
      saveTask: "Görevi Kaydet",
      updateTask: "Görevi Güncelle",
      dashboard: "Panel",
      totalTasks: "Toplam Görev",
      completionRate: "Tamamlama Oranı",
      weeklyVelocity: "Haftalık Hız",
      dailyVelocity: "Günlük Hız",
      monthlyVelocity: "Aylık Hız",
      profile: "Profil",
      settings: "Ayarlar",
      preferences: "Tercihler",
      account: "Hesap",
      support: "Destek",
      taskReminders: "Görev Hatırlatıcıları",
      changePassword: "Şifreyi Değiştir",
      deleteAccount: "Hesabı Sil",
      contactUs: "Bize Ulaşın",
      appVersion: "Uygulama Sürümü",
      testNotification: "Test Bildirimi",
      darkMode: "Karanlık Mod",
      theme: "Tema",
      language: "Dil",
      logout: "Çıkış Yap",
      all: "Tümü",
      notStarted: "Başlamadı",
      ongoing: "Devam Ediyor",
      suspended: "Askıya Alındı",
      failed: "Başarısız",
      school: "Okul",
      job: "İş",
      daily: "Günlük",
      other: "Diğer"
    }
  }
};

const languageDetectorPlugin = {
  type: 'languageDetector',
  async: true,
  init: () => {},
  detect: async function (callback: (lang: string) => void) {
    try {
      await AsyncStorage.getItem(STORE_LANGUAGE_KEY).then((language) => {
        if (language) {
          return callback(language);
        } else {
          return callback(Localization.getLocales()[0].languageCode ?? 'en');
        }
      });
    } catch (error) {
      console.log('Error reading language', error);
    }
  },
  cacheUserLanguage: async function (language: string) {
    try {
      await AsyncStorage.setItem(STORE_LANGUAGE_KEY, language);
    } catch (error) {
      console.log('Error caching language', error);
    }
  }
};

i18n
  .use(initReactI18next)
  .use(languageDetectorPlugin as any)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // react already safes from xss
    }
  });

export default i18n;
