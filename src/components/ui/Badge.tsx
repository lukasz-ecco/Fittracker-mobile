import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle, TextStyle } from 'react-native';

export type BadgeVariant = 'success' | 'info' | 'warning' | 'danger' | 'purple' | 'neutral';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps {
  label: string;
  icon?: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  icon,
  variant = 'neutral',
  size = 'md',
  style,
  textStyle,
}) => {
  const variantStyles = {
    success: styles.successBadge,
    info: styles.infoBadge,
    warning: styles.warningBadge,
    danger: styles.dangerBadge,
    purple: styles.purpleBadge,
    neutral: styles.neutralBadge,
  }[variant];

  const variantTextStyles = {
    success: styles.successText,
    info: styles.infoText,
    warning: styles.warningText,
    danger: styles.dangerText,
    purple: styles.purpleText,
    neutral: styles.neutralText,
  }[variant];

  const sizeStyles = {
    sm: styles.sizeSm,
    md: styles.sizeMd,
  }[size];

  const sizeTextStyles = {
    sm: styles.textSm,
    md: styles.textMd,
  }[size];

  return (
    <View style={[styles.baseBadge, sizeStyles, variantStyles, style]}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={[styles.baseText, sizeTextStyles, variantTextStyles, textStyle]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  baseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  iconContainer: {
    marginRight: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  baseText: {
    fontWeight: '600',
  },

  // Rozmiary
  sizeSm: {
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
  },
  sizeMd: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  textSm: {
    fontSize: 10,
  },
  textMd: {
    fontSize: 11,
  },

  // Warianty kolorystyczne
  successBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  successText: {
    color: '#10B981',
  },

  infoBadge: {
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    borderColor: 'rgba(59, 130, 246, 0.25)',
  },
  infoText: {
    color: '#3B82F6',
  },

  warningBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderColor: 'rgba(245, 158, 11, 0.25)',
  },
  warningText: {
    color: '#F59E0B',
  },

  dangerBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderColor: 'rgba(239, 68, 68, 0.25)',
  },
  dangerText: {
    color: '#EF4444',
  },

  purpleBadge: {
    backgroundColor: 'rgba(168, 85, 247, 0.12)',
    borderColor: 'rgba(168, 85, 247, 0.25)',
  },
  purpleText: {
    color: '#C084FC',
  },

  neutralBadge: {
    backgroundColor: 'rgba(156, 163, 175, 0.12)',
    borderColor: 'rgba(156, 163, 175, 0.25)',
  },
  neutralText: {
    color: '#9CA3AF',
  },
});
