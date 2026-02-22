import React, { useState } from 'react';
import { TextInput, StyleSheet, View, TouchableOpacity, Text } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';

interface InputBoxProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  secureTextEntry?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  textAlignVertical?: 'top' | 'center' | 'bottom';
  keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad' | 'ascii-capable';
  maxLength?: number;
  autoFocus?: boolean;
  error?: string | null;
  onFocus?: () => void;
  onBlur?: () => void;
}

export default function InputBox({
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  multiline = false,
  numberOfLines = 1,
  textAlignVertical = 'center',
  keyboardType = 'default',
  maxLength,
  autoFocus = false,
  error,
  onFocus,
  onBlur,
  ...props
}: InputBoxProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  const borderColor = error ? COLORS.error : isFocused ? COLORS.primary : COLORS.border;
  const backgroundColor = isFocused ? `${COLORS.card}CC` : COLORS.card;

  return (
    <View style={styles.container}>
      <View 
        style={[
          styles.inputContainer,
          { 
            borderColor,
            backgroundColor,
            minHeight: multiline ? 120 : 56,
            alignItems: multiline ? 'flex-start' : 'center',
          }
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.placeholder}
          secureTextEntry={secureTextEntry && !showPassword}
          multiline={multiline}
          numberOfLines={numberOfLines}
          textAlignVertical={multiline ? 'top' : textAlignVertical}
          keyboardType={keyboardType}
          maxLength={maxLength}
          autoFocus={autoFocus}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={[
            styles.input,
            multiline && styles.multilineInput,
            secureTextEntry && styles.passwordInput
          ]}
          {...props}
        />
        
        {secureTextEntry && (
          <TouchableOpacity 
            style={styles.eyeButton}
            onPress={() => setShowPassword(!showPassword)}
            activeOpacity={0.7}
          >
            <Ionicons 
              name={showPassword ? 'eye-off-outline' : 'eye-outline'} 
              size={20} 
              color={COLORS.textSecondary} 
            />
          </TouchableOpacity>
        )}
      </View>
      
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}
      
      {maxLength && value.length > 0 && (
        <Text style={styles.charCount}>
          {value.length}/{maxLength}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputContainer: {
    borderWidth: 1,
    borderRadius: SIZES.borderRadius,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  input: {
    flex: 1,
    color: COLORS.text,
    padding: SIZES.padding,
    fontSize: 16,
    paddingRight: 40,
  },
  multilineInput: {
    paddingTop: SIZES.padding,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeButton: {
    position: 'absolute',
    right: SIZES.padding,
    padding: 4,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 14,
    marginTop: 4,
    marginLeft: 4,
  },
  charCount: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 4,
    textAlign: 'right',
    marginRight: 4,
  },
});
