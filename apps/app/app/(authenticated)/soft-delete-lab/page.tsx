// apps/app/app/(authenticated)/soft-delete-lab/page.tsx
import { database, LabItem } from '@repo/database';
import {
  createItem,
  updateItem,
  deleteItem,
  deleteManyItems,
  upsertItem,
} from './actions';

type PageProps = {
  searchParams?: { [key: string]: string | string[] | undefined };
};

export default async function SoftDeleteLabPage({
  searchParams,
}: { searchParams?: Promise<Record<string, string | string[]>> }) {
  const params = await searchParams;
  const includeDeleted = params?.includeDeleted === '1';
  // Default list excludes soft-deleted due to extension; when includeDeleted=1,
  // show only deleted to verify both result sets.
  const items = includeDeleted
    ? await database.labItem.findMany({
        where: { deletedAt: { not: null } },
        orderBy: { createdAt: 'desc' },
      })
    : await database.labItem.findMany({ orderBy: { createdAt: 'desc' } });

  return (
    <div className="mx-auto max-w-3xl py-8">
      <h1 className="text-2xl font-semibold mb-6">Soft Delete Lab</h1>

      <form action={createItem} className="mb-6 grid grid-cols-1 gap-2 md:grid-cols-4">
        <input name="title" placeholder="Title" className="border rounded px-3 py-2" />
        <input name="notes" placeholder="Notes" className="border rounded px-3 py-2" />
        <button className="rounded bg-black px-4 py-2 text-white">Create</button>
      </form>

      <form action={updateItem} className="mb-6 grid grid-cols-1 gap-2 md:grid-cols-5">
        <input name="id" placeholder="ID" className="border rounded px-3 py-2" />
        <input name="title" placeholder="New Title (optional)" className="border rounded px-3 py-2" />
        <input name="notes" placeholder="New Notes (optional)" className="border rounded px-3 py-2" />
        <button className="rounded bg-black px-4 py-2 text-white">Update</button>
      </form>

      <form action={deleteItem} className="mb-6 grid grid-cols-1 gap-2 md:grid-cols-4">
        <input name="id" placeholder="ID" className="border rounded px-3 py-2" />
        <button className="rounded bg-red-600 px-4 py-2 text-white">Delete (soft)</button>
      </form>

      <form action={deleteManyItems} className="mb-6 grid grid-cols-1 gap-2 md:grid-cols-5">
        <input name="titleContains" placeholder="Title contains" className="border rounded px-3 py-2" />
        <button className="rounded bg-red-600 px-4 py-2 text-white">Delete Many (soft)</button>
      </form>

      <form action={upsertItem} className="mb-6 grid grid-cols-1 gap-2 md:grid-cols-4">
        <input name="title" placeholder="Unique Title" className="border rounded px-3 py-2" />
        <input name="notes" placeholder="Notes" className="border rounded px-3 py-2" />
        <button className="rounded bg-black px-4 py-2 text-white">Upsert (restore)</button>
      </form>

      <div className="mb-4 flex items-center gap-3">
        <a
          href={includeDeleted ? '/soft-delete-lab' : '/soft-delete-lab?includeDeleted=1'}
          className="underline"
        >
          {includeDeleted ? 'Hide deleted' : 'Include deleted'}
        </a>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border text-sm">
          <thead>
            <tr className="bg-gray-50">
              <th className="border px-3 py-2 text-left">ID</th>
              <th className="border px-3 py-2 text-left">Title</th>
              <th className="border px-3 py-2 text-left">Notes</th>
              <th className="border px-3 py-2 text-left">Deleted At</th>
              <th className="border px-3 py-2 text-left">Created</th>
              <th className="border px-3 py-2 text-left">Updated</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it: LabItem) => (
              <tr key={it.id} className="odd:bg-white even:bg-gray-50">
                <td className="border px-3 py-2">{it.id}</td>
                <td className="border px-3 py-2">{it.title}</td>
                <td className="border px-3 py-2">{it.notes ?? ''}</td>
                <td className="border px-3 py-2">
                  {it.deletedAt ? new Date(it.deletedAt).toISOString() : ''}
                </td>
                <td className="border px-3 py-2">{new Date(it.createdAt).toISOString()}</td>
                <td className="border px-3 py-2">{new Date(it.updatedAt).toISOString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}