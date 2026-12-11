import React from 'react';

import { NativeStackScreenProps } from '@react-navigation/native-stack';

import AttendanceQRScreen from '../screens/AttendanceQRScreen';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'AttendanceQR'>;

export default function AttendanceQRPage({ navigation }: Props) {
  return (
    <AttendanceQRScreen
      qrValue="INITIAL_SERVER_GENERATED_TOKEN"
      onExpired={() => navigation.goBack()}
      onBack={() => navigation.goBack()}
    />
  );
}
