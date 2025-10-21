'use server'

import { getExtendedDB } from '@repo/database/lib/extended-db';
import { getTenantId, getTenantData } from './utils';
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const LeadSchema = z.object({
  tenantId: z.string(),
  name: z.string().min(1),
  company: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  address: z.string().min(1),
  notes: z.string().optional(),
  status: z.enum(['NEW', 'CONTACTED', 'PROPOSAL', 'FOLLOW_UP', 'CONVERTED', 'LOST']),
})

export async function createLead(data: z.infer<typeof LeadSchema>) {
  try {
    const tenantId = await getTenantId();
    const tenantData = getTenantData(data, tenantId);

    const validated = LeadSchema.parse(tenantData);

    const database = getExtendedDB(tenantId);
    const lead = await database.lead.create({
      data: validated,
    })
    
    revalidatePath('/leads')
    return { success: true, data: lead }
  } catch (error) {
    return { success: false, error: 'Failed to create lead' }
  }
}

export async function updateLead(id: string, data: Partial<z.infer<typeof LeadSchema>>) {
  try {
    const tenantId = await getTenantId();
    const tenantData = getTenantData(data, tenantId);

    // Validate the partial data
    const validated = LeadSchema.partial().parse(tenantData)
    
    const database = getExtendedDB(tenantId);
    const lead = await database.lead.update({
      where: { id },
      data: validated,
    })
    
    revalidatePath('/leads')
    return { success: true, data: lead }
  } catch (error) {
    return { success: false, error: 'Failed to update lead' }
  }
}

export async function deleteLead(id: string) {
  try {
    const tenantId = await getTenantId();
    const database = getExtendedDB(tenantId);
    
    await database.lead.delete({
      where: { id },
    })
    
    revalidatePath('/leads')
    return { success: true }
  } catch (error) {
    return { success: false, error: 'Failed to delete lead' }
  }
}

export async function getLeads(params?: {
  status?: z.infer<typeof LeadSchema>['status']
  search?: string
}) {
  try {
    const tenantId = await getTenantId();
    const database = getExtendedDB(tenantId);
    
    const leads = await database.lead.findMany({
      where: {
        ...(params?.status && { status: params.status }),
        ...(params?.search && {
          OR: [
            { name: { contains: params.search, mode: 'insensitive' } },
            { company: { contains: params.search, mode: 'insensitive' } },
            { email: { contains: params.search, mode: 'insensitive' } },
          ],
        }),
      },
      orderBy: { createdAt: 'desc' },
    })
    
    return { success: true, data: leads }
  } catch (error) {
    return { success: false, error: 'Failed to fetch leads' }
  }
}

export async function getLead(id: string) {
  try {
    const tenantId = await getTenantId();
    const database = getExtendedDB(tenantId);
    
    const lead = await database.lead.findFirst({
      where: { id },
    })
    
    if (!lead) {
      return { success: false, error: 'Lead not found' }
    }
    
    return { success: true, data: lead }
  } catch (error) {
    return { success: false, error: 'Failed to fetch lead' }
  }
}
