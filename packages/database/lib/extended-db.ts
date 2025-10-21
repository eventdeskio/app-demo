import { database } from '../';

import { multiTenantExtension } from './extn-multi-tenant';
import { softDeleteExtension } from './extn-soft-delete';


export function getExtendedDB(tenantId: string) {
  return database.$extends(multiTenantExtension(database, tenantId))
                 .$extends(softDeleteExtension(database));
}
