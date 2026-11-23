import React from 'react';
import { View, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { StackActions } from '@react-navigation/native';

interface CustomTabBarProps {
  state: any;
  descriptors: any;
  navigation: any;
}

const { width } = Dimensions.get('window');

const TAB_BAR_WIDTH = width * 0.9;
const TAB_ITEM_WIDTH = TAB_BAR_WIDTH / 4;

export function CustomTabBar({ state, descriptors, navigation }: CustomTabBarProps) {
  return (
    <View style={styles.container}>
      <BlurView intensity={30} tint="dark" style={styles.blurView}>
        <View style={styles.contentContainer}>
          {state.routes.map((route: any, index: number) => {
            const { options } = descriptors[route.key];
            const isFocused = state.index === index;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (event.defaultPrevented) return;

              if (isFocused) {
                // Jeśli zakładka jest już aktywna, ponowne kliknięcie resetuje stos do ekranu początkowego
                if (route.state?.key) {
                  navigation.dispatch({
                    ...StackActions.popToTop(),
                    target: route.state.key,
                  });
                } else {
                  navigation.navigate(route.name, { screen: 'index' });
                }
              } else {
                // Przy przejściu z innej zakładki zawsze otwieramy ekran główny danej zakładki (index)
                if (route.state?.key) {
                  navigation.dispatch({
                    ...StackActions.popToTop(),
                    target: route.state.key,
                  });
                }
                navigation.navigate(route.name, { screen: 'index' });
              }
            };

            let iconName: keyof typeof Ionicons.glyphMap = 'clipboard-outline';
            if (route.name === 'index') iconName = isFocused ? 'home' : 'home-outline';
            if (route.name === 'workouts') iconName = isFocused ? 'barbell' : 'barbell-outline';
            if (route.name === 'plans') iconName = isFocused ? 'clipboard' : 'clipboard-outline';
            if (route.name === 'trainers') iconName = isFocused ? 'people' : 'people-outline';
            if (route.name === 'trainees') iconName = isFocused ? 'body' : 'body-outline';
            if (route.name === 'profile') iconName = isFocused ? 'person' : 'person-outline';

            // Nie pokazujemy zakładki, jeśli href jest ukryte (zwraca null w opcjach)
            if ((options as any).href === null) return null;

            return (
              <TabBarItem 
                key={route.key}
                isFocused={isFocused} 
                onPress={onPress} 
                iconName={iconName} 
              />
            );
          })}
        </View>
      </BlurView>
    </View>
  );
}

// Osobny komponent by prawidłowo używać hooków Reanimated
function TabBarItem({ isFocused, onPress, iconName }: { isFocused: boolean; onPress: () => void; iconName: keyof typeof Ionicons.glyphMap }) {
  const animatedIconStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: withSpring(isFocused ? 1.2 : 1) }],
      opacity: withSpring(isFocused ? 1 : 0.6),
    };
  }, [isFocused]);

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      onPress={onPress}
      style={styles.tabItem}
    >
      <Animated.View style={animatedIconStyle}>
        <Ionicons
          name={iconName}
          size={24}
          color={isFocused ? '#3B82F6' : '#9CA3AF'} // Blue-500 dla aktywnego, Gray-400 dla nieaktywnego
        />
      </Animated.View>
      {isFocused && <View style={styles.indicatorInner} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 24,
    width: TAB_BAR_WIDTH,
    alignSelf: 'center',
    borderRadius: 30,
    overflow: 'hidden', // Potrzebne by BlurView nie wychodziło poza zaokrąglenia
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  blurView: {
    backgroundColor: 'rgba(17, 24, 39, 0.75)', // Dodatkowe zaciemnienie dla lepszego kontrastu (Gray-900)
  },
  contentContainer: {
    flexDirection: 'row',
    height: 64,
    alignItems: 'center',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    zIndex: 2,
  },
  indicatorInner: {
    position: 'absolute',
    bottom: 8,
    width: 24,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#3B82F6', // Blue-500
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 4,
  }
});
