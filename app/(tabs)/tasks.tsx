import { View, Text, TextInput, TouchableOpacity, FlatList, ScrollView, Dimensions } from 'react-native';
import { useState } from 'react';
import { MaterialIcons } from '@expo/vector-icons';
import { useTaskStore, Task } from '@/hooks/useTaskStore';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Swipeable } from 'react-native-gesture-handler';
import ConfettiCannon from 'react-native-confetti-cannon';

const STATUS_FILTERS = ['all', 'notStarted', 'ongoing', 'completed', 'suspended', 'failed'];
const LABEL_FILTERS = ['all', 'school', 'job', 'daily', 'other'];

const { width } = Dimensions.get('window');

export default function TasksScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { tasks, updateTaskStatus, updateSubTask, deleteTask, searchQuery, setSearchQuery, confettiTrigger, triggerConfetti } = useTaskStore();
  
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [labelFilter, setLabelFilter] = useState<string>('all');

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    const mappedStatus = statusFilter === 'notStarted' ? 'not started' : statusFilter;
    const matchesStatus = statusFilter === 'all' || t.status === mappedStatus;
    
    const matchesLabel = labelFilter === 'all' || t.label.toLowerCase() === labelFilter.toLowerCase();
    
    return matchesSearch && matchesStatus && matchesLabel;
  });

  const handleComplete = (id: string, currentlyCompleted: boolean) => {
    if (!currentlyCompleted) {
      updateTaskStatus(id, 'completed');
      triggerConfetti();
    } else {
      updateTaskStatus(id, 'ongoing');
    }
  };

  const renderRightActions = (id: string) => {
    return (
      <TouchableOpacity 
        onPress={() => deleteTask(id)}
        className="bg-red-500 justify-center items-end px-6 rounded-xl mb-3 ml-2"
        style={{ width: 100 }}
      >
        <MaterialIcons name="delete" size={28} color="white" />
      </TouchableOpacity>
    );
  };

  const renderLeftActions = (id: string, isCompleted: boolean) => {
    if (isCompleted) return null; // Only show complete action if not completed
    return (
      <View 
        className="bg-green-500 justify-center items-start px-6 rounded-xl mb-3 mr-2"
        style={{ width: 100 }}
      >
        <MaterialIcons name="check" size={28} color="white" />
      </View>
    );
  };

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark pt-12 px-6">
      <Text className="text-3xl font-bold text-text-light dark:text-text-dark mb-6">{t('taskLedger')}</Text>
      
      {/* Search Bar */}
      <View className="flex-row items-center bg-surface-light dark:bg-surface-dark px-4 py-3 rounded-xl mb-4 shadow-sm border border-slate-200 dark:border-slate-700">
        <MaterialIcons name="search" size={24} color="#94a3b8" />
        <TextInput 
          className="flex-1 ml-2 text-text-light dark:text-text-dark text-base"
          placeholder={t('searchTasks')}
          placeholderTextColor="#94a3b8"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Filter Chips - Status */}
      <View className="mb-3">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {STATUS_FILTERS.map(status => {
            const isSelected = statusFilter === status;
            return (
              <TouchableOpacity 
                key={status}
                onPress={() => setStatusFilter(status)}
                className={`mr-2 px-4 py-2 rounded-full border ${
                  isSelected 
                    ? 'bg-primary border-primary' 
                    : 'bg-transparent border-slate-300 dark:border-slate-700'
                }`}
              >
                <Text className={`capitalize font-medium ${
                  isSelected ? 'text-white' : 'text-slate-600 dark:text-slate-400'
                }`}>
                  {t(status) || status}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Filter Chips - Label */}
      <View className="mb-6">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {LABEL_FILTERS.map(label => {
            const isSelected = labelFilter === label;
            return (
              <TouchableOpacity 
                key={label}
                onPress={() => setLabelFilter(label)}
                className={`mr-2 px-4 py-2 rounded-full border ${
                  isSelected 
                    ? 'bg-indigo-500 border-indigo-500' 
                    : 'bg-transparent border-slate-300 dark:border-slate-700'
                }`}
              >
                <Text className={`capitalize font-medium ${
                  isSelected ? 'text-white' : 'text-slate-600 dark:text-slate-400'
                }`}>
                  {t(label)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Task List */}
      <FlatList 
        data={filteredTasks}
        keyExtractor={item => item.id}
        renderItem={({ item }) => {
          const isCompleted = item.status === 'completed';
          return (
            <Swipeable
              renderRightActions={() => renderRightActions(item.id)}
              renderLeftActions={() => renderLeftActions(item.id, isCompleted)}
              onSwipeableLeftOpen={() => handleComplete(item.id, false)}
            >
              <View className="flex-row items-center bg-surface-light dark:bg-surface-dark p-4 rounded-xl mb-3 shadow-sm border border-slate-100 dark:border-slate-800">
                <TouchableOpacity 
                  onPress={() => handleComplete(item.id, isCompleted)} 
                  className="mr-3 mt-1 self-start"
                >
                  <MaterialIcons 
                    name={isCompleted ? "check-circle" : "radio-button-unchecked"} 
                    size={28} 
                    color={isCompleted ? "#10b981" : "#94a3b8"} 
                  />
                </TouchableOpacity>
                
                <View className="flex-1">
                  <Text className={`text-lg font-medium ${isCompleted ? 'text-slate-400 line-through' : 'text-text-light dark:text-text-dark'}`}>
                    {item.name}
                  </Text>
                  
                  {item.description ? (
                    <Text className={`text-sm mt-1 mb-2 ${isCompleted ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'}`} numberOfLines={2}>
                      {item.description}
                    </Text>
                  ) : <View className="h-2" />}

                  {/* SubTasks Rendering */}
                  {item.subTasks && item.subTasks.length > 0 && (
                    <View className="mb-3 pl-2 border-l-2 border-slate-200 dark:border-slate-700">
                      {item.subTasks.map(st => (
                        <TouchableOpacity 
                          key={st.id} 
                          onPress={() => updateSubTask(item.id, st.id, !st.completed)}
                          className="flex-row items-center mt-2"
                        >
                          <MaterialIcons 
                            name={st.completed ? "check-box" : "check-box-outline-blank"} 
                            size={20} 
                            color={st.completed ? "#10b981" : "#94a3b8"} 
                          />
                          <Text className={`ml-2 text-sm ${st.completed ? 'text-slate-400 line-through' : 'text-slate-600 dark:text-slate-300'}`}>
                            {st.title}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  <View className="flex-row items-center flex-wrap">
                    {/* Priority / XP Tag */}
                    <View className={`px-2 py-0.5 rounded mr-2 mb-1 ${item.priority === 'high' ? 'bg-red-50 dark:bg-red-900/30' : item.priority === 'medium' ? 'bg-amber-50 dark:bg-amber-900/30' : 'bg-slate-100 dark:bg-slate-800'}`}>
                      <Text className={`text-xs font-bold ${item.priority === 'high' ? 'text-red-500' : item.priority === 'medium' ? 'text-amber-500' : 'text-slate-500'}`}>
                        {item.priority === 'high' ? '+50 XP' : item.priority === 'medium' ? '+30 XP' : '+10 XP'}
                      </Text>
                    </View>
                    
                    <View className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded mr-2 mb-1">
                      <Text className="text-xs text-slate-500 dark:text-slate-400 capitalize">{t(item.label.toLowerCase())}</Text>
                    </View>
                    <View className="bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded mb-1">
                      <Text className="text-xs text-indigo-500 dark:text-indigo-400 capitalize">
                        {t(item.status === 'not started' ? 'notStarted' : item.status) || item.status}
                      </Text>
                    </View>
                  </View>
                </View>
                
                <View className="flex-row self-start">
                  <TouchableOpacity onPress={() => router.push(`/add-task?id=${item.id}`)} className="p-2">
                    <MaterialIcons name="edit" size={24} color="#94a3b8" />
                  </TouchableOpacity>
                </View>
              </View>
            </Swipeable>
          );
        }}
        ListEmptyComponent={<Text className="text-center mt-10 text-slate-500">{t('noTasksFound')}</Text>}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      {/* FAB */}
      <TouchableOpacity 
        className="absolute bottom-6 right-6 w-16 h-16 bg-primary rounded-full items-center justify-center shadow-lg"
        onPress={() => router.push('/add-task')}
      >
        <MaterialIcons name="add" size={32} color="#fff" />
      </TouchableOpacity>

      {/* Confetti Cannon */}
      {confettiTrigger > 0 && (
        <View 
          pointerEvents="none"
          className="absolute top-0 left-0 right-0 bottom-0" 
          style={{ zIndex: 9999, elevation: 9999 }}
        >
          <ConfettiCannon 
            key={confettiTrigger}
            count={100} 
            origin={{x: width / 2, y: -20}} 
            fadeOut
            fallSpeed={2500}
          />
        </View>
      )}
    </View>
  );
}
