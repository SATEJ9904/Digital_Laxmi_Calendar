/**
 * @format
 */

import React, { useState } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import SplashScreen from './src/Screens/SplashScreen';
import OptionScreen from './src/Screens/OptionScreen';
import SubscriptionScreen from './src/Screens/SubscriptionScreen';
import { TOKEN } from './src/theme';

type Screen = 'splash' | 'options' | 'subscription';

function App() {
  const [screen, setScreen] = useState<Screen>('splash');

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={TOKEN.maroon} />
      {screen === 'splash' && (
        <SplashScreen onDone={() => setScreen('options')} />
      )}
      {screen === 'options' && (
        <OptionScreen onOpenSubscription={() => setScreen('subscription')} />
      )}
      {screen === 'subscription' && (
        <SubscriptionScreen onBack={() => setScreen('options')} />
      )}
    </SafeAreaProvider>
  );
}

export default App;
