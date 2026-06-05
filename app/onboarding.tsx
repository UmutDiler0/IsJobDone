import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/hooks/useAuthStore';

export default function OnboardingScreen() {
  const router = useRouter();
  const setFirstLaunchCompleted = useAuthStore(state => state.setFirstLaunchCompleted);

  const handleFinish = async () => {
    await setFirstLaunchCompleted();
    router.replace('/(auth)/login');
  };

  return (
    <View className="flex-1 items-center justify-center bg-background-light dark:bg-background-dark">
      <Text className="text-3xl font-bold text-text-light dark:text-text-dark mb-4">Welcome to IsJobDone</Text>
      <Text className="text-lg text-text-light dark:text-text-dark mb-8 text-center px-6">The ultimate task management tool to boost your productivity.</Text>
      <TouchableOpacity 
        className="bg-primary rounded-full px-8 py-4"
        onPress={handleFinish}
      >
        <Text className="text-white font-semibold text-lg">Get Started</Text>
      </TouchableOpacity>
    </View>
  );
}
