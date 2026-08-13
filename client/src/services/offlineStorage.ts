import { OfflineQueueItem } from '../types';

const OFFLINE_QUEUE_KEY = 'medisetu_offline_queue';

export function getOfflineQueue(): OfflineQueueItem[] {
  try {
    const data = localStorage.getItem(OFFLINE_QUEUE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error('Error reading offline queue', err);
    return [];
  }
}

export function saveOfflineQueueItem(item: Omit<OfflineQueueItem, 'id' | 'timestamp'>): OfflineQueueItem {
  const queue = getOfflineQueue();
  const newItem: OfflineQueueItem = {
    ...item,
    id: `offline-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString()
  };
  queue.push(newItem);
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  return newItem;
}

export function clearOfflineQueueItem(id: string) {
  const queue = getOfflineQueue().filter((i) => i.id !== id);
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
}

export function clearAllOfflineQueue() {
  localStorage.removeItem(OFFLINE_QUEUE_KEY);
}
