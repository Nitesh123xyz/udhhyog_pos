import React, { useEffect, useState } from 'react';

import {
  View,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  LayoutChangeEvent,
} from 'react-native';

import QRCode from 'react-native-qrcode-svg';

import { SafeAreaView } from 'react-native-safe-area-context';

import { Timer, ArrowLeft } from 'lucide-react-native';

import { FontFamily } from '../constants/fonts';
import Text from '../components/AppText';

// ========================================
// TYPES
// ========================================

interface AttendanceQRScreenProps {
  qrValue: string;

  // Called when the QR expires so the parent can navigate back
  onExpired?: () => void;

  // Optional back button shown when embedded inside another screen
  onBack?: () => void;
}

// ========================================
// CONSTANTS
// ========================================

const QR_EXPIRY_SECONDS = 300;

// ========================================
// MAIN COMPONENT
// ========================================

const AttendanceQRScreen: React.FC<AttendanceQRScreenProps> = ({
  qrValue,
  onExpired,
  onBack,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(QR_EXPIRY_SECONDS);
  const [qrSize, setQrSize] = useState(240);

  const handleQrContainerLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    const nextSize = Math.max(160, Math.floor(Math.min(width, height) - 40));
    setQrSize(currentSize => (currentSize === nextSize ? currentSize : nextSize));
  };

  const isExpired = secondsLeft <= 0;

  // ========================================
  // COUNTDOWN TIMER
  // ========================================

  useEffect(() => {
    if (secondsLeft <= 0) {
      return;
    }

    const interval = setInterval(() => {
      setSecondsLeft(previous => Math.max(previous - 1, 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsLeft]);

  // ========================================
  // AUTO EXIT ON EXPIRY
  // ========================================

  useEffect(() => {
    if (isExpired) {
      onExpired?.();
    }
  }, [isExpired, onExpired]);

  // ========================================
  // RENDER
  // ========================================

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#F5F5F5" barStyle="dark-content" />

      <View style={styles.screenContent}>
        {/* Header */}
        <View style={styles.header}>
          {onBack ? (
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.backButton}
              onPress={onBack}
              accessibilityLabel="Go back"
            >
              <ArrowLeft size={24} color="#261816" />
            </TouchableOpacity>
          ) : null}
          <Text style={styles.headerTitle}>Attendance QR Code</Text>
        </View>

        {/* Main Content - Left/Right Layout */}
        <View style={styles.mainRow}>
          {/* Left - Instruction */}
          <View style={styles.leftSection}>
            <View style={styles.instructionContainer}>
              <Text style={styles.instructionTitle}>Scan to Check In</Text>
              <Text style={styles.instructionText}>
                Point your phone camera at the QR code to mark attendance.
              </Text>
            </View>

            {/* Brightness Reminder */}
            <View style={styles.brightnessCard}>
              <Timer size={22} color="#7F0000" />
              <Text style={styles.brightnessText}>
                Keep screen brightness high for faster scanning
              </Text>
            </View>
          </View>

          {/* Right - QR Card */}
          <View style={styles.rightSection}>
            <View>
              {/* QR CONTAINER */}
              <View
                style={styles.qrContainer}
                onLayout={handleQrContainerLayout}
              >
                <View style={[styles.qrWrapper, isExpired && styles.expiredQR]}>
                  {qrValue ? (
                    <QRCode
                      value={qrValue}
                      size={qrSize}
                      color="#181C1C"
                      backgroundColor="#FFFFFF"
                      quietZone={10}
                      ecl="H"
                    />
                  ) : (
                    <View style={[styles.emptyQR, { width: qrSize, height: qrSize }]}>
                      <Text style={styles.emptyQRText}>
                        QR Code unavailable
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              {/* EXPIRY BAR */}
              {/* <View style={styles.refreshBar}>
                <View style={styles.timerContainer}>
                  <Timer size={22} color="#D97706" />

                  <Text style={styles.statusText}>
                    {isExpired ? 'Expired' : 'Expires in'}
                  </Text>

                  <Text
                    style={[
                      styles.countdownText,
                      isExpired && styles.expiredText,
                    ]}
                  >
                    00:{String(secondsLeft).padStart(2, '0')}
                  </Text>
                </View>
              </View> */}
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default AttendanceQRScreen;

// ========================================
// STYLESHEET
// ========================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },

  screenContent: {
    flex: 1,
    paddingHorizontal: 32,
    paddingVertical: 24,
    gap: 24,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },

  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFF0EE',
    borderWidth: 2,
    borderColor: '#E2BFB9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitle: {
    fontSize: 24,
    // fontWeight: '700',
    color: '#261816',
    fontFamily: FontFamily.OutfitRegular,
  },

  // Main Row - Two Column Layout
  mainRow: {
    flexDirection: 'row',
    gap: 32,
    flex: 1,
  },

  leftSection: {
    flex: 1,
    justifyContent: 'center',
    gap: 24,
  },

  rightSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Instruction
  instructionContainer: {
    gap: 12,
  },

  instructionTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#261816',
    fontFamily: FontFamily.OutfitExtraBold,
  },

  instructionText: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '400',
    color: '#5A413D',
    fontFamily: FontFamily.OutfitRegular,
  },

  // Brightness Card
  brightnessCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 2,
    borderColor: '#E2BFB9',
  },

  brightnessText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#5A413D',
    lineHeight: 22,
    fontFamily: FontFamily.OutfitSemiBold,
  },

  // QR Card
  // qrCard: {
  //   backgroundColor: '#FFFFFF',
  //   borderWidth: 2,
  //   borderColor: '#E2BFB9',
  //   borderRadius: 24,
  //   padding: 32,
  //   gap: 24,
  // },

  qrContainer: {
    width: '100%',
    aspectRatio: 1,
    maxHeight: '100%',
    backgroundColor: '#FFFFFF',
    // borderWidth: 2,
    borderColor: '#E2BFB9',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },

  qrWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  expiredQR: {
    opacity: 0.2,
  },

  emptyQR: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyQRText: {
    fontSize: 16,
    color: '#5A413D',
    fontFamily: FontFamily.OutfitRegular,
  },

  // Expiry Bar
  // refreshBar: {
  //   width: '100%',
  //   paddingTop: 16,
  //   borderTopWidth: 2,
  //   borderTopColor: '#E2BFB9',
  //   flexDirection: 'row',
  //   alignItems: 'center',
  //   justifyContent: 'space-between',
  //   gap: 12,
  // },

  // timerContainer: {
  //   flexDirection: 'row',
  //   alignItems: 'center',
  //   gap: 12,
  //   flexShrink: 1,
  // },

  // statusText: {
  //   fontSize: 16,
  //   color: '#5A413D',
  //   fontFamily: FontFamily.OutfitRegular,
  // },

  // countdownText: {
  //   fontSize: 28,
  //   fontWeight: '700',
  //   color: '#7F0000',
  //   fontVariant: ['tabular-nums'],
  //   fontFamily: FontFamily.OutfitBold,
  // },

  // expiredText: {
  //   color: '#BA1A1A',
  // },
});
