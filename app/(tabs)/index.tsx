// app/(tabs)/index.tsx
import {
  type Task as DbTask,
  fetchTasks,
  initDatabase,
  insertTask,
  removeTask,
  updateTask,
} from '@/services/database';
import React, { useEffect, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

type Task = {
  id: string;
  title: string;
  completed: boolean;
  scheduledDate?: string;
  scheduledTime?: string;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
};

export default function TasksScreen() {
  const { colors } = useTheme();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedPriority, setSelectedPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [selectedDate, setSelectedDate] = useState('');
  const [dateInput, setDateInput] = useState('');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedTime, setSelectedTime] = useState('');

  useEffect(() => {
    initDatabase()
      .then(() => {
        loadTasks();
      })
      .catch((err: any) => {
        console.log('Erro ao inicializar o DB:', err);
        Alert.alert('Erro', 'Não foi possível inicializar o banco de dados.');
      });
  }, []);

  // Efeito para sincronizar a data digitada (DD/MM/AAAA) com o estado da data (AAAA-MM-DD)
  useEffect(() => {
    // Valida e converte a data digitada
    const parts = dateInput.split('/');
    if (parts.length === 3) {
      const [day, month, year] = parts;
      if (day.length === 2 && month.length === 2 && year.length === 4) {
        const formattedDate = `${year}-${month}-${day}`;
        // Verifica se a data é válida antes de atualizar o estado principal
        if (!isNaN(new Date(formattedDate).getTime())) {
          setSelectedDate(formattedDate);
        }
      }
    }
  }, [dateInput]);

  const loadTasks = async () => {
    try {
      const loadedTasks = await fetchTasks();
      // Convertendo o ID de number para string para manter compatibilidade com o resto do código
      const formattedTasks = loadedTasks.map((task: DbTask) => ({ ...task, id: task.id.toString() }));
      setTasks(formattedTasks);
    } catch (error) {
      console.log('Erro ao carregar tarefas:', error);
      Alert.alert('Erro', 'Não foi possível carregar as tarefas.');
    }
  };

  const handleSaveTask = () => {
    const title = newTask.trim();
    if (!title) {
      Alert.alert('Erro', 'A tarefa precisa de um título.');
      return;
    }
    if (editingTask) {
      // Modo de Edição
      const taskToUpdate = {
        id: parseInt(editingTask.id, 10),
        title,
        completed: editingTask.completed,
        priority: selectedPriority,
        scheduledDate: selectedDate || undefined,
        scheduledTime: selectedTime || undefined,
      };
      updateTask(taskToUpdate)
        .then(() => {
          loadTasks(); // Recarrega as tarefas do DB
          resetAndCloseModal();
        })
        .catch((err: any) => {
          console.log('Erro ao atualizar tarefa:', err);
          Alert.alert('Erro', 'Não foi possível salvar as alterações da tarefa.');
        });
    } else {
      // Modo de Criação
      const taskToInsert = {
        title,
        completed: false,
        priority: selectedPriority,
        scheduledDate: selectedDate || undefined,
        scheduledTime: selectedTime || undefined,
        createdAt: new Date().toISOString(),
      };
      insertTask(taskToInsert)
        .then(() => {
          loadTasks(); // Recarrega as tarefas do DB
          resetAndCloseModal();
        })
        .catch((err: any) => {
          console.log('Erro ao inserir tarefa:', err);
          Alert.alert('Erro', 'Não foi possível adicionar a nova tarefa.');
        });
    }
  };

  const handleOpenModal = (taskToEdit?: Task) => {
    if (taskToEdit) {
      // Configura o modal para edição
      setEditingTask(taskToEdit);
      setNewTask(taskToEdit.title);
      setSelectedPriority(taskToEdit.priority);
      const taskDate = taskToEdit.scheduledDate;
      if (taskDate) {
        setSelectedDate(taskDate);
        // Converte a data 'AAAA-MM-DD' para 'DD/MM/AAAA' para o input
        const [year, month, day] = taskDate.split('-');
        const formattedInputDate = `${day}/${month}/${year}`;
        setDateInput(formattedInputDate);
      }
      setSelectedTime(taskToEdit.scheduledTime || '');
    } else {
      // Apenas abre o modal para uma nova tarefa
    }
    setShowScheduleModal(true);
  };

  const handleCreateNewTask = () => {
    if (!newTask.trim()) {
      Alert.alert('Atenção', 'Primeiro, dê um nome para a sua tarefa.');
      return;
    }
    handleOpenModal();
  };

  const resetAndCloseModal = () => {
    setEditingTask(null);
    setNewTask('');
    setSelectedPriority('medium');
    setSelectedDate('');
    setDateInput('');
    setSelectedTime('');
    setShowScheduleModal(false);
  };

  const toggleTask = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      updateTask({ id: parseInt(id, 10), completed: !task.completed })
        .then(loadTasks)
        .catch((err: any) => console.log('Erro ao alternar tarefa:', err));
    }
  };

  const deleteTask = (id: string) => {
    Alert.alert(
      'Excluir',
      'Deseja excluir esta tarefa?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            removeTask(parseInt(id, 10))
              .then(loadTasks)
              .catch((err: any) => console.log('Erro ao deletar tarefa:', err));
          },
        },
      ]
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#dc3545';
      case 'medium': return '#ff9500';
      case 'low': return colors.primary;
      default: return colors.primary;
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high': return '🔴 Alta';
      case 'medium': return '🟡 Média';
      case 'low': return '🟢 Baixa';
      default: return '';
    }
  };

  const getDateOptions = () => {
    const dates = [];
    const today = new Date();
    
    dates.push({ label: 'Hoje', value: today.toISOString().split('T')[0] });
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    dates.push({ label: 'Amanhã', value: tomorrow.toISOString().split('T')[0] });
    
    for (let i = 2; i <= 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      dates.push({
        label: date.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }),
        value: date.toISOString().split('T')[0]
      });
    }
    
    return dates;
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;

  const timeOptions = ['09:00', '12:00', '15:00', '18:00', '21:00'];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>📋 Tarefas</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {completedCount}/{totalCount} concluídas
        </Text>
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
          placeholder="Nova tarefa..."
          placeholderTextColor={colors.textSecondary}
          value={newTask}
          onChangeText={(text) => { setNewTask(text); setEditingTask(null); }}
          onSubmitEditing={handleCreateNewTask}
        />
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={handleCreateNewTask}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.tasksList}>
        {tasks.map(task => (
          <TouchableOpacity
            key={task.id}
            style={[
              styles.taskItem,
              { backgroundColor: colors.card, borderColor: colors.border },
              { borderLeftWidth: 4, borderLeftColor: getPriorityColor(task.priority) }
            ]}
            onPress={() => toggleTask(task.id)}
            onLongPress={() => handleOpenModal(task)}
          >
            <View style={styles.taskContent}>
              <View style={[
                styles.checkbox,
                { borderColor: colors.primary },
                task.completed && { backgroundColor: colors.primary }
              ]}>
                {task.completed && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <View style={styles.taskInfo}>
                <Text style={[
                  styles.taskText,
                  { color: colors.text },
                  task.completed && styles.taskCompleted
                ]}>
                  {task.title}
                </Text>
                <View style={styles.taskMeta}>
                  <Text style={[styles.taskMetaText, { color: colors.textSecondary }]}>
                    {getPriorityLabel(task.priority)}
                  </Text>
                  {task.scheduledDate && (
                    <Text style={[styles.taskMetaText, { color: colors.textSecondary }]}>
                      📅 {(() => {
                        const [year, month, day] = task.scheduledDate.split('-');
                        return `${day}/${month}`;
                      })()}
                    </Text>
                  )}
                  {task.scheduledTime && (
                    <Text style={[styles.taskMetaText, { color: colors.textSecondary }]}>
                      🕐 {task.scheduledTime}
                    </Text>
                  )}
                </View>
              </View>
            </View>
            <TouchableOpacity onPress={(e) => {
              // Impede que o clique propague para o item da tarefa (e acione o toggleTask)
              e.stopPropagation();
              deleteTask(task.id);
            }}>
              <Text style={[styles.deleteButton, { color: colors.danger }]}>🗑️</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}

        {tasks.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Nenhuma tarefa ainda{'\n'}Adicione sua primeira tarefa! 🚀
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Modal de Agendamento */}
      <Modal
        visible={showScheduleModal}
        transparent
        animationType="slide"
        onRequestClose={resetAndCloseModal}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {editingTask ? 'Editar Tarefa' : 'Adicionar Tarefa'}
            </Text>
 
            <Text style={[styles.modalLabel, { color: colors.textSecondary }]}>
              Prioridade
            </Text>
            <View style={styles.priorityButtons}>
              {(['low', 'medium', 'high'] as const).map(priority => (
                <TouchableOpacity
                  key={priority}
                  style={[
                    styles.priorityButton,
                    { borderColor: colors.border },
                    selectedPriority === priority && {
                      backgroundColor: getPriorityColor(priority),
                      borderColor: getPriorityColor(priority)
                    }
                  ]}
                  onPress={() => setSelectedPriority(priority)}
                >
                  <Text style={[
                    styles.priorityButtonText,
                    { color: colors.text },
                    selectedPriority === priority && { color: 'white' }
                  ]}>
                    {getPriorityLabel(priority)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.modalLabel, { color: colors.textSecondary }]}>
              Agendar para
            </Text>
            <View style={styles.timeInputContainer}>
              <TextInput
                style={[styles.timeInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                placeholder="DD/MM/AAAA (opcional)"
                placeholderTextColor={colors.textSecondary}
                value={dateInput}
                onChangeText={setDateInput}
                maxLength={10}
                keyboardType="numeric"
              />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
              <TouchableOpacity
                style={[
                  styles.dateButton,
                  { borderColor: colors.border },
                  !selectedDate && { backgroundColor: colors.primary, borderColor: colors.primary }
                ]}
                onPress={() => {
                  setSelectedDate('');
                  setDateInput('');
                }}
              >
                <Text style={[
                  styles.dateButtonText,
                  { color: colors.text },
                  !selectedDate && { color: 'white' }
                ]}>
                  Sem data
                </Text>
              </TouchableOpacity>
              {getDateOptions().map(date => (
                <TouchableOpacity
                  key={date.value}
                  style={[
                    styles.dateButton,
                    { borderColor: colors.border },
                    selectedDate === date.value && {
                      backgroundColor: colors.primary,
                      borderColor: colors.primary
                    }
                  ]}
                  onPress={() => {
                    setSelectedDate(date.value);
                    // Formata a data para DD/MM/AAAA para exibir no input
                    const [year, month, day] = date.value.split('-');
                    const formattedInputDate = `${day}/${month}/${year}`;
                    setDateInput(formattedInputDate);
                  }}
                >
                  <Text style={[
                    styles.dateButtonText,
                    { color: colors.text },
                    selectedDate === date.value && { color: 'white' }
                  ]}>
                    {date.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.modalLabel, { color: colors.textSecondary }]}>
              Agendar Horário
            </Text>
            <View style={styles.timeInputContainer}>
              <TextInput
                style={[styles.timeInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                placeholder="HH:MM (opcional)"
                placeholderTextColor={colors.textSecondary}
                value={selectedTime}
                onChangeText={setSelectedTime}
                maxLength={5}
              />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
              <TouchableOpacity
                style={[
                  styles.dateButton,
                  { borderColor: colors.border },
                  !selectedTime && { backgroundColor: colors.primary, borderColor: colors.primary }
                ]}
                onPress={() => setSelectedTime('')}
              >
                <Text style={[
                  styles.dateButtonText,
                  { color: colors.text },
                  !selectedTime && { color: 'white' }
                ]}>
                  Limpar
                </Text>
              </TouchableOpacity>
              {timeOptions.map(time => (
                <TouchableOpacity
                  key={time}
                  style={[
                    styles.dateButton,
                    { borderColor: colors.border },
                    selectedTime === time && {
                      backgroundColor: colors.primary,
                      borderColor: colors.primary
                    }
                  ]}
                  onPress={() => setSelectedTime(time)}
                >
                  <Text style={[
                    styles.dateButtonText,
                    { color: colors.text },
                    selectedTime === time && { color: 'white' }
                  ]}>
                    {time}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.border }]}
                onPress={resetAndCloseModal}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.primary }]}
                onPress={handleSaveTask}
              >
                <Text style={[styles.modalButtonText, { color: 'white' }]}>
                  {editingTask ? 'Salvar' : 'Adicionar'}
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
  tasksList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  taskContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  taskInfo: {
    flex: 1,
  },
  taskText: {
    fontSize: 16,
    marginBottom: 4,
  },
  taskCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.5,
  },
  taskMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  taskMetaText: {
    fontSize: 12,
  },
  deleteButton: {
    fontSize: 20,
    padding: 5,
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
    paddingBottom: 40,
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
  priorityButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  priorityButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  priorityButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  timeInputContainer: {
    marginBottom: 10,
  },
  timeInput: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
    textAlign: 'center',
  },
  dateScroll: {
    marginBottom: 20,
  },
  dateButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 8,
  },
  dateButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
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