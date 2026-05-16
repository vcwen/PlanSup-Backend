import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TaskController } from './task.controller';
import { TaskService } from './task.service';
import { PlanTask, PlanTaskSchema } from './schemas/plan-task.schema';
import { SubTask, SubTaskSchema } from './schemas/sub-task.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PlanTask.name, schema: PlanTaskSchema },
      { name: SubTask.name, schema: SubTaskSchema },
    ]),
  ],
  controllers: [TaskController],
  providers: [TaskService],
  exports: [TaskService],
})
export class TaskModule {}
