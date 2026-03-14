import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/**
 * Function 7.4: NetworkBanner — displays offline/online connectivity status
 * Shown at top of screen when device is offline.
 *
 * @param {boolean} isOnline
 * @param {number} pendingCount - number of pending (unsynced) items
 */
const NetworkBanner = ({ isOnline, pendingCount = 0 }) => {
  if (isOnline && pendingCount === 0) return null;

  return (
    <View style={[styles.banner, isOnline ? styles.syncing : styles.offline]}>
      <Ionicons
        name={isOnline ? 'cloud-upload-outline' : 'cloud-offline-outline'}
        size={14}
        color="#fff"
      />
      <Text style={styles.text}>
        {!isOnline
          ? `Offline mode — ${pendingCount} expense${pendingCount !== 1 ? 's' : ''} pending sync`
          : `Syncing ${pendingCount} item${pendingCount !== 1 ? 's' : ''}...`}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  offline: {
    backgroundColor: '#ef4444',
  },
  syncing: {
    backgroundColor: '#f59e0b',
  },
  text: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
});

export default NetworkBanner;
