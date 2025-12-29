import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async create(createTaskDto: CreateTaskDto) {
    return this.prisma.task.create({
      data: createTaskDto,
    });
  }

  async findAllByUser(userId: number, isGuest?: boolean) {
    return this.prisma.task.findMany({
      where: {
        userId,
        isGuest: isGuest ?? false,
      },
      orderBy: {
        position: 'asc',
      },
    });
  }

  async findOne(id: number, userId: number) {
    const task = await this.prisma.task.findFirst({
      where: { id, userId },
    });
    if (!task) {
      throw new NotFoundException(`Task #${id} not found for this user`);
    }
    return task;
  }

  async update(id: number, userId: number, updateTaskDto: UpdateTaskDto) {
    await this.findOne(id, userId); // Ensure it exists and belongs to user
    return this.prisma.task.update({
      where: { id },
      data: updateTaskDto,
    });
  }

  async remove(id: number, userId: number) {
    await this.findOne(id, userId); // Ensure it exists and belongs to user
    return this.prisma.task.delete({
      where: { id },
    });
  }
}
