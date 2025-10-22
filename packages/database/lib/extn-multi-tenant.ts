import { Prisma, type PrismaClient } from '../generated/client';

export function multiTenantExtension(base: PrismaClient, tenantId: string) {
  // detect models that have a 'tenantId' scalar field
  const modelsWithTenantId = new Set(
    Prisma.dmmf.datamodel.models
      .filter((m) => m.fields.some((f) => f.name === 'tenantId' && f.kind === 'scalar'))
      .map((m) => m.name)
  );

  const supports = (model: string) => modelsWithTenantId.has(model);
  const andWhere = (existing: any | undefined, extra: any) =>
    existing ? { AND: [existing, extra] } : extra;

  return Prisma.defineExtension({
    name: 'multiTenant',
    query: {
      $allModels: {
        async findMany({ model, args, query }) {
          if (supports(model)) {
            args.where = andWhere(args.where, { tenantId });
          }
          return query(args);
        },
        async findFirst({ model, args, query }) {
          if (supports(model)) {
            args.where = andWhere(args.where, { tenantId });
          }
          return query(args);
        },
        async findUnique({ model, args, query }) {
          const result = await query(args);
          if (supports(model) && result && (result as any).tenantId !== tenantId) return null;
          return result;
        },
        async create({ model, args, query }) {
          if (supports(model)) {
            args.data = { ...(args.data ?? {}), tenantId } as any;
          }
          return query(args);
        },
        async createMany({ model, args, query }) {
          if (supports(model)) {
            if (Array.isArray((args as any).data)) {
              (args as any).data = (args as any).data.map((d: any) => ({ ...d, tenantId }));
            } else {
              (args as any).data = { ...(args as any).data ?? {}, tenantId };
            }
          }
          return query(args);
        },
        async update({ model, args, query }) {
          if (!supports(model)) return query(args);
          const delegateName = model.charAt(0).toLowerCase() + model.slice(1);
          const existing = await (base as any)[delegateName].findUnique({
            where: (args as any).where,
          });
          if (!existing) {
            // let Prisma handle not-found semantics
            return query(args);
          }
          if ((existing as any).tenantId !== tenantId) {
            throw new Error(`Cannot update ${model} from a different tenant`);
          }
          // prevent changing tenantId to another tenant
          if ((args as any).data && (args as any).data.tenantId && (args as any).data.tenantId !== tenantId) {
            throw new Error(`Cannot change tenantId on ${model}`);
          }
          return query(args);
        },
        async updateMany({ model, args, query }) {
          if (supports(model)) {
            args.where = andWhere(args.where, { tenantId });
          }
          return query(args);
        },
        async upsert({ model, args, query }) {
          if (supports(model)) {
            args.create = { ...(args.create ?? {}), tenantId } as any;
            // prevent changing tenantId on update
            if ((args.update as any)?.tenantId && (args.update as any).tenantId !== tenantId) {
              throw new Error(`Cannot change tenantId on ${model}`);
            }
            // ensure update does not accidentally remove tenantId
            args.update = { ...(args.update ?? {}), tenantId } as any;
          }
          return query(args);
        },
        async delete({ model, args, query }) {
          if (!supports(model)) return query(args);
          const delegateName = model.charAt(0).toLowerCase() + model.slice(1);
          const existing = await (base as any)[delegateName].findUnique({
            where: (args as any).where,
          });
          if (!existing) return query(args); // let Prisma return not-found
          if ((existing as any).tenantId !== tenantId) {
            throw new Error(`Cannot delete ${model} from a different tenant`);
          }
          return query(args);
        },
        async deleteMany({ model, args, query }) {
          if (supports(model)) {
            args.where = andWhere(args.where, { tenantId });
          }
          return query(args);
        },
      },
    },
    model: {
      $allModels: {
        create<T, A extends { data: any }>(
          this: T,
          args: { data: Omit<A['data'], 'tenantId'> } & Omit<A, 'data'>
        ) {
          return (Prisma.getExtensionContext(this) as any).create(args as unknown as A);
        },
        createMany<T, A extends { data: any[] }>(
          this: T,
          args: { data: Omit<A['data'][number], 'tenantId'>[] } & Omit<A, 'data'>
        ) {
          return (Prisma.getExtensionContext(this) as any).createMany(args as unknown as A);
        },
      }
    }
  });
}
