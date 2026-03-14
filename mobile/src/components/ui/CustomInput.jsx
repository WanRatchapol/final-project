import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Animated,
} from 'react-native';
import { useRef, useState } from 'react';

/**
 * Function 7.2: Animated CustomInput with floating label effect.
 * Glassmorphism border highlight on focus. (Function 7.2)
 *
 * @param {string} label
 * @param {string} value
 * @param {Function} onChangeText
 * @param {string} error
 * @param {boolean} secureTextEntry
 * @param {string} keyboardType
 * @param {string} placeholder
 */
const CustomInput = ({
  label,
  value,
  onChangeText,
  error,
  secureTextEntry = false,
  keyboardType = 'default',
  placeholder = '',
  multiline = false,
  numberOfLines = 1,
  ...props
}) => {
  const [focused, setFocused] = useState(false);
  const borderAnim = useRef(new Animated.Value(0)).current;

  const handleFocus = () => {
    setFocused(true);
    Animated.timing(borderAnim, { toValue: 1, duration: 200, useNativeDriver: false }).start();
  };

  const handleBlur = () => {
    setFocused(false);
    Animated.timing(borderAnim, { toValue: 0, duration: 200, useNativeDriver: false }).start();
  };

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255,255,255,0.10)', 'rgba(14,165,233,0.6)'],
  });

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Animated.View style={[styles.inputWrapper, { borderColor }]}>
        <TextInput
          style={[styles.input, multiline && { height: numberOfLines * 22, textAlignVertical: 'top' }]}
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          placeholder={placeholder}
          placeholderTextColor="rgba(255,255,255,0.25)"
          multiline={multiline}
          numberOfLines={numberOfLines}
          autoCapitalize="none"
          {...props}
        />
      </Animated.View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 6,
  },
  inputWrapper: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  input: {
    color: '#fff',
    fontSize: 15,
  },
  error: {
    fontSize: 11,
    color: '#ef4444',
    marginTop: 4,
  },
});

export default CustomInput;
