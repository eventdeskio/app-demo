'use server'

import { database } from "@repo/database"

export type GetOrgIdResult = {
  success: boolean;
  orgId?: string;
  error?: string;
}

/**
 * Get organization ID from Clerk Organization ID
 * @param clerkOrgId - The Clerk ID of the organization
 * @returns Promise with organization ID or error
 */
export async function getOrgIdFromClerkOrgId(clerkOrgId: string): Promise<GetOrgIdResult> {
  try {
    const org = await database.organization.findFirst({
      where: { clerkId: clerkOrgId },
      select: { id: true }
    })

    if (!org) {
      return {
        success: false,
        error: 'Organization not found'
      }
    }

    return {
      success: true,
      orgId: org.id
    }
  } catch (error) {
    console.error('Error fetching organization:', error)
    return {
      success: false,
      error: 'Failed to fetch organization'
    }
  }
}
