import { Injectable } from '@nestjs/common';
import { PrismaService } from '@common/database/prisma.service';
import { FileRepository } from '../../file.repository';
import { FileType } from '@/files/domain/file';
import { NullableType } from '@utils/types/nullable.type';

@Injectable()
export class FilePrismaRepository implements FileRepository {
  constructor(private readonly prisma: PrismaService) { }

  async create(data: Omit<FileType, 'id'>): Promise<FileType> {
    const created = await this.prisma.file.create({
      data: { path: data.path },
    });
    const f = new FileType();
    f.id = created.id;
    f.path = created.path;
    return f;
  }

  async findById(id: FileType['id']): Promise<NullableType<FileType>> {
    const row = await this.prisma.file.findUnique({
      where: { id: String(id) },
    });
    if (!row) return null;
    const f = new FileType();
    f.id = row.id;
    f.path = row.path;
    return f;
  }

  async findByIds(ids: FileType['id'][]): Promise<FileType[]> {
    const rows = await this.prisma.file.findMany({
      where: { id: { in: ids.map((i) => String(i)) } },
    });
    return rows.map((r) => {
      const f = new FileType();
      f.id = r.id;
      f.path = r.path;
      return f;
    });
  }
}
