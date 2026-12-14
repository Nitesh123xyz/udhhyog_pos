import React, { useEffect, useState } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
  ActivityIndicator,
  LayoutChangeEvent,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  QrCode,
  ArrowRight,
  Sun,
  Cloud,
  CloudSun,
  Droplets,
  Timer,
  RefreshCw,
} from 'lucide-react-native';

import { FontFamily } from '../constants/fonts';
import Text from '../components/AppText';

const QR_EXPIRY_SECONDS = 3;

export default function AttendanceScreen() {
  const { width } = useWindowDimensions();
  const isCompactLayout = width < 900;
  const [currentTime, setCurrentTime] = useState(new Date());
  const [qrStatus, setQrStatus] = useState<
    'idle' | 'loading' | 'active' | 'expired'
  >('idle');
  const [qrValue, setQrValue] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(QR_EXPIRY_SECONDS);
  const [qrSize, setQrSize] = useState(400);

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeString = currentTime.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const dateString = currentTime.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  useEffect(() => {
    if (qrStatus !== 'active') return;

    const timer = setInterval(() => {
      setSecondsLeft(remaining => {
        if (remaining <= 1) {
          setQrStatus('expired');
          return 0;
        }
        return remaining - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [qrStatus]);

  const handleQrLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    const nextSize = Math.max(120, Math.floor(Math.min(width, height) - 24));
    setQrSize(current => (current === nextSize ? current : nextSize));
  };

  // Generate a temporary local attendance ID until the POS API is connected.
  const handleGenerateQR = () => {
    setQrValue('');
    setSecondsLeft(QR_EXPIRY_SECONDS);
    setQrStatus('loading');

    setTimeout(() => {
      const attendanceId = `POS-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)
        .toUpperCase()}`;
      setQrValue(attendanceId);
      setQrStatus('active');
    }, 800);
  };

  // Get greeting based on time
  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#FFF8F6" barStyle="dark-content" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          isCompactLayout && styles.compactContent,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Image
              source={require('../assets/images/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.greetingText}>{getGreeting()}</Text>
          </View>
        </View>

        {/* Main Content - Two Column Layout for Landscape */}
        <View
          style={[styles.mainRow, isCompactLayout && styles.compactMainRow]}
        >
          {/* Left Column - Time & QR */}
          <View
            style={[styles.leftColumn, isCompactLayout && styles.compactColumn]}
          >
            {/* Time/Date Card */}
            <View style={styles.timeCard}>
              <View style={styles.timeCardContent}>
                <Text
                  style={[
                    styles.timeText,
                    isCompactLayout && styles.compactTimeText,
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.5}
                >
                  {timeString}
                </Text>
                <Text
                  style={[
                    styles.dateText,
                    isCompactLayout && styles.compactDateText,
                  ]}
                >
                  {dateString}
                </Text>
              </View>
              {/* City Skyline Graphic */}
              <View style={styles.skylineContainer}>
                <View style={styles.building1} />
                <View style={styles.building2} />
                <View style={styles.building3} />
                <View style={styles.building4} />
                <View style={styles.building5} />
              </View>
            </View>

            {/* Weather Card */}
            <View
              style={[
                styles.weatherCard,
                isCompactLayout && styles.compactWeatherCard,
              ]}
            >
              <View style={styles.weatherHeader}>
                <View style={styles.currentWeather}>
                  <Text style={styles.temperature}>21°C</Text>
                  <Text style={styles.condition}>Sunny - Delhi</Text>
                </View>
                <View style={styles.highLowContainer}>
                  <View style={styles.highLowItem}>
                    <Text style={styles.highLowLabel}>H</Text>
                    <Text style={styles.highLowValue}>24°</Text>
                  </View>
                  <View style={styles.highLowItem}>
                    <Text style={styles.highLowLabel}>L</Text>
                    <Text style={styles.highLowValue}>13°</Text>
                  </View>
                </View>
              </View>
              <View style={styles.rainChance}>
                <Droplets size={16} color="#5A413D" />
                <Text style={styles.rainText}>Rain 0%</Text>
              </View>
              <View style={styles.forecastContainer}>
                <View style={styles.forecastItem}>
                  <Text style={styles.forecastDay}>Thu</Text>
                  <Cloud size={24} color="#5A413D" />
                  <Text style={styles.forecastTemp}>24°/13°</Text>
                </View>
                <View style={styles.forecastItem}>
                  <Text style={styles.forecastDay}>Fri</Text>
                  <Sun size={24} color="#5A413D" />
                  <Text style={styles.forecastTemp}>25°/14°</Text>
                </View>
                <View style={styles.forecastItem}>
                  <Text style={styles.forecastDay}>Sat</Text>
                  <CloudSun size={24} color="#5A413D" />
                  <Text style={styles.forecastTemp}>23°/12°</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Right Column - Generate QR Code */}
          <View
            style={[
              styles.rightColumn,
              isCompactLayout && styles.compactQrColumn,
            ]}
          >
            <View
              style={[
                styles.qrButton,
                isCompactLayout && styles.compactQrButton,
              ]}
            >
              {qrStatus === 'idle' ? (
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={[
                    styles.qrStartAction,
                    isCompactLayout && styles.compactQrStartAction,
                  ]}
                  onPress={handleGenerateQR}
                >
                  <View
                    style={[
                      styles.qrIconContainer,
                      isCompactLayout && styles.compactQrIconContainer,
                    ]}
                  >
                    <QrCode size={48} color="#FFE9E3" />
                  </View>
                  <View style={styles.buttonTextContainer}>
                    <Text
                      style={[
                        styles.qrTitle,
                        styles.qrIdleTitle,
                        isCompactLayout && styles.compactQrTitle,
                      ]}
                    >
                      Generate QR Code
                    </Text>
                    <Text
                      style={[
                        styles.qrSubtitle,
                        styles.qrIdleSubtitle,
                        isCompactLayout && styles.compactQrSubtitle,
                      ]}
                    >
                      Show live scannable code for check-in
                    </Text>
                  </View>
                  <View style={styles.arrowCircle}>
                    <ArrowRight size={24} color="#7F0000" />
                  </View>
                </TouchableOpacity>
              ) : (
                <>
                  <View style={styles.qrDisplay} onLayout={handleQrLayout}>
                    {qrStatus === 'loading' ? (
                      <ActivityIndicator size="large" color="#FFF3F0" />
                    ) : qrStatus === 'expired' ? (
                      <TouchableOpacity
                        style={[
                          styles.qrRetryButton,
                          isCompactLayout && styles.compactQrIconContainer,
                        ]}
                        onPress={handleGenerateQR}
                        activeOpacity={0.8}
                        accessibilityLabel="Generate attendance QR code again"
                      >
                        <RefreshCw size={60} color="#FFE9E3" strokeWidth={2} />
                        <Text style={styles.qrRetryLabel}>Generate QR</Text>
                      </TouchableOpacity>
                    ) : (
                      <View style={styles.qrCodeTile}>
                        <QRCode
                          value={qrValue}
                          size={qrSize}
                          color="#181C1C"
                          backgroundColor="#FFFFFF"
                          quietZone={10}
                          ecl="H"
                        />
                      </View>
                    )}
                  </View>
                  <View style={styles.qrExpiryBar}>
                    <Timer
                      size={20}
                      color={qrStatus === 'expired' ? '#FFC7BD' : '#F3C68B'}
                    />
                    <Text
                      style={[
                        styles.qrExpiryLabel,
                        styles.qrExpiryLabelOnMaroon,
                      ]}
                    >
                      {qrStatus === 'loading'
                        ? 'Preparing attendance code…'
                        : qrStatus === 'expired'
                        ? 'QR code expired'
                        : `Expires in ${String(
                            Math.floor(secondsLeft / 60),
                          ).padStart(2, '0')}:${String(
                            secondsLeft % 60,
                          ).padStart(2, '0')}`}
                    </Text>
                  </View>
                </>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },

  container: {
    flex: 1,
    backgroundColor: '#FFF8F6',
  },

  content: {
    flexGrow: 1,
    backgroundColor: '#FFF8F6',
    paddingHorizontal: 32,
    paddingTop: 18,
    paddingBottom: 72,
    gap: 24,
  },

  compactContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },

  logo: {
    width: 56,
    height: 56,
  },

  greetingText: {
    fontSize: 42,
    fontWeight: '300',
    color: '#261816',
    fontFamily: FontFamily.OutfitLight,
  },

  // Main Row - Two Column Layout
  mainRow: {
    flexDirection: 'row',
    gap: 24,
    flex: 1,
  },

  compactMainRow: {
    flexDirection: 'column',
    flex: 0,
    alignItems: 'stretch',
  },

  leftColumn: {
    flex: 1,
    gap: 20,
  },

  rightColumn: {
    flex: 1,
  },

  compactColumn: {
    flex: 0,
    width: '100%',
  },

  // Time Card
  timeCard: {
    width: '100%',
    minHeight: 176,
    paddingHorizontal: 24,
    paddingVertical: 22,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(90, 40, 30, 0.12)',
    elevation: 2,
    shadowColor: '#9E1B12',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
  },

  timeCardContent: {
    position: 'relative',
    zIndex: 1,
    width: '100%',
  },

  timeText: {
    width: '100%',
    fontSize: 64,
    fontWeight: '300',
    color: '#261816',
    fontVariant: ['tabular-nums'],
    fontFamily: FontFamily.OutfitRegular,
  },

  compactTimeText: {
    fontSize: 46,
  },

  dateText: {
    fontSize: 18,
    fontWeight: '400',
    color: '#7A5F5A',
    marginTop: 8,
    fontFamily: FontFamily.OutfitRegular,
  },

  compactDateText: {
    fontSize: 15,
    flexShrink: 1,
  },

  skylineContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    flexDirection: 'row',
    alignItems: 'flex-end',
    opacity: 0.12,
  },

  building1: {
    width: '15%',
    height: 55,
    backgroundColor: '#FFFFFF',
    marginRight: 3,
  },

  building2: {
    width: '12%',
    height: 75,
    backgroundColor: '#FFFFFF',
    marginRight: 3,
  },

  building3: {
    width: '18%',
    height: 60,
    backgroundColor: '#FFFFFF',
    marginRight: 3,
  },

  building4: {
    width: '14%',
    height: 45,
    backgroundColor: '#FFFFFF',
    marginRight: 3,
  },

  building5: {
    width: '20%',
    height: 65,
    backgroundColor: '#FFFFFF',
  },

  // QR Button
  buttonLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 20,
  },

  buttonTextContainer: {
    alignItems: 'center',
    gap: 6,
  },

  qrButton: {
    flex: 1,
    backgroundColor: '#8B160F',
    borderRadius: 40,
    paddingVertical: 25,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 200, 185, 0.3)',
    elevation: 4,
    shadowColor: '#9E1B12',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    overflow: 'hidden',
  },

  qrIdleButton: {
    backgroundColor: '#8B160F',
    borderColor: 'rgba(255, 200, 185, 0.35)',
  },

  qrStartAction: {
    flex: 1,
    width: '100%',
    padding: 20,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },

  compactQrStartAction: {
    padding: 12,
    gap: 12,
  },

  qrDisplay: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },

  qrRetryButton: {
    width: 200,
    height: 200,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 240, 235, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 225, 215, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  qrRetryLabel: {
    color: '#FFE9E3',
    fontSize: 18,
    fontFamily: FontFamily.OutfitSemiBold,
    textAlign: 'center',
  },

  qrExpiryBar: {
    minHeight: 48,
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: '#E2BFB9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  qrExpiryLabel: {
    color: '#FFF3F0',
    fontSize: 16,
    fontFamily: FontFamily.OutfitRegular,
  },

  qrCodeTile: {
    padding: 8,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  qrIconContainer: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 240, 235, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 225, 215, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  compactQrIconContainer: {
    width: 164,
    height: 64,
    borderRadius: 20,
  },

  qrTitle: {
    fontSize: 42,
    fontWeight: '300',
    color: '#261816',
    fontFamily: FontFamily.OutfitLight,
    textAlign: 'center',
  },

  qrSubtitle: {
    fontSize: 17,
    fontWeight: '400',
    color: '#7A5F5A',
    lineHeight: 25,
    textAlign: 'center',
    fontFamily: FontFamily.OutfitRegular,
  },

  qrIdleTitle: {
    color: '#FFF3F0',
  },

  qrIdleSubtitle: {
    color: '#F3D3CB',
  },

  compactQrTitle: {
    fontSize: 30,
  },

  compactQrSubtitle: {
    fontSize: 14,
    lineHeight: 19,
  },

  arrowCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Weather Card
  weatherCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    padding: 24,
    gap: 16,
    borderWidth: 1,
    borderColor: 'rgba(90, 40, 30, 0.12)',
    flex: 1,
    elevation: 3,
    shadowColor: '#9E1B12',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
  },

  compactWeatherCard: {
    flex: 0,
    height: 240,
    padding: 16,
    gap: 10,
  },

  compactQrColumn: {
    flex: 0,
    width: '100%',
    height: 280,
  },

  compactQrButton: {
    flex: 1,
    height: '100%',
    padding: 16,
  },

  weatherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  currentWeather: {
    gap: 6,
  },

  temperature: {
    fontSize: 48,
    fontWeight: '300',
    color: '#261816',
    fontFamily: FontFamily.OutfitLight,
  },

  condition: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5A413D',
    fontFamily: FontFamily.OutfitSemiBold,
  },

  highLowContainer: {
    flexDirection: 'row',
    gap: 14,
  },

  highLowItem: {
    alignItems: 'center',
    gap: 4,
  },

  highLowLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#5A413D',
    fontFamily: FontFamily.OutfitBold,
  },

  highLowValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#261816',
    fontFamily: FontFamily.OutfitBold,
  },

  rainChance: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  rainText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5A413D',
    fontFamily: FontFamily.OutfitSemiBold,
  },

  forecastContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 2,
    borderTopColor: 'rgba(90, 40, 30, 0.12)',
  },

  forecastItem: {
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },

  forecastDay: {
    fontSize: 13,
    fontWeight: '700',
    color: '#5A413D',
    fontFamily: FontFamily.OutfitBold,
  },

  forecastTemp: {
    fontSize: 13,
    fontWeight: '600',
    color: '#261816',
    fontFamily: FontFamily.OutfitSemiBold,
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
    fontSize: 15,
    fontWeight: '600',
    color: '#5A413D',
    lineHeight: 22,
    fontFamily: FontFamily.OutfitSemiBold,
  },
});
