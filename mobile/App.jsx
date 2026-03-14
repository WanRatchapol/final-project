import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast, { BaseToast } from 'react-native-toast-message';
import AppNavigator from './src/navigation/AppNavigator';
import { initNetworkService, subscribeToNetwork } from './src/services/networkService';
import { syncAllPending } from './src/services/syncEngine';
import { useAuthStore } from './src/store/authStore';

/**
 * Function 7.5: App entry — initializes network watcher and offline sync.
 * When network reconnects, triggers syncAllPending() automatically.
 *
 * Function 7.3: SafeAreaProvider wraps navigation for safe areas.
 * Function 7.4: Network service initialized here for global monitoring.
 */
export default function App() {
  const rehydrateToken = useAuthStore.getState().rehydrateToken;

  useEffect(() => {
    // Rehydrate auth token from persisted state
    rehydrateToken();

    // Initialize network monitoring (Function 7.4)
    const unsubNetInfo = initNetworkService();

    // Trigger auto-sync when network reconnects (Function 7.5)
    const unsubReconnect = subscribeToNetwork(async (isOnline) => {
      if (isOnline) {
        console.log('[App] Network restored — triggering offline sync...');
        const result = await syncAllPending();
        if (result.synced > 0) {
          Toast.show({
            type: 'success',
            text1: 'Synced! ✓',
            text2: `${result.synced} expense${result.synced !== 1 ? 's' : ''} uploaded`,
          });
        }
      }
    });

    return () => {
      if (typeof unsubNetInfo === 'function') unsubNetInfo();
      unsubReconnect();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <AppNavigator />
      <Toast
        config={{
          success: (props) => (
            <BaseToast
              {...props}
              style={{ borderLeftColor: '#22c55e', backgroundColor: '#1e293b' }}
              contentContainerStyle={{ paddingHorizontal: 15 }}
              text1Style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}
              text2Style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}
            />
          ),
          error: (props) => (
            <BaseToast
              {...props}
              style={{ borderLeftColor: '#ef4444', backgroundColor: '#1e293b' }}
              contentContainerStyle={{ paddingHorizontal: 15 }}
              text1Style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}
              text2Style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}
            />
          ),
          info: (props) => (
            <BaseToast
              {...props}
              style={{ borderLeftColor: '#0ea5e9', backgroundColor: '#1e293b' }}
              contentContainerStyle={{ paddingHorizontal: 15 }}
              text1Style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}
              text2Style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}
            />
          ),
        }}
      />
    </SafeAreaProvider>
  );
}
