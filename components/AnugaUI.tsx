import React from 'react';
import { View, StyleSheet, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { 
  Card as PaperCard, 
  Text, 
  Button as PaperButton, 
  Surface,
  IconButton,
  Chip,
  Avatar
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { AnugaColors, AnugaSpacing, AnugaBorderRadius, AnugaShadows, AnugaTypography, AnugaCommonStyles, TextFix } from '../config/theme';

// Enhanced Card Component with Indian artisan styling
interface AnugaCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  headerTitle?: string;
  headerSubtitle?: string;
  headerIcon?: string;
  variant?: 'default' | 'header' | 'accent' | 'minimal';
  onPress?: () => void;
}

export const AnugaCard: React.FC<AnugaCardProps> = ({
  children,
  style,
  headerTitle,
  headerSubtitle,
  headerIcon,
  variant = 'default',
  onPress,
}) => {
  const getCardStyle = () => {
    switch (variant) {
      case 'header':
        return {
          ...AnugaCommonStyles.headerCard,
          backgroundColor: AnugaColors.saffron,
        };
      case 'accent':
        return {
          ...AnugaCommonStyles.card,
          backgroundColor: AnugaColors.sandalwood,
          borderLeftWidth: 4,
          borderLeftColor: AnugaColors.indigo,
        };
      case 'minimal':
        return {
          ...AnugaCommonStyles.card,
          ...AnugaShadows.sm,
          backgroundColor: AnugaColors.linen,
        };
      default:
        return AnugaCommonStyles.card;
    }
  };

  const CardComponent = onPress ? TouchableOpacity : View;

  return (
    <CardComponent 
      style={[getCardStyle(), style]} 
      onPress={onPress}
      activeOpacity={onPress ? 0.8 : 1}
    >
      {headerTitle && (
        <View style={styles.cardHeader}>
          {headerIcon && (
            <Text style={[styles.headerIcon, { color: variant === 'header' ? AnugaColors.whiteText : AnugaColors.saffron }]}>
              {headerIcon}
            </Text>
          )}
          <View style={styles.headerTextContainer}>
            <Text style={[
              styles.headerTitle, 
              { color: variant === 'header' ? AnugaColors.whiteText : AnugaColors.primaryText }
            ]}>
              {headerTitle}
            </Text>
            {headerSubtitle && (
              <Text style={[
                styles.headerSubtitle,
                { color: variant === 'header' ? AnugaColors.sandalwood : AnugaColors.secondaryText }
              ]}>
                {headerSubtitle}
              </Text>
            )}
          </View>
        </View>
      )}
      {children}
    </CardComponent>
  );
};

// Enhanced Button Component
interface AnugaButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'accent' | 'minimal';
  size?: 'small' | 'medium' | 'large';
  icon?: string;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  fullWidth?: boolean;
}

export const AnugaButton: React.FC<AnugaButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  icon,
  loading = false,
  disabled = false,
  style,
  fullWidth = false,
}) => {
  const getButtonColors = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: AnugaColors.saffron,
          textColor: AnugaColors.whiteText,
          gradient: [AnugaColors.saffron, AnugaColors.deepSaffron],
        };
      case 'secondary':
        return {
          backgroundColor: AnugaColors.indigo,
          textColor: AnugaColors.whiteText,
          gradient: [AnugaColors.indigo, AnugaColors.lightIndigo],
        };
      case 'accent':
        return {
          backgroundColor: AnugaColors.terracotta,
          textColor: AnugaColors.whiteText,
          gradient: [AnugaColors.terracotta, AnugaColors.deepTerracotta],
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          textColor: AnugaColors.saffron,
          borderColor: AnugaColors.saffron,
          borderWidth: 1,
        };
      case 'minimal':
        return {
          backgroundColor: AnugaColors.linen,
          textColor: AnugaColors.primaryText,
        };
      default:
        return {
          backgroundColor: AnugaColors.saffron,
          textColor: AnugaColors.whiteText,
          gradient: [AnugaColors.saffron, AnugaColors.deepSaffron],
        };
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'small':
        return {
          paddingVertical: AnugaSpacing.xs + 2,
          paddingHorizontal: AnugaSpacing.sm + 4,
          fontSize: AnugaTypography.sizes.sm,
        };
      case 'large':
        return {
          paddingVertical: AnugaSpacing.base,
          paddingHorizontal: AnugaSpacing.lg + 8,
          fontSize: AnugaTypography.sizes.lg,
        };
      default:
        return {
          paddingVertical: AnugaSpacing.sm + 2,
          paddingHorizontal: AnugaSpacing.base + 4,
          fontSize: AnugaTypography.sizes.base,
        };
    }
  };

  const colors = getButtonColors();
  const sizeStyle = getSizeStyle();

  if (colors.gradient && variant !== 'outline' && variant !== 'minimal') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        style={[
          styles.buttonBase,
          {
            width: fullWidth ? '100%' : 'auto',
            opacity: disabled ? 0.6 : 1,
          },
          style,
        ]}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={colors.gradient as [string, string]}
          style={[
            styles.gradientButton,
            {
              paddingVertical: sizeStyle.paddingVertical,
              paddingHorizontal: sizeStyle.paddingHorizontal,
            },
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.buttonContent}>
            {icon && <Text style={[styles.buttonIcon, { color: colors.textColor }]}>{icon}</Text>}
            <Text style={[styles.buttonText, { color: colors.textColor, fontSize: sizeStyle.fontSize }]}>
              {title}
            </Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.buttonBase,
        {
          backgroundColor: colors.backgroundColor,
          borderColor: colors.borderColor,
          borderWidth: colors.borderWidth || 0,
          paddingVertical: sizeStyle.paddingVertical,
          paddingHorizontal: sizeStyle.paddingHorizontal,
          width: fullWidth ? '100%' : 'auto',
          opacity: disabled ? 0.6 : 1,
        },
        style,
      ]}
      activeOpacity={0.8}
    >
      <View style={styles.buttonContent}>
        {icon && <Text style={[styles.buttonIcon, { color: colors.textColor }]}>{icon}</Text>}
        <Text style={[styles.buttonText, { color: colors.textColor, fontSize: sizeStyle.fontSize }]}>
          {title}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

