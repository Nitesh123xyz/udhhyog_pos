import React from 'react';
import { StatusBar } from 'react-native';
import AttendanceScreen from './src/screens/AttendanceScreen';

export default function App() {
  return (
    <>
      <StatusBar hidden />
      <AttendanceScreen />
    </>
  );
}
