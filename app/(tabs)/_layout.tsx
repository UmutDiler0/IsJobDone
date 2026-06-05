import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useColorScheme, Modal, View, Text, TouchableOpacity } from 'react-native';
import { useTaskStore } from '@/hooks/useTaskStore';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { showLevelUp, dismissLevelUp, userLevel } = useTaskStore();

  return (
    <>
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#3b82f6', // primary blue
        tabBarStyle: {
          backgroundColor: isDark ? '#1e293b' : '#ffffff',
          borderTopColor: isDark ? '#334155' : '#e2e8f0',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <MaterialIcons name="home" size={28} color={color} />,
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: 'Tasks',
          tabBarIcon: ({ color }) => <MaterialIcons name="list-alt" size={28} color={color} />,
        }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color }) => <MaterialIcons name="analytics" size={28} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <MaterialIcons name="person" size={28} color={color} />,
        }}
      />
    </Tabs>
    
    {/* Global Level Up Modal */}
    <Modal
      visible={showLevelUp}
      transparent={true}
      animationType="fade"
      onRequestClose={dismissLevelUp}
    >
      <View className="flex-1 bg-black/60 justify-center items-center px-6">
        <View className="bg-surface-light dark:bg-surface-dark w-full rounded-3xl p-8 items-center shadow-2xl border border-slate-200 dark:border-slate-800">
          <View className="w-24 h-24 bg-amber-100 dark:bg-amber-900/30 rounded-full items-center justify-center mb-6">
            <Text className="text-5xl">🏆</Text>
          </View>
          
          <Text className="text-3xl font-extrabold text-text-light dark:text-text-dark mb-2 text-center">
            Level Up!
          </Text>
          <Text className="text-lg text-slate-500 dark:text-slate-400 mb-8 text-center">
            You've reached <Text className="font-bold text-primary">Level {userLevel}</Text>. Keep up the amazing work!
          </Text>
          
          <TouchableOpacity 
            onPress={dismissLevelUp}
            className="bg-primary w-full py-4 rounded-xl items-center"
          >
            <Text className="text-white font-bold text-lg">Awesome!</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
    </>
  );
}