// Status Indicator Component
interface StatusIndicatorProps {
  status: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  text: string;
  icon?: string;
  size?: 'small' | 'medium';
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  text,
  icon,
  size = 'medium',
}) => {
  const getStatusColors = () => {
    switch (status) {
      case 'success':
        return { backgroundColor: '#E8F5E8', textColor: '#2E7D32', borderColor: '#4CAF50' };
      case 'warning':
        return { backgroundColor: '#FFF8E1', textColor: '#F57C00', borderColor: '#FFC107' };
      case 'error':
        return { backgroundColor: '#FFEBEE', textColor: '#C62828', borderColor: '#F44336' };
      case 'info':
        return { backgroundColor: '#E3F2FD', textColor: '#1565C0', borderColor: '#2196F3' };
      default:
        return { backgroundColor: AnugaColors.linen, textColor: AnugaColors.primaryText, borderColor: AnugaColors.stone };
    }
  };

  const colors = getStatusColors();
  const isSmall = size === 'small';

  return (
    <View style={[
      styles.statusIndicator,
      {
        backgroundColor: colors.backgroundColor,
        borderColor: colors.borderColor,
        paddingVertical: isSmall ? AnugaSpacing.xs : AnugaSpacing.xs + 2,
        paddingHorizontal: isSmall ? AnugaSpacing.sm : AnugaSpacing.sm + 4,
      },
    ]}>
      {icon && (
        <Text style={[styles.statusIcon, { fontSize: isSmall ? 12 : 14 }]}>
          {icon}
        </Text>
      )}
      <Text style={[
        styles.statusText,
        {
          color: colors.textColor,
          fontSize: isSmall ? AnugaTypography.sizes.xs : AnugaTypography.sizes.sm,
        },
      ]}>
        {text}
      </Text>
    </View>
  );
};

// Quick Stats Component
interface QuickStatProps {
  label: string;
  value: string | number;
  icon?: string;
  change?: {
    value: string;
    type: 'increase' | 'decrease' | 'neutral';
  };
  color?: 'saffron' | 'indigo' | 'terracotta' | 'success' | 'warning';
}

export const QuickStat: React.FC<QuickStatProps> = ({
  label,
  value,
  icon,
  change,
  color = 'saffron',
}) => {
  const getColorScheme = () => {
    switch (color) {
      case 'saffron':
        return { primary: AnugaColors.saffron, background: AnugaColors.sandalwood };
      case 'indigo':
        return { primary: AnugaColors.indigo, background: '#E8E3F3' };
      case 'terracotta':
        return { primary: AnugaColors.terracotta, background: '#F5E6D3' };
      case 'success':
        return { primary: AnugaColors.success, background: '#E8F5E8' };
      case 'warning':
        return { primary: AnugaColors.warning, background: '#FFF8E1' };
      default:
        return { primary: AnugaColors.saffron, background: AnugaColors.sandalwood };
    }
  };

  const colorScheme = getColorScheme();
  
  const getChangeColor = () => {
    if (!change) return AnugaColors.secondaryText;
    switch (change.type) {
      case 'increase': return AnugaColors.success;
      case 'decrease': return AnugaColors.error;
      default: return AnugaColors.secondaryText;
    }
  };

  const getChangeIcon = () => {
    if (!change) return '';
    switch (change.type) {
      case 'increase': return '↗️';
      case 'decrease': return '↘️';
      default: return '→';
    }
  };

  return (
    <View style={[styles.quickStat, { backgroundColor: colorScheme.background }]}>
      <View style={styles.quickStatHeader}>
        {icon && <Text style={styles.quickStatIcon}>{icon}</Text>}
        <Text style={styles.quickStatLabel}>{label}</Text>
      </View>
      <Text style={[styles.quickStatValue, { color: colorScheme.primary }]}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </Text>
      {change && (
        <Text style={[styles.quickStatChange, { color: getChangeColor() }]}>
          {getChangeIcon()} {change.value}
        </Text>
      )}
    </View>
  );
};

