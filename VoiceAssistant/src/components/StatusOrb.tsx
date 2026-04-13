// Visual AI state indicator
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';

interface StatusOrbProps {
  status: 'idle' | 'listening' | 'processing' | 'speaking' | 'error';
}

const StatusOrb: React.FC<StatusOrbProps> = ({ status }) => {
  const pulseScale = useSharedValue(1);
  const rotation = useSharedValue(0);
  const ringScale = useSharedValue(1);
  const shakeTranslate = useSharedValue(0);

  React.useEffect(() => {
    // Reset all animations
    pulseScale.value = 1;
    rotation.value = 0;
    ringScale.value = 1;
    shakeTranslate.value = 0;

    switch (status) {
      case 'idle':
        // Slow 3s pulse scaling from 1.0 to 1.05
        pulseScale.value = withRepeat(
          withTiming(1.05, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          -1,
          true
        );
        break;
      case 'listening':
        // Fast 0.8s pulse scaling from 1.0 to 1.15, with two expanding transparent ring views
        pulseScale.value = withRepeat(
          withTiming(1.15, { duration: 400, easing: Easing.inOut(Easing.ease) }),
          -1,
          true
        );
        break;
      case 'processing':
        // Rotating border ring around the orb
        rotation.value = withRepeat(
          withTiming(360, { duration: 2000, easing: Easing.linear }),
          -1,
          false
        );
        break;
      case 'speaking':
        // Smooth breathing cycle scaling 1.0 → 1.1 → 1.0
        pulseScale.value = withRepeat(
          withSequence(
            withTiming(1.1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
            withTiming(1.0, { duration: 1000, easing: Easing.inOut(Easing.ease) })
          ),
          -1,
          false
        );
        break;
      case 'error':
        // Horizontal shake animation translating ±8px repeated 3 times
        shakeTranslate.value = withSequence(
          withTiming(8, { duration: 100, easing: Easing.linear }),
          withTiming(-8, { duration: 200, easing: Easing.linear }),
          withTiming(8, { duration: 200, easing: Easing.linear }),
          withTiming(-8, { duration: 200, easing: Easing.linear }),
          withTiming(8, { duration: 200, easing: Easing.linear }),
          withTiming(0, { duration: 100, easing: Easing.linear })
        );
        break;
    }
  }, [status]);

  const orbAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: pulseScale.value },
      { translateX: shakeTranslate.value },
    ],
  }));

  const ringAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${rotation.value}deg` },
      { scale: ringScale.value },
    ],
  }));

  const getOrbColor = () => {
    switch (status) {
      case 'idle':
        return '#9CA3AF'; // Gray
      case 'listening':
        return '#3B82F6'; // Blue
      case 'processing':
        return '#F59E0B'; // Amber
      case 'speaking':
        return '#10B981'; // Green
      case 'error':
        return '#EF4444'; // Red
      default:
        return '#9CA3AF';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'idle':
        return 'Ready';
      case 'listening':
        return 'Listening...';
      case 'processing':
        return 'Processing...';
      case 'speaking':
        return 'Speaking...';
      case 'error':
        return 'Error';
      default:
        return 'Ready';
    }
  };

  return (
    <View style={styles.container}>
      {/* Expanding rings for listening state */}
      {status === 'listening' && (
        <>
          <Animated.View
            style={[
              styles.expandingRing,
              ringAnimatedStyle,
              { borderColor: '#3B82F6' }
            ]}
          />
          <Animated.View
            style={[
              styles.expandingRing,
              styles.expandingRingSecondary,
              ringAnimatedStyle,
              { borderColor: '#3B82F6', animationDelay: '0.4s' }
            ]}
          />
        </>
      )}

      <Animated.View
        style={[
          styles.orb,
          orbAnimatedStyle,
          { backgroundColor: getOrbColor() }
        ]}
      >
        {/* Inner dot for visual interest */}
        <View style={styles.innerDot} />
      </Animated.View>

      <Text style={styles.statusText}>{getStatusText()}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  orb: {
    width: 160,
    height: 160,
    borderRadius: 80,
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
  innerDot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  expandingRing: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
    opacity: 0.5,
  },
  expandingRingSecondary: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 2,
    opacity: 0.3,
  },
  statusText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});

export default StatusOrb;