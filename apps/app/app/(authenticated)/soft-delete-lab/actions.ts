// apps/app/app/(authenticated)/soft-delete-lab/actions.ts
'use server';

import { revalidatePath } from 'next/cache';
import { database } from '@repo/database';

export async function createItem(formData: FormData) {
  const title = String(formData.get('title') || '').trim();
  const notes = String(formData.get('notes') || '').trim() || undefined;
  if (!title) return;
  await database.labItem.create({ data: { title, notes } });
  revalidatePath('/soft-delete-lab');
}

export async function updateItem(formData: FormData) {
  const id = String(formData.get('id') || '').trim();
  const title = String(formData.get('title') || '').trim() || undefined;
  const notes = String(formData.get('notes') || '').trim() || undefined;
  if (!id) return;
  await database.labItem.update({ where: { id }, data: { title, notes } });
  revalidatePath('/soft-delete-lab');
}

export async function deleteItem(formData: FormData) {
  const id = String(formData.get('id') || '').trim();
  if (!id) return;
  await database.labItem.delete({ where: { id } });
  revalidatePath('/soft-delete-lab');
}

export async function deleteManyItems(formData: FormData) {
  const titleContains = String(formData.get('titleContains') || '').trim();
  if (!titleContains) return;
  await database.labItem.deleteMany({ where: { title: { contains: titleContains } } });
  revalidatePath('/soft-delete-lab');
}

export async function upsertItem(formData: FormData) {
  const title = String(formData.get('title') || '').trim();
  const notes = String(formData.get('notes') || '').trim() || undefined;
  if (!title) return;
  await database.labItem.upsert({
    where: { title },
    create: { title, notes },
    update: { notes, deletedAt: null as any }, // restore if soft-deleted
  });
  revalidatePath('/soft-delete-lab');
}