// Screen Header Component
interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  rightAction?: {
    icon: string;
    onPress: () => void;
  };
  variant?: 'default' | 'gradient';
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  rightAction,
  variant = 'default',
}) => {
  const HeaderContent = () => (
    <View style={styles.screenHeaderContent}>
      <View style={styles.screenHeaderText}>
        <Text style={[
          styles.screenHeaderTitle,
          { color: variant === 'gradient' ? AnugaColors.whiteText : AnugaColors.primaryText }
        ]}>
          {title}
        </Text>
        {subtitle && (
          <Text style={[
            styles.screenHeaderSubtitle,
            { color: variant === 'gradient' ? AnugaColors.sandalwood : AnugaColors.secondaryText }
          ]}>
            {subtitle}
          </Text>
        )}
      </View>
      {rightAction && (
        <IconButton
          icon={rightAction.icon}
          size={24}
          onPress={rightAction.onPress}
          iconColor={variant === 'gradient' ? AnugaColors.whiteText : AnugaColors.saffron}
        />
      )}
    </View>
  );

  if (variant === 'gradient') {
    return (
      <LinearGradient
        colors={[AnugaColors.saffron, AnugaColors.deepSaffron]}
        style={styles.screenHeaderGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <HeaderContent />
      </LinearGradient>
    );
  }

  return (
    <View style={styles.screenHeader}>
      <HeaderContent />
    </View>
  );
};

const styles = StyleSheet.create({
  // Card styles
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: AnugaSpacing.base,
    paddingVertical: AnugaSpacing.sm,
    minHeight: 40, // Ensure minimum height for text
  },
  headerIcon: {
    fontSize: 24,
    marginRight: AnugaSpacing.sm,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: AnugaTypography.sizes.xl,
    fontWeight: AnugaTypography.weights.semibold,
    marginBottom: 2,
    lineHeight: AnugaTypography.sizes.xl * 1.4,
    paddingVertical: 4,
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontSize: AnugaTypography.sizes.sm,
    fontWeight: AnugaTypography.weights.normal,
  },

  // Button styles
  buttonBase: {
    borderRadius: AnugaBorderRadius.base,
    ...AnugaShadows.sm,
    alignSelf: 'flex-start',
  },
  gradientButton: {
    borderRadius: AnugaBorderRadius.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonIcon: {
    marginRight: AnugaSpacing.xs,
    fontSize: 16,
  },
  buttonText: {
    fontWeight: AnugaTypography.weights.semibold,
  },

  // Status indicator styles
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: AnugaBorderRadius.base,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  statusIcon: {
    marginRight: AnugaSpacing.xs,
  },
  statusText: {
    fontWeight: AnugaTypography.weights.medium,
  },

  // Quick stat styles
  quickStat: {
    padding: AnugaSpacing.base,
    borderRadius: AnugaBorderRadius.lg,
    ...AnugaShadows.sm,
    minWidth: 120,
  },
  quickStatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: AnugaSpacing.xs,
  },
  quickStatIcon: {
    fontSize: 16,
    marginRight: AnugaSpacing.xs,
  },
  quickStatLabel: {
    fontSize: AnugaTypography.sizes.sm,
    color: AnugaColors.secondaryText,
    fontWeight: AnugaTypography.weights.medium,
    flex: 1,
  },
  quickStatValue: {
    fontSize: AnugaTypography.sizes['2xl'],
    fontWeight: AnugaTypography.weights.bold,
    marginBottom: 2,
  },
  quickStatChange: {
    fontSize: AnugaTypography.sizes.xs,
    fontWeight: AnugaTypography.weights.medium,
  },

  // Screen header styles
  screenHeader: {
    paddingHorizontal: AnugaSpacing.base,
    paddingVertical: AnugaSpacing.lg,
    paddingTop: AnugaSpacing['2xl'], // Extra top padding for full screen
    backgroundColor: AnugaColors.offWhite,
    borderBottomWidth: 1,
    borderBottomColor: AnugaColors.mutedText,
  },
  screenHeaderGradient: {
    paddingHorizontal: AnugaSpacing.base,
    paddingVertical: AnugaSpacing.lg,
    paddingTop: AnugaSpacing['2xl'], // Extra top padding for full screen
    ...AnugaShadows.base,
  },
  screenHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  screenHeaderText: {
    flex: 1,
  },
  screenHeaderTitle: {
    fontSize: AnugaTypography.sizes['3xl'],
    fontWeight: AnugaTypography.weights.bold,
    marginBottom: 4,
    lineHeight: AnugaTypography.sizes['3xl'] * 1.3,
    includeFontPadding: false,
    paddingVertical: 2,
  },
  screenHeaderSubtitle: {
    fontSize: AnugaTypography.sizes.base,
    fontWeight: AnugaTypography.weights.normal,
    lineHeight: AnugaTypography.sizes.base * 1.5,
    includeFontPadding: false,
  },
});