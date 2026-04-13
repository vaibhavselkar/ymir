// Recent actions feed
import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, {
  SlideInDown,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { ActionLogEntry } from '../store/useAppStore';

interface ActionLogProps {
  entries: ActionLogEntry[];
}

const ActionLog: React.FC<ActionLogProps> = ({ entries }) => {
  const getEmojiForTool = (toolUsed: string) => {
    switch (toolUsed) {
      case 'createCalendarEvent':
        return '📅';
      case 'appendToGoogleSheet':
        return '📊';
      case 'createProjectDoc':
        return '📄';
      default:
        return '⚙️';
    }
  };

  const getBorderColor = (success: boolean) => {
    return success ? '#10B981' : '#EF4444';
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return `${diffInSeconds}s ago`;
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes}m ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours}h ago`;
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days}d ago`;
    }
  };

  const renderItem = ({ item }: { item: ActionLogEntry }) => (
    <Animated.View
      style={[
        styles.entryContainer,
        { borderLeftColor: getBorderColor(item.success) }
      ]}
      entering={SlideInDown}
      exiting={FadeOut}
    >
      <View style={styles.entryContent}>
        <View style={styles.entryHeader}>
          <Text style={styles.entryEmoji}>{getEmojiForTool(item.toolUsed)}</Text>
          <Text style={styles.entrySummary}>{item.summary}</Text>
        </View>
        <Text style={styles.entryTime}>{formatTime(item.timestamp)}</Text>
      </View>
    </Animated.View>
  );

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No recent actions</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recent Actions</Text>
      <FlatList
        data={entries}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyComponent}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  listContent: {
    paddingBottom: 20,
  },
  entryContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  entryContent: {
    flex: 1,
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  entryEmoji: {
    fontSize: 20,
    marginRight: 12,
  },
  entrySummary: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  entryTime: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 32,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
});

export default ActionLog;