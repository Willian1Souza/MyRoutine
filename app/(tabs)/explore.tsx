// app/(tabs)/explore.tsx
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

type Achievement = {
  id: string;
  icon: string;
  title: string;
  description: string;
  unlocked: boolean;
  progress: number;
  total: number;
};

export default function ExploreScreen() {
  const { colors } = useTheme();
  const [achievements, setAchievements] = useState<Achievement[]>([
    {
      id: '1',
      icon: '🚀',
      title: 'Primeiro Passo',
      description: 'Complete sua primeira tarefa',
      unlocked: false,
      progress: 0,
      total: 1,
    },
    {
      id: '2',
      icon: '🔥',
      title: 'Em Chamas',
      description: 'Mantenha 7 dias de sequência',
      unlocked: false,
      progress: 0,
      total: 7,
    },
    {
      id: '3',
      icon: '💯',
      title: 'Centenário',
      description: 'Complete 100 tarefas',
      unlocked: false,
      progress: 0,
      total: 100,
    },
    {
      id: '4',
      icon: '🎯',
      title: 'Consistente',
      description: 'Complete 5 hábitos por dia',
      unlocked: false,
      progress: 0,
      total: 5,
    },
    {
      id: '5',
      icon: '⭐',
      title: 'Estrela',
      description: 'Alcance 30 dias de uso',
      unlocked: false,
      progress: 0,
      total: 30,
    },
    {
      id: '6',
      icon: '👑',
      title: 'Mestre',
      description: 'Desbloqueie todas as conquistas',
      unlocked: false,
      progress: 0,
      total: 6,
    },
  ]);

  const [currentMonth] = useState(new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }));

  const getDaysInMonth = () => {
    const days = [];
    const today = new Date().getDate();
    for (let i = 1; i <= 31; i++) {
      days.push({
        day: i,
        hasActivity: Math.random() > 0.7,
        isToday: i === today,
      });
    }
    return days;
  };

  const days = getDaysInMonth();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>🔍 Explorar</Text>
      </View>

      {/* Seção de Conquistas */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>🏆 Conquistas</Text>
        <View style={styles.achievementsGrid}>
          {achievements.map(achievement => (
            <View
              key={achievement.id}
              style={[
                styles.achievementCard,
                { backgroundColor: colors.card, borderColor: colors.border },
                achievement.unlocked && { borderColor: colors.success }
              ]}
            >
              <Text style={[
                styles.achievementIcon,
                !achievement.unlocked && { opacity: 0.3 }
              ]}>
                {achievement.icon}
              </Text>
              <Text style={[styles.achievementTitle, { color: colors.text }]}>
                {achievement.title}
              </Text>
              <Text style={[styles.achievementDescription, { color: colors.textSecondary }]}>
                {achievement.description}
              </Text>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    { backgroundColor: achievement.unlocked ? colors.success : colors.primary },
                    { width: `${(achievement.progress / achievement.total) * 100}%` }
                  ]}
                />
              </View>
              <Text style={[styles.progressText, { color: colors.textSecondary }]}>
                {achievement.progress}/{achievement.total}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Seção de Calendário */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>📅 Calendário</Text>
        <Text style={[styles.monthTitle, { color: colors.textSecondary }]}>
          {currentMonth}
        </Text>
        <View style={styles.calendar}>
          <View style={styles.weekDays}>
            {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((day, i) => (
              <Text key={i} style={[styles.weekDay, { color: colors.textSecondary }]}>
                {day}
              </Text>
            ))}
          </View>
          <View style={styles.daysGrid}>
            {days.map(dayInfo => (
              <View
                key={dayInfo.day}
                style={[
                  styles.dayCell,
                  { borderColor: colors.border },
                  dayInfo.isToday && { backgroundColor: colors.primary },
                  dayInfo.hasActivity && !dayInfo.isToday && { backgroundColor: colors.success }
                ]}
              >
                <Text style={[
                  styles.dayNumber,
                  { color: colors.text },
                  (dayInfo.isToday || dayInfo.hasActivity) && { color: 'white' }
                ]}>
                  {dayInfo.day}
                </Text>
              </View>
            ))}
          </View>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>
                Com atividade
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>
                Hoje
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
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
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  achievementCard: {
    width: '48%',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  achievementIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  achievementTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    textAlign: 'center',
  },
  achievementDescription: {
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 8,
  },
  progressBar: {
    width: '100%',
    height: 4,
    backgroundColor: '#e0e0e0',
    borderRadius: 2,
    marginBottom: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 10,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 15,
    textTransform: 'capitalize',
  },
  calendar: {
    marginTop: 10,
  },
  weekDays: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  weekDay: {
    fontSize: 12,
    fontWeight: '600',
    width: 40,
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  dayCell: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: '500',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 15,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 12,
  },
});