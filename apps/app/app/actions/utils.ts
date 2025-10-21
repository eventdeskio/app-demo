import { auth } from '@repo/auth/server';
import { getOrgIdFromClerkOrgId, GetOrgIdResult } from './user-org';

/** TODO: Make it efficient. Currently it's make an API call & a DB lookup. */
export async function getTenantId(): Promise<string> {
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


/** TODO: get rid of this by refactoring the code to avoid passing tenantId explicitly
 *  1. Create Type Transformer in Database Package (like below)
// Conceptual example only
type WithoutTenant<T> = Omit<T, 'tenantId'> & { tenantId?: string };

declare module '@prisma/client' {
  interface PrismaClient {
    $extends: {
      multiTenant: {
        // Transform all model operations to not require tenantId
        create: <T>(args: { data: WithoutTenant<T> }) => Promise<T>;
        // ... other operations
      }
    }
  }
}
 *  2. Extension Enhancements (in extn-multi-tenant.ts & extended-db.ts)
 */
export function getTenantData(data: any, tenantId: string) {
  return { ...data, tenantId };
}