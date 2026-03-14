import { View, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';

/**
 * Function 7.2: GlassmorphismCard
 *
 * Creates a glassmorphism-style card using expo-blur (BlurView) +
 * semi-transparent background + border. Demonstrates Advanced Styling
 * that is modern and UI-forward for mobile. (Function 7.2)
 *
 * @param {ReactNode} children
 * @param {Object} style - Additional style overrides
 * @param {number} intensity - Blur intensity (0-100)
 */
const GlassmorphismCard = ({ children, style, intensity = 20 }) => {
  const borderRadius = style?.borderRadius ?? 20;

  return (
    <View style={[styles.wrapper, { borderRadius }, style]}>
      <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={[styles.border, { borderRadius }]} pointerEvents="none" />
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  border: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  content: {
    padding: 16,
  },
});

export default GlassmorphismCard;
