import type {
  depot,
  SyncStoredRoster,
  SyncStoredCollection,
  RosterRemoteState,
  CollectionRemoteState
} from '@depot/core';
import type { PersonalScope } from '../offline-storage';
export type ReconciliationPhase = 'inventory' | 'apply' | 'complete';

export type ReconciliationDocumentKey = Readonly<{ kind: 'roster' | 'collection'; id: string }>;
export type InitialInventoryProgress = { cursor: string | null; visited: string[]; done: boolean };
export type InitialReconciliation = {
  phase: ReconciliationPhase;
  inventory?: Partial<Record<ReconciliationDocumentKey['kind'], InitialInventoryProgress>>;
};
export type InitialLocalState =
  | { kind: 'absent' }
  | { kind: 'marker'; updatedAt: string | null }
  | { kind: 'document'; roster: SyncStoredRoster }
  | { kind: 'document'; collection: SyncStoredCollection };
export type InitialRemoteState = InitialLocalState & { revision: string | null };
export type InitialConflict = {
  scope: PersonalScope;
  key: ReconciliationDocumentKey;
  version: string;
  local: InitialLocalState;
  remote: InitialRemoteState;
};
export type InitialDocument = ReconciliationDocumentKey & {
  remote: InitialRemoteState;
  etag: string | null;
  conflict?: Omit<InitialConflict, 'scope' | 'key' | 'remote'>;
  choice?: 'local' | 'server';
  write?: { kind: 'upload' } | { kind: 'replay'; operationId: string };
  done?: true;
};

export type SyncTransferRecord = {
  revision: string | null;
  pending: { operationId: string; body: string } | null;
  blocked: boolean;
};
export type RosterSyncChange =
  { kind: 'upsert'; roster: SyncStoredRoster } | { kind: 'delete'; updatedAt: string | null };
export type RosterSyncRecord = SyncTransferRecord & {
  deletion?: { revision: string; updatedAt: string | null };
  remote?: { etag: string; revision: string };
  conflict?: RosterRemoteState;
  queued: RosterSyncChange | null;
  rejection: 'operation_reused' | null;
  refused?: true;
};
export type RosterTransferSettlement = SyncTransferSettlement | { kind: 'operation_reused' };
export type SyncAvailability = {
  transferGeneration: number;
  remaining: number | null;
  nextAllowedAt: number | null;
};
export type RosterSyncProgress = {
  cursor: string | null;
  visitedCursors: string[];
  lastExchangeAt: number | null;
  lastCycle: 'active' | 'incomplete' | 'error' | 'complete' | null;
};
export type SyncTransferAttempt = {
  scope: PersonalScope;
  transferGeneration: number;
  id: string;
  operationId: string;
  body: string;
};
export type SyncTransferSettlement =
  { kind: 'confirmed'; revision: string } | { kind: 'rejected' } | { kind: 'conflict' };
export class SyncTransferError extends Error {
  constructor(public code: 'storage' | 'scope' | 'disabled' | 'limit' | 'conflict' | 'stale_base') {
    super(code);
  }
}
export type SyncReadAuthorization = {
  kind: 'read';
  scope: PersonalScope;
  transferGeneration: number;
};

export type CollectionTransferAttempt = SyncTransferAttempt & { kind: 'collection-write' };
export type CollectionSyncChange =
  | { kind: 'upsert'; collection: depot.StoredCollection }
  | { kind: 'delete'; updatedAt: string | null };
export type CollectionTransferRecord = SyncTransferRecord & {
  deletion?: { revision: string; updatedAt: string | null };
  queued?: CollectionSyncChange | null;
  conflict?: CollectionRemoteState;
  remote?: { etag: string; revision: string };
  rejection?: 'operation_reused';
  refused?: true;
};
export type CollectionTransferSettlement =
  | Exclude<RosterTransferSettlement, { kind: 'conflict' }>
  | { kind: 'conflict'; remote?: CollectionRemoteState };

export type DisconnectPermit = {
  scope: PersonalScope;
  transitionId: string;
  signal: AbortSignal;
};
export type SyncCycleAuthorization = SyncReadAuthorization & {
  cycleId: string;
  signal: AbortSignal;
};

export type RosterReceptionResult = 'applied' | 'unchanged' | 'conflict' | 'unbased' | 'uncertain';

export type RosterConflictSnapshot = {
  scope: PersonalScope;
  id: string;
  local: depot.StoredRoster | null;
  record: RosterSyncRecord;
};
export type CollectionConflictSnapshot = {
  scope: PersonalScope;
  id: string;
  local: depot.StoredCollection | null;
  record: CollectionTransferRecord & { conflict: CollectionRemoteState };
};
export type RosterConflictChoice =
  { kind: 'server' } | { kind: 'local' } | { kind: 'both'; copyName: string };
export type RosterConflictResolution =
  | { kind: 'resolved'; copyId: string | null; queued: boolean }
  | { kind: 'stale' | 'clarification_required' | 'anomaly' };

export type BookmarkInventory = InitialInventoryProgress & { processed?: string[] };
export type BookmarkTransferAttempt = SyncTransferAttempt & { kind: 'bookmark-write' };
export type BookmarkTransferRecord = {
  id: string;
  revision: string | null;
  updatedAt: string | null;
  queued?: import('@depot/core').BookmarkSyncChange;
  pending?: SyncTransferRecord['pending'];
  conflict?: import('@depot/core').BookmarkRemoteState;
  refused?: true;
};
export type BookmarkConflict = {
  id: string;
  local: depot.Bookmark | null;
  updatedAt: string | null;
  remote: import('@depot/core').BookmarkRemoteState;
};

export type LanguageTransferAttempt = SyncTransferAttempt & { kind: 'preference-write' };
export type LanguageSyncRecord = {
  revision?: string | null;
  pending?: import('@depot/core').LanguagePreferenceWrite;
  queued?: Pick<
    import('@depot/core').LanguagePreferenceWrite,
    'language' | 'updatedAt' | 'operationId'
  >;
};
