import 'react-native-reanimated';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import HomeScreen from './src/features/home/HomeScreen';
import OnboardingScreen from './src/features/onboarding/OnboardingScreen';
import SettingsScreen from './src/features/settings/SettingsScreen';
import { SettingsProvider } from './src/state/settings';
import { ThemeProvider, useTheme } from './src/theme';
import { TabBar, type Tab } from './src/ui/TabBar';

const KEY = 'ens.onboarded.v1';

// Açılışta bir kez onboarding; sonra iki sekme. İki ekran da bağlı kalır (display:none), böylece
// Ayarlar'a geçince tarama/bağlantı durumu kaybolmaz.
function Shell() {
  const { mode } = useTheme();
  const [stage, setStage] = useState<'loading' | 'onboarding' | 'app'>('loading');
  const [tab, setTab] = useState<Tab>('home');
  useEffect(() => { AsyncStorage.getItem(KEY).then((v) => setStage(v ? 'app' : 'onboarding')).catch(() => setStage('onboarding')); }, []);
  const finish = () => { AsyncStorage.setItem(KEY, '1').catch(() => undefined); setStage('app'); };
  return (
    <View style={{ flex: 1 }}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      {stage === 'onboarding' && <OnboardingScreen onDone={finish} />}
      {stage === 'app' && (
        <>
          <View style={{ flex: 1, display: tab === 'home' ? 'flex' : 'none' }}><HomeScreen /></View>
          <View style={{ flex: 1, display: tab === 'settings' ? 'flex' : 'none' }}><SettingsScreen onReplayOnboarding={() => setStage('onboarding')} /></View>
          <TabBar tab={tab} onChange={setTab} />
        </>
      )}
    </View>
  );
}

export default function App() {
  return <SafeAreaProvider><SettingsProvider><ThemeProvider><Shell /></ThemeProvider></SettingsProvider></SafeAreaProvider>;
}
