import { View, Text, TouchableOpacity, ScrollView, Switch, Modal, Pressable, Image, Alert, Linking } from 'react-native';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useTaskStore } from '@/hooks/useTaskStore';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useColorScheme } from 'nativewind';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';

export default function ProfileScreen() {
  const { user, logout, localPhotoURL, updateProfilePhoto, loadLocalPhoto, sendPasswordReset, deleteAccount } = useAuthStore();
  const { notificationsEnabled, toggleNotifications, loadNotificationPreferences } = useTaskStore();
  const { t, i18n } = useTranslation();
  const { colorScheme, setColorScheme } = useColorScheme();
  const [showLangModal, setShowLangModal] = useState(false);

  useEffect(() => {
    loadLocalPhoto();
    loadNotificationPreferences();
  }, [loadLocalPhoto, loadNotificationPreferences]);

  const handleLogout = async () => {
    await logout();
  };

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    setShowLangModal(false);
  };

  const toggleTheme = (value: boolean) => {
    setColorScheme(value ? 'dark' : 'light');
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      updateProfilePhoto(result.assets[0].uri);
    }
  };

  const testNotification = async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Test Notification 📋",
        body: "You didn't start project task. Would you like to start?",
      },
      trigger: null,
    });
  };

  const handleChangePassword = async () => {
    try {
      await sendPasswordReset();
      Alert.alert(
        t('changePassword'),
        "A password reset email has been sent to your registered email address."
      );
    } catch (error) {
      Alert.alert("Error", "Could not send password reset email. Please try again.");
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      t('deleteAccount'),
      "Are you sure you want to delete your account? This action cannot be undone and will erase all your data.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAccount();
            } catch (error) {
              Alert.alert("Error", "Could not delete account. You may need to log out and log back in to verify your identity before deleting.");
            }
          }
        }
      ]
    );
  };

  const handleContactUs = () => {
    Linking.openURL('mailto:support@isjobdone.app?subject=Support Request');
  };

  return (
    <ScrollView className="flex-1 bg-background-light dark:bg-background-dark pt-12 px-6">
      <Text className="text-3xl font-bold text-text-light dark:text-text-dark mb-8">{t('profile')}</Text>

      {/* User Info */}
      <View className="items-center mb-8">
        <View className="relative mb-4">
          {localPhotoURL ? (
            <Image 
              source={{ uri: localPhotoURL }} 
              className="w-24 h-24 rounded-full border border-slate-200 dark:border-slate-800"
              resizeMode="cover"
            />
          ) : (
            <View className="w-24 h-24 bg-primary rounded-full items-center justify-center">
              <Text className="text-white text-3xl font-bold">
                {user?.email ? user.email.charAt(0).toUpperCase() : 'U'}
              </Text>
            </View>
          )}
          
          <TouchableOpacity 
            className="absolute bottom-0 right-0 bg-white dark:bg-slate-800 p-2 rounded-full border border-slate-200 dark:border-slate-700 shadow-sm"
            onPress={pickImage}
          >
            <MaterialIcons name="edit" size={16} color="#6366f1" />
          </TouchableOpacity>
        </View>
        <Text className="text-xl font-bold text-text-light dark:text-text-dark">{user?.email || 'User'}</Text>
      </View>

      {/* Preferences Section */}
      <View className="bg-surface-light dark:bg-surface-dark rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 mb-6">
        <Text className="text-sm font-bold text-slate-400 mb-2 px-2 uppercase tracking-wider">{t('preferences') || 'Preferences'}</Text>
        
        {/* Theme Selector */}
        <View className="flex-row items-center justify-between py-3 px-2 border-b border-slate-100 dark:border-slate-800">
          <View className="flex-row items-center">
            <MaterialIcons name="dark-mode" size={24} color="#94a3b8" />
            <Text className="text-text-light dark:text-text-dark text-lg ml-4">{t('darkMode')}</Text>
          </View>
          <Switch 
            value={colorScheme === 'dark'} 
            onValueChange={toggleTheme} 
          />
        </View>

        {/* Task Reminders */}
        <View className="flex-row items-center justify-between py-3 px-2 border-b border-slate-100 dark:border-slate-800">
          <View className="flex-row items-center">
            <MaterialIcons name="notifications" size={24} color="#94a3b8" />
            <Text className="text-text-light dark:text-text-dark text-lg ml-4">{t('taskReminders') || 'Task Reminders'}</Text>
          </View>
          <Switch 
            value={notificationsEnabled} 
            onValueChange={toggleNotifications} 
          />
        </View>

        {/* Language Selector */}
        <TouchableOpacity 
          className="flex-row items-center justify-between py-4 px-2"
          onPress={() => setShowLangModal(true)}
        >
          <View className="flex-row items-center">
            <MaterialIcons name="language" size={24} color="#94a3b8" />
            <Text className="text-text-light dark:text-text-dark text-lg ml-4">{t('language')}</Text>
          </View>
          <View className="flex-row items-center">
            <Text className="text-primary font-medium mr-2">
              {i18n.language === 'tr' ? 'Türkçe' : 'English'}
            </Text>
            <MaterialIcons name="chevron-right" size={24} color="#94a3b8" />
          </View>
        </TouchableOpacity>
      </View>

      {/* Account Section */}
      <View className="bg-surface-light dark:bg-surface-dark rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 mb-6">
        <Text className="text-sm font-bold text-slate-400 mb-2 px-2 uppercase tracking-wider">{t('account') || 'Account'}</Text>

        {/* Change Password */}
        <TouchableOpacity 
          className="flex-row items-center justify-between py-4 px-2 border-b border-slate-100 dark:border-slate-800"
          onPress={handleChangePassword}
        >
          <View className="flex-row items-center">
            <MaterialIcons name="lock-outline" size={24} color="#94a3b8" />
            <Text className="text-text-light dark:text-text-dark text-lg ml-4">{t('changePassword') || 'Change Password'}</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#94a3b8" />
        </TouchableOpacity>

        {/* Delete Account */}
        <TouchableOpacity 
          className="flex-row items-center justify-between py-4 px-2"
          onPress={handleDeleteAccount}
        >
          <View className="flex-row items-center">
            <MaterialIcons name="person-remove" size={24} color="#ef4444" />
            <Text className="text-red-500 font-bold text-lg ml-4">{t('deleteAccount') || 'Delete Account'}</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#94a3b8" />
        </TouchableOpacity>
      </View>

      {/* Support Section */}
      <View className="bg-surface-light dark:bg-surface-dark rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 mb-8">
        <Text className="text-sm font-bold text-slate-400 mb-2 px-2 uppercase tracking-wider">{t('support') || 'Support'}</Text>

        {/* Contact Us */}
        <TouchableOpacity 
          className="flex-row items-center justify-between py-4 px-2 border-b border-slate-100 dark:border-slate-800"
          onPress={handleContactUs}
        >
          <View className="flex-row items-center">
            <MaterialIcons name="mail-outline" size={24} color="#94a3b8" />
            <Text className="text-text-light dark:text-text-dark text-lg ml-4">{t('contactUs') || 'Contact Us'}</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#94a3b8" />
        </TouchableOpacity>

        {/* Test Notification Button */}
        <TouchableOpacity 
          className="flex-row items-center justify-between py-4 px-2"
          onPress={testNotification}
        >
          <View className="flex-row items-center">
            <MaterialIcons name="notifications-active" size={24} color="#94a3b8" />
            <Text className="text-text-light dark:text-text-dark text-lg ml-4">{t('testNotification') || 'Test Notification'}</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#94a3b8" />
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <TouchableOpacity 
        className="flex-row items-center justify-center bg-red-100 dark:bg-red-900/30 rounded-xl py-4 mb-6"
        onPress={handleLogout}
      >
        <MaterialIcons name="logout" size={24} color="#ef4444" />
        <Text className="text-red-500 font-bold text-lg ml-2">{t('logout')}</Text>
      </TouchableOpacity>
      
      {/* App Version */}
      <Text className="text-center text-slate-400 font-medium mb-10">
        {t('appVersion') || 'App Version'} 1.0.0
      </Text>

      {/* Language Selection Modal */}
      <Modal
        visible={showLangModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLangModal(false)}
      >
        <Pressable 
          className="flex-1 bg-black/50 justify-center items-center"
          onPress={() => setShowLangModal(false)}
        >
          <View className="bg-surface-light dark:bg-surface-dark w-[80%] rounded-2xl p-6 shadow-lg">
            <Text className="text-xl font-bold text-text-light dark:text-text-dark mb-4">
              {t('language')}
            </Text>
            
            <TouchableOpacity 
              className={`p-4 rounded-xl mb-3 flex-row items-center justify-between ${i18n.language === 'en' ? 'bg-primary/10' : 'bg-slate-100 dark:bg-slate-800'}`}
              onPress={() => changeLanguage('en')}
            >
              <Text className={`font-medium text-lg ${i18n.language === 'en' ? 'text-primary' : 'text-slate-700 dark:text-slate-300'}`}>
                English
              </Text>
              {i18n.language === 'en' && <MaterialIcons name="check" size={24} color="#6366f1" />}
            </TouchableOpacity>

            <TouchableOpacity 
              className={`p-4 rounded-xl flex-row items-center justify-between ${i18n.language === 'tr' ? 'bg-primary/10' : 'bg-slate-100 dark:bg-slate-800'}`}
              onPress={() => changeLanguage('tr')}
            >
              <Text className={`font-medium text-lg ${i18n.language === 'tr' ? 'text-primary' : 'text-slate-700 dark:text-slate-300'}`}>
                Türkçe
              </Text>
              {i18n.language === 'tr' && <MaterialIcons name="check" size={24} color="#6366f1" />}
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}
