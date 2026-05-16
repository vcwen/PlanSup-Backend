import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import { TaskService } from './task.service';
import {
  CreatePlanTaskDto,
  UpdatePlanTaskDto,
  CreateSubTaskDto,
  UpdateSubTaskDto,
} from './dto/task.dto';
import {
  SyncPushRequest,
  SyncPullRequest,
  SyncResponse,
} from './dto/sync.dto';

@Controller('api/tasks')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  // ---- PlanTask ----

  @Get()
  findAllTasks() {
    return this.taskService.findAllTasks();
  }

  @Get('by-date/:date')
  findTasksByDate(@Param('date') date: string) {
    return this.taskService.findTasksByDate(date);
  }

  @Get('tags')
  getAllTags() {
    return this.taskService.getAllTags();
  }

  @Get(':id')
  findTaskById(@Param('id') id: string) {
    return this.taskService.findTaskById(id);
  }

  @Get(':id/with-sub-tasks')
  findTaskWithSubTasks(@Param('id') id: string) {
    return this.taskService.findTaskWithSubTasks(id);
  }

  @Post()
  createTask(@Body() dto: CreatePlanTaskDto) {
    return this.taskService.createTask(dto);
  }

  @Put(':id')
  updateTask(@Param('id') id: string, @Body() dto: UpdatePlanTaskDto) {
    return this.taskService.updateTask(id, dto);
  }

  @Delete(':id')
  deleteTask(@Param('id') id: string) {
    return this.taskService.deleteTask(id);
  }

  // ---- SubTask ----

  @Get(':taskId/sub-tasks')
  findSubTasksByTaskId(@Param('taskId') taskId: string) {
    return this.taskService.findSubTasksByTaskId(taskId);
  }

  @Post('sub-tasks')
  createSubTask(@Body() dto: CreateSubTaskDto) {
    return this.taskService.createSubTask(dto);
  }

  @Put('sub-tasks/:id')
  updateSubTask(@Param('id') id: string, @Body() dto: UpdateSubTaskDto) {
    return this.taskService.updateSubTask(id, dto);
  }

  @Delete('sub-tasks/:id')
  deleteSubTask(@Param('id') id: string) {
    return this.taskService.deleteSubTask(id);
  }

  // ---- Sync ----

  @Post('sync/pull')
  pull(@Body() dto: SyncPullRequest): Promise<any> {
    return this.taskService.pull(dto);
  }

  @Post('sync/push')
  push(@Body() dto: SyncPushRequest): Promise<any> {
    return this.taskService.push(dto);
  }

  @Post('sync')
  sync(@Body() body: { pull: SyncPullRequest; push: SyncPushRequest }): Promise<SyncResponse> {
    return this.taskService.sync(body.pull, body.push);
  }
}
