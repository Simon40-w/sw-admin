import { Injectable } from '@nestjs/common';
import { PrismaService } from '@common/database/prisma.service';
import { UserRepository } from '../../user.repository';
import { User } from '@/users/domain/user';
import { NullableType } from '@utils/types/nullable.type';
import { FilterUserDto, SortUserDto } from '@/users/dto/query-user.dto';
import { IPaginationOptions } from '@utils/types/pagination-options';
import { FileType } from '@/files/domain/file';
import { Role } from '@/roles/domain/role';
import { Status } from '@/statuses/domain/status';

@Injectable()
export class UsersPrismaRepository implements UserRepository {
  constructor(private readonly prisma: PrismaService) { }

  async create(data: User): Promise<User> {
    const photoConnect = data.photo?.id
      ? { photo: { connect: { id: String(data.photo.id) } } }
      : data.photo === null
        ? { photo: { disconnect: true } }
        : {};

    const roleConnect = data.role?.id
      ? { role: { connect: { id: Number(data.role.id) } } }
      : {};

    const statusConnect = data.status?.id
      ? { status: { connect: { id: Number(data.status.id) } } }
      : {};

    const created = await this.prisma.user.create({
      data: {
        email: data.email ?? null,
        password: data.password,
        provider: data.provider,
        socialId: data.socialId ?? null,
        firstName: data.firstName ?? null,
        lastName: data.lastName ?? null,
        ...photoConnect,
        ...roleConnect,
        ...statusConnect,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
        deletedAt: data.deletedAt,
      },
      include: { photo: true, role: true, status: true },
    });
    return this.toDomain(created);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: FilterUserDto | null;
    sortOptions?: SortUserDto[] | null;
    paginationOptions: IPaginationOptions;
  }): Promise<User[]> {
    const where: any = {};
    if (filterOptions?.roles?.length) {
      where.roleId = { in: filterOptions.roles.map((r) => Number(r.id)) };
    }

    const orderBy = (sortOptions || []).map((s) => ({ [s.orderBy]: s.order }));

    const rows = await this.prisma.user.findMany({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      where,
      orderBy,
      include: { photo: true, role: true, status: true },
    });
    return rows.map((r) => this.toDomain(r));
  }

  async findById(id: User['id']): Promise<NullableType<User>> {
    const row = await this.prisma.user.findUnique({
      where: { id: Number(id) },
      include: { photo: true, role: true, status: true },
    });
    return row ? this.toDomain(row) : null;
  }

  async findByIds(ids: User['id'][]): Promise<User[]> {
    const rows = await this.prisma.user.findMany({
      where: { id: { in: ids.map((i) => Number(i)) } },
      include: { photo: true, role: true, status: true },
    });
    return rows.map((r) => this.toDomain(r));
  }

  async findByEmail(email: User['email']): Promise<NullableType<User>> {
    if (!email) return null;
    const row = await this.prisma.user.findUnique({
      where: { email },
      include: { photo: true, role: true, status: true },
    });
    return row ? this.toDomain(row) : null;
  }

  async findBySocialIdAndProvider({
    socialId,
    provider,
  }: {
    socialId: User['socialId'];
    provider: User['provider'];
  }): Promise<NullableType<User>> {
    if (!socialId || !provider) return null;
    const row = await this.prisma.user.findFirst({
      where: { socialId, provider },
      include: { photo: true, role: true, status: true },
    });
    return row ? this.toDomain(row) : null;
  }

  async update(id: User['id'], payload: Partial<User>): Promise<User | null> {
    const data: any = {};
    if (payload.email !== undefined) data.email = payload.email;
    if (payload.password !== undefined) data.password = payload.password;
    if (payload.provider !== undefined) data.provider = payload.provider;
    if (payload.socialId !== undefined) data.socialId = payload.socialId;
    if (payload.firstName !== undefined) data.firstName = payload.firstName;
    if (payload.lastName !== undefined) data.lastName = payload.lastName;
    if (payload.photo !== undefined) {
      if (payload.photo === null) data.photo = { disconnect: true };
      else if (payload.photo?.id)
        data.photo = { connect: { id: String(payload.photo.id) } };
    }
    if (payload.role !== undefined && payload.role?.id)
      data.role = { connect: { id: Number(payload.role.id) } };
    if (payload.status !== undefined && payload.status?.id)
      data.status = { connect: { id: Number(payload.status.id) } };

    const row = await this.prisma.user.update({
      where: { id: Number(id) },
      data,
      include: { photo: true, role: true, status: true },
    });
    return row ? this.toDomain(row) : null;
  }

  async remove(id: User['id']): Promise<void> {
    await this.prisma.user.delete({ where: { id: Number(id) } });
  }

  private toDomain(raw: any): User {
    const u = new User();
    u.id = raw.id;
    u.email = raw.email;
    u.password = raw.password ?? undefined;
    u.provider = raw.provider;
    u.socialId = raw.socialId ?? null;
    u.firstName = raw.firstName ?? null;
    u.lastName = raw.lastName ?? null;
    u.photo = raw.photo
      ? (() => {
        const f = new FileType();
        f.id = raw.photo.id;
        f.path = raw.photo.path;
        return f;
      })()
      : raw.photo === null
        ? null
        : undefined;
    if (raw.role) {
      const r = new Role();
      r.id = raw.role.id;
      r.name = raw.role.name;
      u.role = r;
    } else {
      u.role = null;
    }
    if (raw.status) {
      const s = new Status();
      s.id = raw.status.id;
      s.name = raw.status.name;
      u.status = s;
    } else {
      u.status = undefined;
    }
    u.createdAt = raw.createdAt;
    u.updatedAt = raw.updatedAt;
    u.deletedAt = raw.deletedAt;
    return u;
  }
}
