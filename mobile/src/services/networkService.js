import NetInfo from '@react-native-community/netinfo';

/**
 * Function 7.4: Network status monitoring service
 *
 * Wraps @react-native-community/netinfo to provide:
 * - Current online/offline status
 * - Subscription-based listeners
 * - Connection type info (wifi, cellular, none)
 */

let listeners = [];
let isOnline = true;

/**
 * Initialise the network watcher.
 * Call once at app startup.
 */
export const initNetworkService = () => {
  return NetInfo.addEventListener((state) => {
    const online = !!(state.isConnected && state.isInternetReachable !== false);
    isOnline = online;
    listeners.forEach((fn) => fn(online, state));
  });
};

/**
 * Subscribe to network changes.
 * @param {Function} callback - (isOnline: boolean, state: NetInfoState) => void
 * @returns {Function} Unsubscribe function
 */
export const subscribeToNetwork = (callback) => {
  listeners.push(callback);
  return () => {
    listeners = listeners.filter((fn) => fn !== callback);
  };
};

/**
 * Get the current connection status synchronously.
 * @returns {boolean}
 */
export const getIsOnline = () => isOnline;

/**
 * Fetch the current network state asynchronously.
 * @returns {Promise<boolean>}
 */
export const checkConnection = async () => {
  const state = await NetInfo.fetch();
  return !!(state.isConnected && state.isInternetReachable !== false);
};
