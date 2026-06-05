import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useTaskStore } from '@/hooks/useTaskStore';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const tasks = useTaskStore(state => state.tasks);
  
  const completedTasksCount = tasks.filter(t => t.status === 'completed').length;
  const totalTasksCount = tasks.length;
  const progressPercentage = totalTasksCount === 0 ? 0 : Math.round((completedTasksCount / totalTasksCount) * 100);

  const ongoingTasks = tasks.filter(t => t.status === 'ongoing');

  return (
    <ScrollView className="flex-1 bg-background-light dark:bg-background-dark pt-12 px-6">
      <Text className="text-3xl font-bold text-text-light dark:text-text-dark mb-2">{t('hello')}</Text>
      <Text className="text-xl text-slate-500 dark:text-slate-400 mb-8">{t('letsGetThingsDone')}</Text>

      {/* Metrics Card */}
      <View className="bg-primary rounded-2xl p-6 mb-8 shadow-sm">
        <Text className="text-white text-lg font-medium mb-4">{t('dailyProgression')}</Text>
        <View className="flex-row items-end mb-2">
          <Text className="text-white text-4xl font-bold">{progressPercentage}%</Text>
          <Text className="text-blue-100 ml-2 mb-1">{t('completed')}</Text>
        </View>
        <View className="h-2 bg-blue-400 rounded-full overflow-hidden">
          <View className="h-full bg-white rounded-full" style={{ width: `${progressPercentage}%` }} />
        </View>
      </View>

      {/* Ongoing Tasks */}
      <Text className="text-xl font-bold text-text-light dark:text-text-dark mb-4">{t('ongoingTasks')}</Text>
      {ongoingTasks.length === 0 ? (
        <View className="bg-surface-light dark:bg-surface-dark p-6 rounded-2xl border border-slate-200 dark:border-slate-800 items-center shadow-sm">
          <Text className="text-slate-500 dark:text-slate-400 mb-4 text-center">
            {t('noOngoingTasks')}
          </Text>
          <TouchableOpacity 
            className="bg-primary px-6 py-3 rounded-full"
            onPress={() => router.push('/add-task')}
          >
            <Text className="text-white font-bold">{t('addTask')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        ongoingTasks.map(task => (
          <View key={task.id} className="bg-surface-light dark:bg-surface-dark p-4 rounded-xl mb-3 border-l-4 border-indigo-500 shadow-sm">
            <Text className="text-lg font-medium text-text-light dark:text-text-dark">{task.name}</Text>
            <Text className="text-sm text-slate-500 mt-1 capitalize">{t(task.label.toLowerCase())}</Text>
          </View>
        ))
      )}
      <View className="h-10" />
    </ScrollView>
  );
}
