import { View, Text, ScrollView } from 'react-native';
import { useTaskStore } from '@/hooks/useTaskStore';
import { useTranslation } from 'react-i18next';

export default function DashboardScreen() {
  const { t } = useTranslation();
  const { tasks, userXP, userLevel, dailyStreak } = useTaskStore();

  // Gamification calcs
  const xpNeeded = userLevel * 100;
  const xpProgress = Math.min((userXP / xpNeeded) * 100, 100);

  // Calculate stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
  
  const ongoingTasks = tasks.filter(t => t.status === 'ongoing').length;
  const failedTasks = tasks.filter(t => t.status === 'failed' || t.status === 'suspended').length;
  const notStartedTasks = tasks.filter(t => t.status === 'not started').length;

  // Calculate Real Weekly Data (Last 7 Days)
  const today = new Date();
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(today.getDate() - (6 - i));
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const weeklyData = last7Days.map(date => {
    const startOfDay = date.getTime();
    const endOfDay = startOfDay + 24 * 60 * 60 * 1000;
    
    const completedThatDay = tasks.filter(t => 
      t.status === 'completed' && t.completedAt && t.completedAt >= startOfDay && t.completedAt < endOfDay
    ).length;

    // We only need the short weekday name
    const label = date.toLocaleDateString('en-US', { weekday: 'short' });
    
    return { label, completed: completedThatDay };
  });

  const maxCompleted = Math.max(...weeklyData.map(d => d.completed));
  // Default max to at least 1 so the graph doesn't look empty when maxCompleted is 0
  const maxAxis = maxCompleted > 0 ? maxCompleted : 5;

  return (
    <ScrollView className="flex-1 bg-background-light dark:bg-background-dark pt-12 px-6">
      <View className="flex-row items-center justify-between mb-6">
        <Text className="text-3xl font-bold text-text-light dark:text-text-dark">{t('dashboard')}</Text>
        
        {/* Streak Badge */}
        <View className="flex-row items-center bg-orange-100 dark:bg-orange-900/30 px-3 py-1.5 rounded-full border border-orange-200 dark:border-orange-800">
          <Text className="text-lg mr-1">🔥</Text>
          <Text className="text-orange-600 dark:text-orange-400 font-bold">{dailyStreak} Days</Text>
        </View>
      </View>

      {/* Level & XP Card */}
      <View className="bg-surface-light dark:bg-surface-dark p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 mb-8">
        <View className="flex-row justify-between items-end mb-3">
          <View>
            <Text className="text-sm font-bold text-slate-400 uppercase tracking-wider">Current Level</Text>
            <Text className="text-3xl font-bold text-primary">Lvl {userLevel}</Text>
          </View>
          <Text className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {userXP} / {xpNeeded} XP
          </Text>
        </View>
        
        {/* Progress Bar */}
        <View className="h-3 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <View 
            className="h-full bg-primary" 
            style={{ width: `${xpProgress}%` }}
          />
        </View>
        <Text className="text-xs text-slate-400 mt-2 text-center">
          Complete high priority tasks to level up faster!
        </Text>
      </View>

      {/* Expanded Stats Grid */}
      <View className="flex-row flex-wrap justify-between mb-8">
        {/* Row 1 */}
        <View className="bg-surface-light dark:bg-surface-dark p-6 rounded-2xl w-[48%] shadow-sm border border-slate-100 dark:border-slate-800 mb-4">
          <Text className="text-4xl font-bold text-primary mb-2">{totalTasks}</Text>
          <Text className="text-slate-500 dark:text-slate-400 font-medium">{t('totalTasks')}</Text>
        </View>
        <View className="bg-surface-light dark:bg-surface-dark p-6 rounded-2xl w-[48%] shadow-sm border border-slate-100 dark:border-slate-800 mb-4">
          <Text className="text-4xl font-bold text-green-500 mb-2">{completionRate}%</Text>
          <Text className="text-slate-500 dark:text-slate-400 font-medium">{t('completionRate')}</Text>
        </View>
        
        {/* Row 2 */}
        <View className="bg-surface-light dark:bg-surface-dark p-6 rounded-2xl w-[31%] shadow-sm border border-slate-100 dark:border-slate-800 mb-4">
          <Text className="text-2xl font-bold text-blue-500 mb-2">{ongoingTasks}</Text>
          <Text className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t('ongoing')}</Text>
        </View>
        <View className="bg-surface-light dark:bg-surface-dark p-6 rounded-2xl w-[31%] shadow-sm border border-slate-100 dark:border-slate-800 mb-4">
          <Text className="text-2xl font-bold text-slate-500 mb-2">{notStartedTasks}</Text>
          <Text className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t('notStarted')}</Text>
        </View>
        <View className="bg-surface-light dark:bg-surface-dark p-6 rounded-2xl w-[31%] shadow-sm border border-slate-100 dark:border-slate-800 mb-4">
          <Text className="text-2xl font-bold text-red-500 mb-2">{failedTasks}</Text>
          <Text className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t('failed') || 'Failed'}</Text>
        </View>
      </View>

      {/* Real Weekly Velocity Chart */}
      <View className="bg-surface-light dark:bg-surface-dark p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 mb-8">
        <Text className="text-xl font-bold text-text-light dark:text-text-dark mb-6">
          {t('weeklyVelocity')}
        </Text>
        <View className="flex-row justify-between items-end h-40">
          {weeklyData.map((data, index) => {
            const heightPixels = Math.round((data.completed / maxAxis) * 160);
            return (
              <View key={`${data.label}-${index}`} className="items-center flex-1 mx-1">
                <View className="w-full bg-slate-100 dark:bg-slate-700 rounded-t-lg overflow-hidden h-full justify-end">
                  <View 
                    style={{ 
                      height: heightPixels,
                      width: '100%',
                      backgroundColor: '#6366f1',
                      borderTopLeftRadius: 8,
                      borderTopRightRadius: 8
                    }} 
                  />
                </View>
                <Text className="text-xs text-slate-500 mt-2" numberOfLines={1}>{t(data.label.toLowerCase()) || data.label}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <View className="h-10" />
    </ScrollView>
  );
}
