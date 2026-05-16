import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { PlanTask, PlanTaskDocument } from './schemas/plan-task.schema';
import { SubTask, SubTaskDocument } from './schemas/sub-task.schema';
import {
  CreatePlanTaskDto,
  UpdatePlanTaskDto,
  CreateSubTaskDto,
  UpdateSubTaskDto,
} from './dto/task.dto';
import {
  SyncPushRequest,
  SyncPullRequest,
  SyncPushResponse,
  SyncPullResponse,
  SyncResponse,
} from './dto/sync.dto';

@Injectable()
export class TaskService {
  constructor(
    @InjectModel(PlanTask.name) private taskModel: Model<PlanTaskDocument>,
    @InjectModel(SubTask.name) private subTaskModel: Model<SubTaskDocument>,
  ) {}

  // ---- PlanTask CRUD ----

  async createTask(dto: CreatePlanTaskDto): Promise<PlanTaskDocument> {
    const created = new this.taskModel({
      ...dto,
      version: dto.version ?? 1,
    });
    return created.save();
  }

  async findAllTasks(): Promise<PlanTaskDocument[]> {
    return this.taskModel.find({ deleted: false }).sort({ _id: 1 }).exec();
  }

  async findTasksByDate(date: string): Promise<PlanTaskDocument[]> {
    return this.taskModel.find({ date, deleted: false }).sort({ _id: 1 }).exec();
  }

  async findTaskById(id: string): Promise<PlanTaskDocument> {
    const task = await this.taskModel.findOne({ _id: id, deleted: false }).exec();
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    return task;
  }

  async findTaskByClientId(clientId: string): Promise<PlanTaskDocument | null> {
    return this.taskModel.findOne({ clientId }).exec();
  }

  async updateTask(id: string, dto: UpdatePlanTaskDto): Promise<PlanTaskDocument> {
    const task = await this.taskModel
      .findOneAndUpdate(
        { _id: id, deleted: false },
        { $set: dto, $inc: { version: 1 } },
        { new: true },
      )
      .exec();
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    return task;
  }

  async deleteTask(id: string): Promise<void> {
    await this.taskModel.findByIdAndUpdate(id, { deleted: true, $inc: { version: 1 } }).exec();
    await this.subTaskModel.updateMany({ taskId: id }, { deleted: true, $inc: { version: 1 } }).exec();
  }

  async getAllTags(): Promise<string[]> {
    const tags = await this.taskModel.distinct('tag', { tag: { $ne: '' }, deleted: false }).exec();
    return tags.sort();
  }

  // ---- SubTask CRUD ----

  async createSubTask(dto: CreateSubTaskDto): Promise<SubTaskDocument> {
    const created = new this.subTaskModel({
      ...dto,
      taskId: new Types.ObjectId(dto.taskId),
      version: dto.version ?? 1,
    });
    return created.save();
  }

  async findSubTasksByTaskId(taskId: string): Promise<SubTaskDocument[]> {
    return this.subTaskModel
      .find({ taskId: new Types.ObjectId(taskId), deleted: false })
      .sort({ sortOrder: 1 })
      .exec();
  }

  async findSubTaskById(id: string): Promise<SubTaskDocument> {
    const sub = await this.subTaskModel.findOne({ _id: id, deleted: false }).exec();
    if (!sub) throw new NotFoundException(`SubTask ${id} not found`);
    return sub;
  }

  async updateSubTask(id: string, dto: UpdateSubTaskDto): Promise<SubTaskDocument> {
    const sub = await this.subTaskModel
      .findOneAndUpdate(
        { _id: id, deleted: false },
        { $set: dto, $inc: { version: 1 } },
        { new: true },
      )
      .exec();
    if (!sub) throw new NotFoundException(`SubTask ${id} not found`);
    return sub;
  }

  async deleteSubTask(id: string): Promise<void> {
    await this.subTaskModel
      .findByIdAndUpdate(id, { deleted: true, $inc: { version: 1 } })
      .exec();
  }

  // ---- TaskWithSubTasks ----

