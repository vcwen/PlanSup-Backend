export class SyncPushItem {
  entityType: 'task' | 'subTask';
  operation: 'create' | 'update' | 'delete';
  clientId: string;
  serverId?: string;
  data: Record<string, any>;
  version: number;
}

export class SyncPullRequest {
  lastSyncTime?: string;
  taskVersions?: Record<string, number>;
  subTaskVersions?: Record<string, number>;
}

export class SyncPushRequest {
  changes: SyncPushItem[];
  lastSyncTime?: string;
}

export class SyncPullResponse {
  tasks: any[];
  subTasks: any[];
  deletedTaskIds: string[];
  deletedSubTaskIds: string[];
  serverTime: string;
}

export class SyncPushResponse {
  results: {
    clientId: string;
    serverId: string;
    success: boolean;
    error?: string;
    version: number;
  }[];
  serverTime: string;
}

export class SyncResponse {
  pull: SyncPullResponse;
  push: SyncPushResponse;
}
