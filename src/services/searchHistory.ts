import type { SearchHistoryItem, SearchHistoryItemType, VerificationStatus } from '@/types/verification';

const STORAGE_KEY = 'postwise.search_history.v1';
const MAX_HISTORY_ITEMS = 50;

/**
 * Pluggable key-value storage adapter so search history works seamlessly on
 * Web (localStorage), React Native (in-memory fallback without extra native deps),
 * and unit tests.
 */
export interface HistoryStorageAdapter {
  getItem(key: string): Promise<string | null> | string | null;
  setItem(key: string, value: string): Promise<void> | void;
  removeItem(key: string): Promise<void> | void;
}

class InMemoryStorageAdapter implements HistoryStorageAdapter {
  private store = new Map<string, string>();

  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }
}

class WebLocalStorageAdapter implements HistoryStorageAdapter {
  private fallback = new InMemoryStorageAdapter();

  getItem(key: string): string | null {
    try {
      return globalThis.localStorage.getItem(key);
    } catch {
      return this.fallback.getItem(key);
    }
  }

  setItem(key: string, value: string): void {
    try {
      globalThis.localStorage.setItem(key, value);
    } catch {
      this.fallback.setItem(key, value);
    }
  }

  removeItem(key: string): void {
    try {
      globalThis.localStorage.removeItem(key);
    } catch {
      this.fallback.removeItem(key);
    }
  }
}

function hasWebLocalStorage(): boolean {
  try {
    return (
      typeof globalThis !== 'undefined' &&
      typeof globalThis.localStorage !== 'undefined' &&
      typeof globalThis.localStorage.getItem === 'function'
    );
  } catch {
    return false;
  }
}

const defaultAdapter: HistoryStorageAdapter = hasWebLocalStorage()
  ? new WebLocalStorageAdapter()
  : new InMemoryStorageAdapter();

let activeAdapter: HistoryStorageAdapter = defaultAdapter;

/**
 * Override the storage adapter (primarily for unit tests or custom persistence).
 */
export function setHistoryStorageAdapter(adapter: HistoryStorageAdapter): void {
  activeAdapter = adapter;
}

/**
 * Reset the storage adapter back to the platform default.
 */
export function resetHistoryStorageAdapter(): void {
  activeAdapter = defaultAdapter;
}

export interface SaveSearchHistoryInput {
  type: SearchHistoryItemType;
  query: string;
  pincode?: string;
  district?: string;
  state?: string;
  officeName?: string;
  officeCount?: number;
  verificationStatus?: VerificationStatus;
  id?: string;
  timestamp?: number;
}

function generateHistoryId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `hist_${Date.now()}_${rand}`;
}

function normalizeText(value: string | undefined): string {
  return (value ?? '').trim().toLowerCase();
}

function isSameHistoryEntry(a: SearchHistoryItem, b: SaveSearchHistoryInput): boolean {
  if (a.type !== b.type) {
    return false;
  }

  const pinA = normalizeText(a.pincode);
  const pinB = normalizeText(b.pincode);
  if (pinA && pinB) {
    return pinA === pinB;
  }

  return normalizeText(a.query) === normalizeText(b.query);
}

function isValidHistoryItem(raw: unknown): raw is SearchHistoryItem {
  if (typeof raw !== 'object' || raw === null) {
    return false;
  }
  const candidate = raw as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    (candidate.type === 'pin_search' || candidate.type === 'address_verify') &&
    typeof candidate.query === 'string' &&
    typeof candidate.timestamp === 'number'
  );
}

async function readAllItems(): Promise<SearchHistoryItem[]> {
  const raw = await activeAdapter.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter(isValidHistoryItem)
      .sort((a, b) => b.timestamp - a.timestamp);
  } catch {
    return [];
  }
}

async function writeAllItems(items: SearchHistoryItem[]): Promise<void> {
  const sorted = [...items]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, MAX_HISTORY_ITEMS);
  await activeAdapter.setItem(STORAGE_KEY, JSON.stringify(sorted));
}

/**
 * List all saved search & verification history items, ordered newest first.
 */
export async function listSearchHistory(): Promise<SearchHistoryItem[]> {
  return readAllItems();
}

/**
 * Save a search or verification entry to local history.
 * Deduplicates recent entries with the same type and PIN code (or query)
 * by replacing the older entry and moving the latest one to the top.
 */
export async function saveSearchHistoryItem(
  input: SaveSearchHistoryInput
): Promise<SearchHistoryItem[]> {
  const trimmedQuery = input.query.trim();
  if (!trimmedQuery) {
    return readAllItems();
  }

  const existing = await readAllItems();
  const deduplicated = existing.filter((item) => !isSameHistoryEntry(item, input));

  const nextItem: SearchHistoryItem = {
    id: input.id ?? generateHistoryId(),
    type: input.type,
    query: trimmedQuery,
    pincode: input.pincode?.trim() || undefined,
    district: input.district?.trim() || undefined,
    state: input.state?.trim() || undefined,
    officeName: input.officeName?.trim() || undefined,
    officeCount: input.officeCount,
    verificationStatus: input.verificationStatus,
    timestamp: input.timestamp ?? Date.now(),
  };

  const updated = [nextItem, ...deduplicated].slice(0, MAX_HISTORY_ITEMS);
  await writeAllItems(updated);
  return updated;
}

/**
 * Delete a single history item by its ID and return the remaining items.
 */
export async function deleteSearchHistoryItem(id: string): Promise<SearchHistoryItem[]> {
  const existing = await readAllItems();
  const updated = existing.filter((item) => item.id !== id);
  await writeAllItems(updated);
  return updated;
}

/**
 * Clear all locally stored search and verification history.
 */
export async function clearSearchHistory(): Promise<void> {
  await activeAdapter.removeItem(STORAGE_KEY);
}
