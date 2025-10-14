// packages/database/lib/soft-delete.ts
import { Prisma, type PrismaClient } from '../generated/client';

export function softDeleteExtension(base: PrismaClient) {
  const modelsWithDeletedAt = new Set(
    Prisma.dmmf.datamodel.models
      .filter((m) => m.fields.some((f) => f.name === 'deletedAt' && f.kind === 'scalar'))
      .map((m) => m.name)
  );
  const supports = (model: string) => modelsWithDeletedAt.has(model);
  const andWhere = (existing: any | undefined, extra: any) =>
    existing ? { AND: [existing, extra] } : extra;

  return Prisma.defineExtension({
    name: 'softDelete',
    query: {
      $allModels: {
        async findMany({ model, args, query }) {
          if (supports(model)) args.where = andWhere(args.where, { deletedAt: null });
          return query(args);
        },
        async findFirst({ model, args, query }) {
          if (supports(model)) args.where = andWhere(args.where, { deletedAt: null });
          return query(args);
        },
        async findUnique({ model, args, query }) {
          const result = await query(args);
          if (supports(model) && result && (result as any).deletedAt) return null;
          return result;
        },
        async update({ model, args, query }) {
          // Do not modify unique selector; guard instead
          if (!supports(model)) return query(args);
          const delegateName = model.charAt(0).toLowerCase() + model.slice(1);
          const existing = await (base as any)[delegateName].findUnique({
            where: (args as any).where,
          });
          if (existing && (existing as any).deletedAt) {
            throw new Error(`Cannot update a soft-deleted ${model}`);
          }
          return query(args);
        },
        async updateMany({ model, args, query }) {
          if (supports(model)) args.where = andWhere(args.where, { deletedAt: null });
          return query(args);
        },
        async upsert({ model, args, query }) {
          if (supports(model)) {
            // restore on upsert
            args.update = { ...(args.update ?? {}), deletedAt: null } as any;
          }
          return query(args);
        },
        async delete({ model, args, query }) {
          if (!supports(model)) return query(args);
          const delegateName = model.charAt(0).toLowerCase() + model.slice(1);
          return (base as any)[delegateName].update({
            where: (args as any).where,
            data: { deletedAt: new Date() } as any,
          });
        },
        async deleteMany({ model, args, query }) {
          if (!supports(model)) return query(args);
          const delegateName = model.charAt(0).toLowerCase() + model.slice(1);
          return (base as any)[delegateName].updateMany({
            where: (args as any).where,
            data: { deletedAt: new Date() } as any,
          });
        },
      },
    },
  });
}