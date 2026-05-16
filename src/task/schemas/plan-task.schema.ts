import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PlanTaskDocument = HydratedDocument<PlanTask>;

@Schema({ timestamps: true, collection: 'plan_tasks' })
export class PlanTask {
  @Prop({ default: null })
  clientId: string;

  @Prop({ required: true })
  title: string;

  @Prop({ default: '' })
  description: string;

  @Prop({ required: true })
  date: string;

  @Prop({ default: false })
  isCompleted: boolean;

  @Prop({ default: 60 })
  interSubTaskRestSeconds: number;

  @Prop({ enum: ['NONE', 'DAILY', 'WEEKLY', 'MONTHLY'], default: 'NONE' })
  repeatMode: string;

  @Prop({ default: '' })
  repeatDaysOfWeek: string;

  @Prop({ default: '' })
  reminderTime: string;

  @Prop({ default: '' })
  reminderDate: string;

  @Prop({ default: '' })
  tag: string;

  @Prop({ type: Number, default: 0 })
  version: number;

  @Prop({ default: false })
  deleted: boolean;
}

export const PlanTaskSchema = SchemaFactory.createForClass(PlanTask);
PlanTaskSchema.index({ clientId: 1 }, { sparse: true });
PlanTaskSchema.index({ date: 1 });
PlanTaskSchema.index({ deleted: 1 });
