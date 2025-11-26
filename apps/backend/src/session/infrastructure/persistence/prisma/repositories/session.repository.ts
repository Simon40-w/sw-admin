import { Injectable } from '@nestjs/common';
import { PrismaService } from '@common/database/prisma.service';
import { SessionRepository } from '../../session.repository';
import { Session } from '@/session/domain/session';
import { NullableType } from '@utils/types/nullable.type';
import { User } from '@/users/domain/user';

@Injectable()
export class SessionPrismaRepository implements SessionRepository {
  constructor(private readonly prisma: PrismaService) { }

  async findById(id: Session['id']): Promise<NullableType<Session>> {
    const row = await this.prisma.session.findUnique({
      where: { id: Number(id) },
      include: { user: { include: { photo: true, role: true, status: true } } },
    });
    return row ? this.toDomain(row) : null;
  }

  async create(
    data: Omit<Session, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>,
  ): Promise<Session> {
    const created = await this.prisma.session.create({
      data: {
        hash: data.hash,
        user: { connect: { id: Number(data.user.id) } },
      },
      include: { user: { include: { photo: true, role: true, status: true } } },
    });
    return this.toDomain(created);
  }

  async update(
    id: Session['id'],
    payload: Partial<
      Omit<Session, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>
    >,
  ): Promise<Session | null> {
    const data: any = {};
    if (payload.hash !== undefined) data.hash = payload.hash;
    if (payload.user?.id)
      data.user = { connect: { id: Number(payload.user.id) } };

    const updated = await this.prisma.session.update({
      where: { id: Number(id) },
      data,
      include: { user: { include: { photo: true, role: true, status: true } } },
    });
    return updated ? this.toDomain(updated) : null;
  }

  async deleteById(id: Session['id']): Promise<void> {
    await this.prisma.session.delete({ where: { id: Number(id) } });
  }

  async deleteByUserId(conditions: { userId: User['id'] }): Promise<void> {
    await this.prisma.session.deleteMany({
      where: { userId: Number(conditions.userId) },
    });
  }

  async deleteByUserIdWithExclude(conditions: {
    userId: User['id'];
    excludeSessionId: Session['id'];
  }): Promise<void> {
    await this.prisma.session.deleteMany({
      where: {
        userId: Number(conditions.userId),
        NOT: { id: Number(conditions.excludeSessionId) },
      },
    });
  }

  private toDomain(raw: any): Session {
    const s = new Session();
    s.id = raw.id;
    s.hash = raw.hash;
    s.createdAt = raw.createdAt;
    s.updatedAt = raw.updatedAt;
    s.deletedAt = raw.deletedAt;

    const u = new User();
    u.id = raw.user.id;
    u.email = raw.user.email;
    u.password = raw.user.password ?? undefined;
    u.provider = raw.user.provider;
    u.socialId = raw.user.socialId ?? null;
    u.firstName = raw.user.firstName ?? null;
    u.lastName = raw.user.lastName ?? null;
    if (raw.user.photo) {
      u.photo = { id: raw.user.photo.id, path: raw.user.photo.path } as any;
    } else if (raw.user.photo === null) {
      u.photo = null as any;
    }
    if (raw.user.role) {
      u.role = { id: raw.user.role.id, name: raw.user.role.name } as any;
    }
    if (raw.user.status) {
      u.status = { id: raw.user.status.id, name: raw.user.status.name } as any;
    }
    u.createdAt = raw.user.createdAt;
    u.updatedAt = raw.user.updatedAt;
    u.deletedAt = raw.user.deletedAt;
    s.user = u;
    return s;
  }
}
