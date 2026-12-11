import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AttendanceScreen from '../screens/AttendanceScreen';
import AttendanceQRPage from './AttendanceQRPage';
import { RootStackParamList } from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
            animationDuration: 220,
            contentStyle: { backgroundColor: '#FFF8F6' },
          }}
        >
          <Stack.Screen name="Attendance" component={AttendanceScreen} />
          <Stack.Screen
            name="AttendanceQR"
            component={AttendanceQRPage}
            options={{
              animation: 'slide_from_right',
              animationDuration: 220,
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
