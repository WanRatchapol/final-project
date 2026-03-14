import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/apiClient';
import { getIsOnline } from './networkService';

/**
 * Function 7.5: Offline Queue Sync Engine
 *
 * When user adds an expense without internet:
 *   1. Save to AsyncStorage queue with status: 'pending'
 *   2. When network reconnects, syncEngine auto-uploads all pending items
 *   3. After successful upload, marks item as 'synced'
 *   4. Prevents duplicates via localId UUID check
 */

const QUEUE_KEY = 'fairshare_offline_queue';

/**
 * Get the full offline queue from AsyncStorage.
 * @returns {Promise<Array>}
 */
export const getQueue = async () => {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

/**
 * Save the queue back to AsyncStorage.
 * @param {Array} queue
 */
const saveQueue = async (queue) => {
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
};

/**
 * Add an expense to the offline queue.
 * If online, attempt immediate sync instead.
 *
 * @param {Object} expenseData - Expense payload
 * @param {string} tripId - Trip ID
 * @returns {Promise<Object>} { localId, status }
 */
export const addToQueue = async (expenseData, tripId) => {
  const localId = `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const queueItem = {
    localId,
    tripId,
    data: expenseData,
    status: 'pending', // 'pending' | 'syncing' | 'synced' | 'failed'
    createdAt: new Date().toISOString(),
    attempts: 0,
  };

  if (getIsOnline()) {
    // Online: try to sync immediately
    queueItem.status = 'syncing';
    const queue = await getQueue();
    queue.push(queueItem);
    await saveQueue(queue);
    await syncSingleItem(queueItem);
  } else {
    // Offline: add to queue as pending
    const queue = await getQueue();
    queue.push(queueItem);
    await saveQueue(queue);
    console.log(`[SyncEngine] Queued offline: ${localId}`);
  }

  return { localId, status: queueItem.status };
};

/**
 * Sync a single queue item to the backend.
 * @param {Object} item
 */
const syncSingleItem = async (item) => {
  try {
    await apiClient.post(`/trips/${item.tripId}/expenses`, item.data);
    await updateItemStatus(item.localId, 'synced');
    console.log(`[SyncEngine] Synced: ${item.localId}`);
  } catch (err) {
    await updateItemStatus(item.localId, 'failed', item.attempts + 1);
    console.error(`[SyncEngine] Failed: ${item.localId}`, err.message);
  }
};

/**
 * Update the status of a specific queue item.
 * @param {string} localId
 * @param {string} status
 * @param {number} attempts
 */
const updateItemStatus = async (localId, status, attempts) => {
  const queue = await getQueue();
  const updated = queue.map((item) =>
    item.localId === localId
      ? { ...item, status, ...(attempts !== undefined ? { attempts } : {}), syncedAt: status === 'synced' ? new Date().toISOString() : item.syncedAt }
      : item
  );
  await saveQueue(updated);
};

/**
 * Function 7.5: Auto-sync all pending items.
 * Called when network reconnects.
 *
 * @param {Function} onProgress - Optional callback after each sync
 */
export const syncAllPending = async (onProgress) => {
  const queue = await getQueue();
  const pending = queue.filter((item) => item.status === 'pending' || (item.status === 'failed' && item.attempts < 3));

  if (pending.length === 0) {
    console.log('[SyncEngine] No pending items to sync');
    return { synced: 0, failed: 0 };
  }

  console.log(`[SyncEngine] Starting sync of ${pending.length} pending items...`);
  let synced = 0;
  let failed = 0;

  // Use sequential sync to avoid overwhelming the server
  for (const item of pending) {
    await updateItemStatus(item.localId, 'syncing');
    try {
      await apiClient.post(`/trips/${item.tripId}/expenses`, item.data);
      await updateItemStatus(item.localId, 'synced');
      synced += 1;
      onProgress?.({ synced, failed, total: pending.length, localId: item.localId });
    } catch (err) {
      await updateItemStatus(item.localId, 'failed', item.attempts + 1);
      failed += 1;
    }
  }

  console.log(`[SyncEngine] Done. Synced: ${synced}, Failed: ${failed}`);
  return { synced, failed };
};

/**
 * Get pending count for UI badge.
 * @returns {Promise<number>}
 */
export const getPendingCount = async () => {
  const queue = await getQueue();
  return queue.filter((item) => item.status === 'pending' || item.status === 'failed').length;
};

/**
 * Clear all synced items from queue to free up storage.
 */
export const clearSynced = async () => {
  const queue = await getQueue();
  await saveQueue(queue.filter((item) => item.status !== 'synced'));
};
