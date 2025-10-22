'use server'

import { getDatabase, handleZodError, type ActionResult } from './utils';
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { Lead } from '@repo/database/generated/client'

const LeadSchema = z.object({
  name: z.string().min(1),
  company: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  address: z.string().min(1),
  notes: z.string().nullable(),
  status: z.enum(['NEW', 'CONTACTED', 'PROPOSAL', 'FOLLOW_UP', 'CONVERTED', 'LOST']),
})

export async function createLead(data: z.infer<typeof LeadSchema>): Promise<ActionResult<Lead>> {
  try {
    const validated = LeadSchema.parse(data);
    const database = await getDatabase();
    const lead = await database.lead.create({
      data: validated,
    })
    revalidatePath('/leads')
    return { success: true, data: lead }
  } catch (error) {
    return { 
      success: false, 
      error: handleZodError(error)
    }
  }
}

export async function updateLead(id: string, data: Partial<z.infer<typeof LeadSchema>>): Promise<ActionResult<Lead>> {
  try {
    const validated = LeadSchema.partial().parse(data)
    const database = await getDatabase();
    const lead = await database.lead.update({
      where: { id },
      data: validated,
    })
    revalidatePath('/leads')
    return { success: true, data: lead }
  } catch (error) {
    return { 
      success: false, 
      error: handleZodError(error)
    }
  }
}

export async function deleteLead(id: string): Promise<ActionResult<void>> {
  try {
    const database = await getDatabase();
    await database.lead.delete({
      where: { id },
    })
    revalidatePath('/leads')
    return { success: true }
  } catch (error) {
    return { 
      success: false, 
      error: handleZodError(error)
    }
  }
}

export async function getLeads(params?: {
  status?: z.infer<typeof LeadSchema>['status']
  search?: string
}): Promise<ActionResult<Lead[]>> {
  try {
    const database = await getDatabase();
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
    return { 
      success: false, 
      error: handleZodError(error)
    }
  }
}

export async function getLead(id: string): Promise<ActionResult<Lead>> {
  try {
    const database = await getDatabase();
    const lead = await database.lead.findFirst({
      where: { id },
    })
    if (!lead) {
      return { success: false, error: { message: 'Lead not found' } }
    }
    return { success: true, data: lead }
  } catch (error) {
    return { 
      success: false, 
      error: handleZodError(error)
    }
  }
}
