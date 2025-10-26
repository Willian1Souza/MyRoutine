// app/(tabs)/habits.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

const HABITS_KEY = '@app_habits';

type Habit = {
  id: string;
  title: string;
  icon: string;
  category: 'health' | 'exercise' | 'learning';
  streak: number;
  scheduledDays: string[];
  lastChecked: string | null;
  goal: number;
};

export default function HabitsScreen() {
  const { colors } = useTheme();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [newHabit, setNewHabit] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'health' | 'exercise' | 'learning'>('health');
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedDays, setSelectedDays] = useState<string[]>(['Seg', 'Ter', 'Qua', 'Qui', 'Sex']);
  const [goalDays, setGoalDays] = useState(5);

  useEffect(() => {
    loadHabits();
  }, []);

  const loadHabits = async () => {
    try {
      const habitsJson = await AsyncStorage.getItem(HABITS_KEY);
      if (habitsJson) {
        setHabits(JSON.parse(habitsJson));
      }
    } catch (error) {
      console.log('Erro ao carregar hábitos:', error);
    }
  };

  const saveHabits = async (updatedHabits: Habit[]) => {
    try {
      await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(updatedHabits));
      setHabits(updatedHabits);
    } catch (error) {
      console.log('Erro ao salvar hábitos:', error);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'health': return '💊';
      case 'exercise': return '💪';
      case 'learning': return '📚';
      default: return '⭐';
    }
  };

  const addHabit = () => {
    if (!newHabit.trim()) {
      Alert.alert('Erro', 'Digite um hábito');
      return;
    }

    const habit: Habit = {
      id: Date.now().toString(),
      title: newHabit,
      icon: getCategoryIcon(selectedCategory),
      category: selectedCategory,
      streak: 0,
      scheduledDays: selectedDays,
      goal: goalDays,
      lastChecked: null,
    };

    saveHabits([habit, ...habits]);
    setNewHabit('');
    setShowScheduleModal(false);
    setSelectedDays(['Seg', 'Ter', 'Qua', 'Qui', 'Sex']);
    setGoalDays(5);
  };

  const checkHabit = (id: string) => {
    const today = new Date().toDateString();
    const updated = habits.map(habit => {
      if (habit.id === id) {
        const lastChecked = habit.lastChecked ? new Date(habit.lastChecked).toDateString() : null;
        if (lastChecked === today) {
          return { ...habit, lastChecked: null };
        } else {
          return { ...habit, streak: habit.streak + 1, lastChecked: new Date().toISOString() };
        }
      }
      return habit;
    });
    saveHabits(updated);
  };

  const deleteHabit = (id: string) => {
    Alert.alert(
      'Excluir',
      'Deseja excluir este hábito?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => saveHabits(habits.filter(habit => habit.id !== id)),
        },
      ]
    );
  };

  const categories = [
    { key: 'health', label: 'Saúde', icon: '💊' },
    { key: 'exercise', label: 'Exercício', icon: '💪' },
    { key: 'learning', label: 'Aprendizado', icon: '📚' },
  ];

  const weekDays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

  const toggleDay = (day: string) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter(d => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const isCheckedToday = (habit: Habit) => {
    if (!habit.lastChecked) return false;
    const today = new Date().toDateString();
    const lastChecked = new Date(habit.lastChecked).toDateString();
    return today === lastChecked;
  };

  const getTodayDay = () => {
    const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    return days[new Date().getDay()];
  };

  const isScheduledToday = (habit: Habit) => {
    return habit.scheduledDays.includes(getTodayDay());
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>🎯 Hábitos</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {habits.filter(h => isCheckedToday(h)).length} de {habits.filter(h => isScheduledToday(h)).length} hoje
        </Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer}>
        {categories.map(cat => (
          <TouchableOpacity
            key={cat.key}
            style={[
              styles.categoryChip,
              { backgroundColor: colors.card, borderColor: colors.border },
              selectedCategory === cat.key && { backgroundColor: colors.primary, borderColor: colors.primary }
            ]}
            onPress={() => setSelectedCategory(cat.key as any)}
          >
            <Text style={styles.categoryIcon}>{cat.icon}</Text>
            <Text style={[
              styles.categoryLabel,
              { color: colors.text },
              selectedCategory === cat.key && { color: 'white' }
            ]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.inputContainer}>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
          placeholder="Novo hábito..."
          placeholderTextColor={colors.textSecondary}
          value={newHabit}
          onChangeText={setNewHabit}
          onSubmitEditing={() => setShowScheduleModal(true)}
        />
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => setShowScheduleModal(true)}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.habitsList}>
        {habits.map(habit => (
          <TouchableOpacity
            key={habit.id}
            style={[
              styles.habitItem,
              { backgroundColor: colors.card, borderColor: colors.border },
              isCheckedToday(habit) && { borderColor: colors.success, borderWidth: 2 },
              !isScheduledToday(habit) && { opacity: 0.5 }
            ]}
            onPress={() => checkHabit(habit.id)}
            onLongPress={() => deleteHabit(habit.id)}
            disabled={!isScheduledToday(habit)}
          >
            <View style={styles.habitContent}>
              <Text style={styles.habitIcon}>{habit.icon}</Text>
              <View style={styles.habitInfo}>
                <Text style={[styles.habitText, { color: colors.text }]}>
                  {habit.title}
                </Text>
                <View style={styles.habitMeta}>
                  <Text style={[styles.habitStreak, { color: colors.textSecondary }]}>
                    🔥 {habit.streak} dias
                  </Text>
                  <Text style={[styles.habitGoal, { color: colors.textSecondary }]}>
                    🎯 {habit.goal}x/semana
                  </Text>
                </View>
                <Text style={[styles.habitDays, { color: colors.textSecondary }]}>
                  📅 {habit.scheduledDays.join(', ')}
                </Text>
              </View>
            </View>
            {isCheckedToday(habit) && (
              <View style={[styles.checkBadge, { backgroundColor: colors.success }]}>
                <Text style={styles.checkBadgeText}>✓</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}

        {habits.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Nenhum hábito ainda{'\n'}Crie seu primeiro hábito! 🎯
            </Text>
          </View>
        )}
      </ScrollView>

      <Modal
        visible={showScheduleModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowScheduleModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Agendar Hábito
            </Text>

            <Text style={[styles.modalLabel, { color: colors.textSecondary }]}>
              Dias da semana
            </Text>
            <View style={styles.daysContainer}>
              {weekDays.map(day => (
                <TouchableOpacity
                  key={day}
                  style={[
                    styles.dayButton,
                    { borderColor: colors.border },
                    selectedDays.includes(day) && {
                      backgroundColor: colors.primary,
                      borderColor: colors.primary
                    }
                  ]}
                  onPress={() => toggleDay(day)}
                >
                  <Text style={[
                    styles.dayButtonText,
                    { color: colors.text },
                    selectedDays.includes(day) && { color: 'white' }
                  ]}>
                    {day}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.modalLabel, { color: colors.textSecondary }]}>
              Meta semanal: {goalDays} vezes
            </Text>
            <View style={styles.goalButtons}>
              {[3, 5, 7].map(goal => (
                <TouchableOpacity
                  key={goal}
                  style={[
                    styles.goalButton,
                    { borderColor: colors.border },
                    goalDays === goal && {
                      backgroundColor: colors.primary,
                      borderColor: colors.primary
                    }
                  ]}
                  onPress={() => setGoalDays(goal)}
                >
                  <Text style={[
                    styles.goalButtonText,
                    { color: colors.text },
                    goalDays === goal && { color: 'white' }
                  ]}>
                    {goal}x
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.border }]}
                onPress={() => {
                  setShowScheduleModal(false);
                  setNewHabit('');
                  setSelectedDays(['Seg', 'Ter', 'Qua', 'Qui', 'Sex']);
                  setGoalDays(5);
                }}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.primary }]}
                onPress={addHabit}
              >
                <Text style={[styles.modalButtonText, { color: 'white' }]}>
                  Adicionar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
  },
  categoriesContainer: {
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 10,
  },
  categoryIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 20,
  },
  input: {
    flex: 1,
    padding: 15,
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
  },
  addButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
  },
  habitsList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  habitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  habitContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  habitIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  habitInfo: {
    flex: 1,
  },
  habitText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  habitMeta: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 4,
  },
  habitStreak: {
    fontSize: 13,
  },
  habitGoal: {
    fontSize: 13,
  },
  habitDays: {
    fontSize: 12,
  },
  checkBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkBadgeText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    minHeight: 450,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 15,
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dayButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  dayButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  goalButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  goalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  goalButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 25,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});