// Animated microphone button
import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withRepeat,
  Easing,
} from 'react-native-reanimated';
import { useAppStore } from '../store/useAppStore';

const MicButton: React.FC<{
  onPressIn: () => void;
  onPressOut: () => void;
  onLongPress: () => void;
}> = ({ onPressIn, onPressOut, onLongPress }) => {
  const voiceStatus = useAppStore((state) => state.voiceStatus);

  // Animation values
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  // Update animations based on voice status
  React.useEffect(() => {
    switch (voiceStatus) {
      case 'idle':
        scale.value = withTiming(1, { duration: 300 });
        opacity.value = withTiming(1, { duration: 300 });
        break;
      case 'listening':
        scale.value = withRepeat(
          withTiming(1.2, { duration: 800, easing: Easing.inOut(Easing.ease) }),
          -1,
          true
        );
        opacity.value = withTiming(1, { duration: 300 });
        break;
      case 'processing':
        scale.value = withTiming(1, { duration: 300 });
        opacity.value = withTiming(0.8, { duration: 300 });
        break;
      case 'speaking':
        scale.value = withRepeat(
          withTiming(1.1, { duration: 600, easing: Easing.inOut(Easing.ease) }),
          -1,
          true
        );
        opacity.value = withTiming(0.9, { duration: 300 });
        break;
      case 'error':
        scale.value = withSequence(
          withTiming(1.3, { duration: 100 }),
          withTiming(1, { duration: 100 }),
          withTiming(1.3, { duration: 100 }),
          withTiming(1, { duration: 100 }),
          withTiming(1.3, { duration: 100 }),
          withTiming(1, { duration: 100 })
        );
        opacity.value = withTiming(1, { duration: 300 });
        break;
    }
  }, [voiceStatus]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const backgroundColorStyle = useAnimatedStyle(() => {
    switch (voiceStatus) {
      case 'idle':
        return { backgroundColor: '#E6F4FE' };
      case 'listening':
        return { backgroundColor: '#3B82F6' };
      case 'processing':
        return { backgroundColor: '#F59E0B' };
      case 'speaking':
        return { backgroundColor: '#10B981' };
      case 'error':
        return { backgroundColor: '#EF4444' };
      default:
        return { backgroundColor: '#E6F4FE' };
    }
  });

  const isSpeaking = voiceStatus === 'speaking';

  return (
    <TouchableOpacity
      style={styles.container}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onLongPress={onLongPress}
      activeOpacity={0.8}
    >
      <Animated.View style={[styles.button, animatedStyle, backgroundColorStyle]}>
        {isSpeaking
          ? <View style={styles.stopIcon} />
          : <View style={styles.micIcon} />
        }
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  micIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E6F4FE',
  },
  stopIcon: {
    width: 22,
    height: 22,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
});

export default MicButton;