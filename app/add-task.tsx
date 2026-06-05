import { View, Text, TextInput, TouchableOpacity, ScrollView, Platform, KeyboardAvoidingView } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTaskStore, Task, SubTask } from '@/hooks/useTaskStore';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

const STATUS_OPTIONS: { labelKey: string, value: Task['status'] }[] = [
  { labelKey: 'notStarted', value: 'not started' },
  { labelKey: 'ongoing', value: 'ongoing' },
  { labelKey: 'completed', value: 'completed' },
  { labelKey: 'suspended', value: 'suspended' },
  { labelKey: 'failed', value: 'failed' }
];

const LABEL_OPTIONS = ['School', 'Job', 'Daily', 'Other'];
const PRIORITY_OPTIONS: { label: string, value: Task['priority'], xp: number }[] = [
  { label: 'Low', value: 'low', xp: 10 },
  { label: 'Medium', value: 'medium', xp: 30 },
  { label: 'High', value: 'high', xp: 50 }
];

export default function AddTaskScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { tasks, addTask, updateTask, triggerConfetti } = useTaskStore();
  const { t } = useTranslation();
  
  const [taskName, setTaskName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedLabel, setSelectedLabel] = useState<string>('Daily');
  const [selectedStatus, setSelectedStatus] = useState<Task['status']>('ongoing');
  const [selectedPriority, setSelectedPriority] = useState<Task['priority']>('medium');
  
  // SubTasks state
  const [subTasks, setSubTasks] = useState<SubTask[]>([]);
  const [newSubTaskName, setNewSubTaskName] = useState('');

  useEffect(() => {
    if (id) {
      const existingTask = tasks.find(t => t.id === id);
      if (existingTask) {
        setTaskName(existingTask.name);
        setDescription(existingTask.description || '');
        setSelectedLabel(existingTask.label);
        setSelectedStatus(existingTask.status);
        setSelectedPriority(existingTask.priority || 'medium');
        setSubTasks(existingTask.subTasks || []);
      }
    }
  }, [id, tasks]);

  const handleAddSubTask = () => {
    if (!newSubTaskName.trim()) return;
    setSubTasks([...subTasks, {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 7),
      title: newSubTaskName.trim(),
      completed: false
    }]);
    setNewSubTaskName('');
  };

  const handleRemoveSubTask = (subId: string) => {
    setSubTasks(subTasks.filter(st => st.id !== subId));
  };

  const handleSave = () => {
    if (!taskName.trim()) return;
    
    let isNewlyCompleted = false;

    if (id) {
      const existingTask = tasks.find(t => t.id === id);
      if (existingTask && existingTask.status !== 'completed' && selectedStatus === 'completed') {
        isNewlyCompleted = true;
      }

      updateTask(id, {
        name: taskName,
        description: description.trim(),
        status: selectedStatus,
        label: selectedLabel,
        priority: selectedPriority,
        subTasks: subTasks
      });
    } else {
      if (selectedStatus === 'completed') {
        isNewlyCompleted = true;
      }

      const newTask: Task = {
        id: Date.now().toString(),
        name: taskName,
        description: description.trim(),
        status: selectedStatus,
        label: selectedLabel,
        priority: selectedPriority,
        createdAt: Date.now(),
        subTasks: subTasks
      };
      addTask(newTask);
    }
    
    if (isNewlyCompleted) {
      triggerConfetti();
    }
    
    router.back();
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-background-light dark:bg-background-dark"
    >
      <ScrollView className="flex-1 p-6" contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View className="flex-row items-center justify-between mb-8 pt-4">
          <Text className="text-3xl font-bold text-text-light dark:text-text-dark">
            {id ? t('editTask') : t('newTask')}
          </Text>
          <TouchableOpacity onPress={() => router.back()} className="p-2 bg-surface-light dark:bg-surface-dark rounded-full">
            <MaterialIcons name="close" size={24} color="#6366f1" />
          </TouchableOpacity>
        </View>

        {/* Task Name Input */}
        <View className="mb-6">
          <Text className="text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">{t('taskName')}</Text>
          <TextInput
            className="bg-surface-light dark:bg-surface-dark p-4 rounded-xl text-lg text-text-light dark:text-text-dark font-medium border border-slate-100 dark:border-slate-800"
            placeholder={t('taskNamePlaceholder')}
            placeholderTextColor="#94a3b8"
            value={taskName}
            onChangeText={setTaskName}
            autoFocus={!id}
          />
        </View>

        {/* Description Input */}
        <View className="mb-6">
          <Text className="text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">{t('description')}</Text>
          <TextInput
            className="bg-surface-light dark:bg-surface-dark p-4 rounded-xl text-base text-text-light dark:text-text-dark border border-slate-100 dark:border-slate-800"
            placeholder={t('descriptionPlaceholder')}
            placeholderTextColor="#94a3b8"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        {/* Sub-Tasks Input */}
        <View className="mb-6">
          <Text className="text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">Sub-Tasks (Optional)</Text>
          <View className="flex-row items-center mb-3">
            <TextInput
              className="flex-1 bg-surface-light dark:bg-surface-dark p-3 rounded-xl text-base text-text-light dark:text-text-dark border border-slate-100 dark:border-slate-800"
              placeholder="Add a sub-task..."
              placeholderTextColor="#94a3b8"
              value={newSubTaskName}
              onChangeText={setNewSubTaskName}
              onSubmitEditing={handleAddSubTask}
            />
            <TouchableOpacity onPress={handleAddSubTask} className="ml-2 bg-primary p-3 rounded-xl">
              <MaterialIcons name="add" size={24} color="white" />
            </TouchableOpacity>
          </View>
          
          {subTasks.map((st) => (
            <View key={st.id} className="flex-row items-center justify-between bg-surface-light dark:bg-surface-dark p-3 rounded-lg mb-2 border border-slate-100 dark:border-slate-800">
              <Text className="text-text-light dark:text-text-dark flex-1 mr-2">{st.title}</Text>
              <TouchableOpacity onPress={() => handleRemoveSubTask(st.id)}>
                <MaterialIcons name="close" size={20} color="#ef4444" />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Priority Selection */}
        <View className="mb-6">
          <Text className="text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">Priority / XP Reward</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
            {PRIORITY_OPTIONS.map((priority) => (
              <TouchableOpacity
                key={priority.value}
                onPress={() => setSelectedPriority(priority.value)}
                className={`px-4 py-3 rounded-xl mr-3 border flex-row items-center ${
                  selectedPriority === priority.value 
                    ? 'bg-primary border-primary' 
                    : 'bg-surface-light dark:bg-surface-dark border-slate-200 dark:border-slate-800'
                }`}
              >
                <Text className={`font-bold mr-2 ${
                  selectedPriority === priority.value ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                }`}>
                  {priority.label}
                </Text>
                <View className="bg-amber-400/20 px-2 py-1 rounded">
                  <Text className={`text-xs font-bold ${selectedPriority === priority.value ? 'text-amber-100' : 'text-amber-500'}`}>+{priority.xp} XP</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Status Selection */}
        <View className="mb-6">
          <Text className="text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">{t('status')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
            {STATUS_OPTIONS.map((status) => (
              <TouchableOpacity
                key={status.value}
                onPress={() => setSelectedStatus(status.value)}
                className={`px-6 py-3 rounded-full mr-3 border ${
                  selectedStatus === status.value 
                    ? 'bg-primary border-primary' 
                    : 'bg-surface-light dark:bg-surface-dark border-slate-200 dark:border-slate-800'
                }`}
              >
                <Text className={`font-bold ${
                  selectedStatus === status.value ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                }`}>
                  {t(status.labelKey)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Label Selection */}
        <View className="mb-10">
          <Text className="text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">{t('label')}</Text>
          <View className="flex-row flex-wrap gap-3">
            {LABEL_OPTIONS.map((label) => (
              <TouchableOpacity
                key={label}
                onPress={() => setSelectedLabel(label)}
                className={`px-6 py-2 rounded-lg border ${
                  selectedLabel === label 
                    ? 'bg-slate-800 dark:bg-slate-200 border-slate-800 dark:border-slate-200' 
                    : 'bg-surface-light dark:bg-surface-dark border-slate-200 dark:border-slate-700'
                }`}
              >
                <Text className={`font-medium ${
                  selectedLabel === label ? 'text-white dark:text-slate-900' : 'text-slate-500 dark:text-slate-400'
                }`}>
                  {t(label.toLowerCase())}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

      </ScrollView>

      {/* Save Button */}
      <View className="p-6 bg-background-light dark:bg-background-dark border-t border-slate-100 dark:border-slate-800">
        <TouchableOpacity
          onPress={handleSave}
          className={`w-full py-4 rounded-xl items-center shadow-sm ${taskName.trim() ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-700'}`}
          disabled={!taskName.trim()}
        >
          <Text className="text-white font-bold text-lg">
            {id ? t('updateTask') : t('saveTask')}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
