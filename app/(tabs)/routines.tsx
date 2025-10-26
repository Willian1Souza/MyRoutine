// app/(tabs)/routines.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

const ROUTINES_KEY = '@app_routines';

type Routine = {
  id: string;
  title: string;
  time: string;
  days: string[];
  icon: string;
  completed: boolean;
};

export default function RoutinesScreen() {
  const { colors } = useTheme();
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [newRoutine, setNewRoutine] = useState('');
  const [selectedTime, setSelectedTime] = useState('08:00');

  useEffect(() => {
    loadRoutines();
  }, []);

  const loadRoutines = async () => {
    try {
      const routinesJson = await AsyncStorage.getItem(ROUTINES_KEY);
      if (routinesJson) {
        setRoutines(JSON.parse(routinesJson));
      }
    } catch (error) {
      console.log('Erro ao carregar rotinas:', error);
    }
  };

  const saveRoutines = async (updatedRoutines: Routine[]) => {
    try {
      await AsyncStorage.setItem(ROUTINES_KEY, JSON.stringify(updatedRoutines));
      setRoutines(updatedRoutines);
    } catch (error) {
      console.log('Erro ao salvar rotinas:', error);
    }
  };

  const addRoutine = () => {
    if (!newRoutine.trim()) {
      Alert.alert('Erro', 'Digite uma rotina');
      return;
    }

    const routine: Routine = {
      id: Date.now().toString(),
      title: newRoutine,
      time: selectedTime,
      days: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'],
      icon: '⏰',
      completed: false,
    };

    saveRoutines([routine, ...routines]);
    setNewRoutine('');
  };

  const toggleRoutine = (id: string) => {
    const updated = routines.map(routine =>
      routine.id === id ? { ...routine, completed: !routine.completed } : routine
    );
    saveRoutines(updated);
  };

  const deleteRoutine = (id: string) => {
    Alert.alert(
      'Excluir',
      'Deseja excluir esta rotina?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => saveRoutines(routines.filter(routine => routine.id !== id)),
        },
      ]
    );
  };

  const timeOptions = ['06:00', '08:00', '12:00', '18:00', '20:00', '22:00'];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>⏰ Rotinas</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {routines.filter(r => r.completed).length}/{routines.length} concluídas hoje
        </Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.timeSelector}>
        {timeOptions.map(time => (
          <TouchableOpacity
            key={time}
            style={[
              styles.timeChip,
              { backgroundColor: colors.card, borderColor: colors.border },
              selectedTime === time && { backgroundColor: colors.primary, borderColor: colors.primary }
            ]}
            onPress={() => setSelectedTime(time)}
          >
            <Text style={[
              styles.timeText,
              { color: colors.text },
              selectedTime === time && { color: 'white' }
            ]}>
              {time}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.inputContainer}>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
          placeholder="Nova rotina..."
          placeholderTextColor={colors.textSecondary}
          value={newRoutine}
          onChangeText={setNewRoutine}
          onSubmitEditing={addRoutine}
        />
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={addRoutine}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.routinesList}>
        {routines.map(routine => (
          <TouchableOpacity
            key={routine.id}
            style={[
              styles.routineItem,
              { backgroundColor: colors.card, borderColor: colors.border },
              routine.completed && { borderColor: colors.success, borderWidth: 2 }
            ]}
            onPress={() => toggleRoutine(routine.id)}
            onLongPress={() => deleteRoutine(routine.id)}
          >
            <View style={styles.routineContent}>
              <Text style={styles.routineIcon}>{routine.icon}</Text>
              <View style={styles.routineInfo}>
                <Text style={[styles.routineText, { color: colors.text }]}>
                  {routine.title}
                </Text>
                <View style={styles.routineDetails}>
                  <Text style={[styles.routineTime, { color: colors.textSecondary }]}>
                    🕐 {routine.time}
                  </Text>
                  <Text style={[styles.routineDays, { color: colors.textSecondary }]}>
                    📅 {routine.days.join(', ')}
                  </Text>
                </View>
              </View>
            </View>
            {routine.completed && (
              <View style={[styles.checkBadge, { backgroundColor: colors.success }]}>
                <Text style={styles.checkBadgeText}>✓</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}

        {routines.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Nenhuma rotina ainda{'\n'}Crie sua primeira rotina! ⏰
            </Text>
          </View>
        )}
      </ScrollView>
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
  timeSelector: {
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  timeChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 10,
  },
  timeText: {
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
  routinesList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  routineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  routineContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  routineIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  routineInfo: {
    flex: 1,
  },
  routineText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  routineDetails: {
    flexDirection: 'row',
    gap: 15,
  },
  routineTime: {
    fontSize: 13,
  },
  routineDays: {
    fontSize: 13,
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
});