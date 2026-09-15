import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacityProps,
  View,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'glass';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface CustomButtonProps extends TouchableOpacityProps {
  title?: string;
  isLoading?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  textStyle?: StyleProp<TextStyle>;
}

export const CustomButton: React.FC<CustomButtonProps> = ({
  title,
  isLoading = false,
  variant = 'primary',
  size = 'lg',
  fullWidth,
  style,
  textStyle,
  disabled,
  icon,
  iconPosition = 'left',
  ...props
}) => {
  // Domyślnie dla 'lg' przycisk jest pełnej szerokości (np. w formularzach), a dla 'sm' i 'md' dopasowuje się do treści
  const isFullWidth = fullWidth !== undefined ? fullWidth : size === 'lg';

  const sizeStyles = {
    sm: styles.sizeSm,
    md: styles.sizeMd,
    lg: styles.sizeLg,
  }[size];

  const sizeTextStyles = {
    sm: styles.textSm,
    md: styles.textMd,
    lg: styles.textLg,
  }[size];

  const variantStyles = {
    primary: styles.primaryButton,
    secondary: styles.secondaryButton,
    outline: styles.outlineButton,
    danger: styles.dangerButton,
    ghost: styles.ghostButton,
    glass: styles.glassButton,
  }[variant];

  const variantTextStyles = {
    primary: styles.primaryText,
    secondary: styles.secondaryText,
    outline: styles.outlineText,
    danger: styles.dangerText,
    ghost: styles.ghostText,
    glass: styles.glassText,
  }[variant];

  const indicatorColor =
    variant === 'primary' || variant === 'danger'
      ? '#FFFFFF'
      : variant === 'outline'
      ? '#3B82F6'
      : '#9CA3AF';

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      style={[
        styles.baseButton,
        sizeStyles,
        variantStyles,
        isFullWidth && styles.fullWidth,
        disabled && styles.disabledButton,
        style,
      ]}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={indicatorColor} />
      ) : (
        <View style={styles.contentRow}>
          {icon && iconPosition === 'left' && (
            <View style={[styles.iconContainer, title ? styles.iconLeft : null]}>
              {icon}
            </View>
          )}

          {title ? (
            <Text
              style={[
                styles.baseText,
                sizeTextStyles,
                variantTextStyles,
                disabled && styles.disabledText,
                textStyle,
              ]}
              numberOfLines={1}
            >
              {title}
            </Text>
          ) : null}

          {icon && iconPosition === 'right' && (
            <View style={[styles.iconContainer, title ? styles.iconRight : null]}>
              {icon}
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  baseButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconLeft: {
    marginRight: 6,
  },
  iconRight: {
    marginLeft: 6,
  },

  // Rozmiary
  sizeSm: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  sizeMd: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  sizeLg: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginVertical: 4,
  },

  // Warianty tła i obramowania
  primaryButton: {
    backgroundColor: '#2563EB', // Blue-600
  },
  secondaryButton: {
    backgroundColor: '#334155', // Slate-700
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  dangerButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  ghostButton: {
    backgroundColor: 'transparent',
  },
  glassButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  disabledButton: {
    backgroundColor: 'rgba(55, 65, 81, 0.5)',
    borderColor: 'rgba(55, 65, 81, 0.5)',
    opacity: 0.6,
  },

  // Teksty bazowe
  baseText: {
    fontWeight: '600',
    textAlign: 'center',
  },
  textSm: {
    fontSize: 12,
  },
  textMd: {
    fontSize: 14,
  },
  textLg: {
    fontSize: 15,
  },

  // Kolory tekstów
  primaryText: {
    color: '#FFFFFF',
  },
  secondaryText: {
    color: '#F8FAFC',
  },
  outlineText: {
    color: '#3B82F6',
  },
  dangerText: {
    color: '#EF4444',
  },
  ghostText: {
    color: '#9CA3AF',
  },
  glassText: {
    color: '#D1D5DB',
  },
  disabledText: {
    color: '#6B7280',
  },
});