  async findTaskWithSubTasks(taskId: string) {
    const task = await this.findTaskById(taskId);
    const subTasks = await this.findSubTasksByTaskId(taskId);
    return { task, subTasks };
  }

  // ---- Sync ----

  async pull(request: SyncPullRequest): Promise<SyncPullResponse> {
    const lastSync = request.lastSyncTime ? new Date(request.lastSyncTime) : new Date(0);

    const taskQuery: any = { updatedAt: { $gt: lastSync } };
    const subTaskQuery: any = { updatedAt: { $gt: lastSync } };

    if (request.taskVersions) {
      const excludeIds = Object.entries(request.taskVersions)
        .filter(([, v]) => typeof v === 'number')
        .map(([id]) => new Types.ObjectId(id));
      if (excludeIds.length > 0) {
        taskQuery._id = { $nin: excludeIds };
      }
    }

    if (request.subTaskVersions) {
      const excludeIds = Object.entries(request.subTaskVersions)
        .filter(([, v]) => typeof v === 'number')
        .map(([id]) => new Types.ObjectId(id));
      if (excludeIds.length > 0) {
        subTaskQuery._id = { $nin: excludeIds };
      }
    }

    const [tasks, subTasks, deletedTasks, deletedSubTasks] = await Promise.all([
      this.taskModel.find(taskQuery).lean().exec(),
      this.subTaskModel.find(subTaskQuery).lean().exec(),
      this.taskModel.find({ deleted: true, updatedAt: { $gt: lastSync } }, '_id').lean().exec(),
      this.subTaskModel.find({ deleted: true, updatedAt: { $gt: lastSync } }, '_id').lean().exec(),
    ]);

    return {
      tasks: tasks.map((t) => ({ ...t, _id: t._id.toString() })),
      subTasks: subTasks.map((s) => ({ ...s, _id: s._id.toString(), taskId: s.taskId.toString() })),
      deletedTaskIds: deletedTasks.map((t) => t._id.toString()),
      deletedSubTaskIds: deletedSubTasks.map((s) => s._id.toString()),
      serverTime: new Date().toISOString(),
    };
  }

  async push(request: SyncPushRequest): Promise<SyncPushResponse> {
    const results: SyncPushResponse['results'] = [];

    for (const change of request.changes) {
      try {
        let serverId = change.serverId;
        const version = (change.version ?? 0) + 1;

        if (change.operation === 'delete') {
          if (change.entityType === 'task' && serverId) {
            await this.deleteTask(serverId);
          } else if (change.entityType === 'subTask' && serverId) {
            await this.deleteSubTask(serverId);
          }
          results.push({
            clientId: change.clientId,
            serverId: serverId ?? '',
            success: true,
            version,
          });
          continue;
        }

        if (change.operation === 'create') {
          if (change.entityType === 'task') {
            const doc = await this.createTask({ ...change.data, clientId: change.clientId, version } as CreatePlanTaskDto);
            serverId = doc._id.toString();
          } else {
            const doc = await this.createSubTask({ ...change.data, clientId: change.clientId, version } as CreateSubTaskDto);
            serverId = doc._id.toString();
          }
        } else if (change.operation === 'update') {
          if (change.entityType === 'task' && serverId) {
            await this.updateTask(serverId, { ...change.data, version });
          } else if (change.entityType === 'subTask' && serverId) {
            await this.updateSubTask(serverId, { ...change.data, version });
          }
        }

        results.push({
          clientId: change.clientId,
          serverId: serverId ?? '',
          success: true,
          version,
        });
      } catch (e: any) {
        results.push({
          clientId: change.clientId,
          serverId: change.serverId ?? '',
          success: false,
          error: e.message,
          version: 0,
        });
      }
    }

    return { results, serverTime: new Date().toISOString() };
  }

  async sync(pullReq: SyncPullRequest, pushReq: SyncPushRequest): Promise<SyncResponse> {
    const [pull, push] = await Promise.all([this.pull(pullReq), this.push(pushReq)]);
    return { pull, push };
  }
}
