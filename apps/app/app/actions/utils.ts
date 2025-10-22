import { auth } from '@repo/auth/server';
import { getOrgIdFromClerkOrgId, GetOrgIdResult } from './user-org';
import { getExtendedDB } from '@repo/database/lib/extended-db';
import { z } from 'zod';

/** TODO: Make it efficient. Currently it's make an API call & a DB lookup. */
async function getTenantId(): Promise<string> {
  const _auth = await auth();
  if (!_auth.orgId) {
    throw new Error('Clerk Organization ID not found');
  }

  const result: GetOrgIdResult = await getOrgIdFromClerkOrgId(_auth.orgId);
  if (!result.success || !result.orgId) {
    throw new Error('Organization ID not found');
  }

  return result.orgId;
}

export async function getDatabase() {
  const tenantId = await getTenantId();
  return getExtendedDB(tenantId);
}

export type ActionError = {
  message: string;
  fields?: Record<string, string[]>;
}

export type ActionResult<T> = {
  success: boolean;
  data?: T;
  error?: ActionError;
}

export function handleZodError(error: unknown): ActionError {
  if (error instanceof z.ZodError) {
    const fields: Record<string, string[]> = {};
    error.errors.forEach((err) => {
      const path = err.path.join('.');
      if (!fields[path]) {
        fields[path] = [];
      }
      fields[path].push(err.message);
    });
    return {
      message: 'Validation failed',
      fields
    };
  }
  
  return {
    message: error instanceof Error ? error.message : 'An unexpected error occurred'
  };
}
