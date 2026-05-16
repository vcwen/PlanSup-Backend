import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type SubTaskDocument = HydratedDocument<SubTask>;

@Schema({ timestamps: true, collection: 'sub_tasks' })
export class SubTask {
  @Prop({ default: null })
  clientId: string;

  @Prop({ required: true, type: Types.ObjectId, ref: 'PlanTask' })
  taskId: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ enum: ['REP_COUNT', 'TIMED'], default: 'REP_COUNT' })
  type: string;

  @Prop({ default: 3 })
  totalSets: number;

  @Prop({ default: '' })
  setDetail: string;

  @Prop({ default: 60 })
  setDurationSeconds: number;

  @Prop({ default: 300 })
  restDurationSeconds: number;

  @Prop({ default: 0 })
  sortOrder: number;

  @Prop({ default: false })
  isCompleted: boolean;

  @Prop({ type: Number, default: 0 })
  version: number;

  @Prop({ default: false })
  deleted: boolean;
}

export const SubTaskSchema = SchemaFactory.createForClass(SubTask);
SubTaskSchema.index({ taskId: 1, sortOrder: 1 });
SubTaskSchema.index({ clientId: 1 }, { sparse: true });
SubTaskSchema.index({ deleted: 1 });
