import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../theme/colors';
import { createUserMessage, getCoachReply, getInitialCoachMessages, type CoachContext, type CoachMessage } from '../data/coach';

type CoachScreenProps = {
  context: CoachContext;
  onBack: () => void;
};

export function CoachScreen({ context, onBack }: CoachScreenProps) {
  const initialMessages = useMemo(() => getInitialCoachMessages(context), [context]);
  const [messages, setMessages] = useState<CoachMessage[]>(initialMessages);
  const [input, setInput] = useState('');

  const handleSend = (textValue?: string) => {
    const nextText = (textValue ?? input).trim();

    if (!nextText) {
      return;
    }

    const userMessage = createUserMessage(nextText);
    const coachReply = getCoachReply(nextText, context);

    setMessages((current) => [...current, userMessage, coachReply]);
    setInput('');
  };

  const latestQuickReplies = [...messages].reverse().find((message) => message.role === 'coach' && message.quickReplies?.length)?.quickReplies ?? [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={onBack}>
          <Text style={styles.backButtonText}>← Zurück</Text>
        </Pressable>
        <View style={styles.headerTextWrap}>
          <Text style={styles.eyebrow}>AI Coach MVP</Text>
          <Text style={styles.title}>FitRank Coach</Text>
          <Text style={styles.subtitle}>Ein lokaler Coach für Rang-Erklärung, Fokus und nächste Trainingsschritte.</Text>
        </View>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryEyebrow}>Aktueller Kontext</Text>
        <Text style={styles.summaryTitle}>{context.selectedExerciseName}</Text>
        <Text style={styles.summaryText}>Rang: {context.rank} {context.rankTier} · Alter: {context.age} · Profil: {context.gender === 'male' ? 'Männlich' : 'Weiblich'}</Text>
      </View>

      <ScrollView style={styles.chatList} contentContainerStyle={styles.chatContent}>
        {messages.map((message) => {
          const coach = message.role === 'coach';

          return (
            <View key={message.id} style={[styles.messageBubble, coach ? styles.coachBubble : styles.userBubble]}>
              <Text style={styles.messageRole}>{coach ? 'Coach' : 'Du'}</Text>
              <Text style={styles.messageText}>{message.text}</Text>
            </View>
          );
        })}
      </ScrollView>

      {latestQuickReplies.length > 0 ? (
        <View style={styles.quickRepliesRow}>
          {latestQuickReplies.map((reply) => (
            <Pressable key={reply} style={styles.quickReplyChip} onPress={() => handleSend(reply)}>
              <Text style={styles.quickReplyText}>{reply}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={styles.inputWrap}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Frage den Coach..."
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />
        <Pressable style={styles.sendButton} onPress={() => handleSend()}>
          <Text style={styles.sendButtonText}>Senden</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 54,
    paddingHorizontal: 18,
    paddingBottom: 24,
    gap: 16,
  },
  header: {
    gap: 12,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.cardElevated,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  backButtonText: {
    color: colors.text,
    fontWeight: '700',
  },
  headerTextWrap: {
    gap: 4,
  },
  eyebrow: {
    color: colors.secondary,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  summaryCard: {
    backgroundColor: colors.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: 16,
    gap: 4,
  },
  summaryEyebrow: {
    color: colors.accentSoft,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  summaryTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  summaryText: {
    color: colors.textSubtle,
    fontSize: 13,
    lineHeight: 20,
  },
  chatList: {
    flex: 1,
  },
  chatContent: {
    gap: 12,
    paddingBottom: 8,
  },
  messageBubble: {
    borderRadius: 18,
    padding: 14,
    gap: 6,
    maxWidth: '92%',
  },
  coachBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
  },
  messageRole: {
    color: colors.textSubtle,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  messageText: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '600',
  },
  quickRepliesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickReplyChip: {
    backgroundColor: colors.cardElevated,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  quickReplyText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  inputWrap: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    color: colors.text,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  sendButton: {
    backgroundColor: colors.secondary,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sendButtonText: {
    color: '#052E16',
    fontWeight: '800',
  },
});
