export class CreatePlanTaskDto {
  clientId: string;
  title: string;
  description?: string;
  date: string;
  isCompleted?: boolean;
  interSubTaskRestSeconds?: number;
  repeatMode?: string;
  repeatDaysOfWeek?: string;
  reminderTime?: string;
  reminderDate?: string;
  tag?: string;
  version?: number;
}

export class UpdatePlanTaskDto {
  title?: string;
  description?: string;
  date?: string;
  isCompleted?: boolean;
  interSubTaskRestSeconds?: number;
  repeatMode?: string;
  repeatDaysOfWeek?: string;
  reminderTime?: string;
  reminderDate?: string;
  tag?: string;
  version?: number;
}

export class CreateSubTaskDto {
  clientId: string;
  taskId: string;
  title: string;
  type?: string;
  totalSets?: number;
  setDetail?: string;
  setDurationSeconds?: number;
  restDurationSeconds?: number;
  sortOrder?: number;
  isCompleted?: boolean;
  version?: number;
}

export class UpdateSubTaskDto {
  title?: string;
  type?: string;
  totalSets?: number;
  setDetail?: string;
  setDurationSeconds?: number;
  restDurationSeconds?: number;
  sortOrder?: number;
  isCompleted?: boolean;
  version?: number;
}
