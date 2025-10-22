"use client"

import { createLead, updateLead } from "@/app/actions/leads"
import { ActionError } from "@/app/actions/utils"
import { Input } from "@repo/design-system/components/ui/input"
import { Button } from "@repo/design-system/components/ui/button"
import { 
    Select, 
    SelectTrigger, 
    SelectValue,
    SelectContent, 
    SelectItem 
} from "@repo/design-system/components/ui/select"
import { Lead, LeadStatus } from "@repo/database"
import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface LeadFormProps {
  lead?: Lead;
  onClose: () => void;
}

export function LeadForm({ lead, onClose }: LeadFormProps) {
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const router = useRouter()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrors({})

    try {
      const formData = new FormData(e.target as HTMLFormElement)
      const data = {
        name: formData.get("name") as string,
        company: formData.get("company") as string,
        email: formData.get("email") as string,
        phone: formData.get("phone") as string,
        address: formData.get("address") as string,
        notes: formData.get("notes") as string,
        status: formData.get("status") as LeadStatus,
      }

      const result = lead 
        ? await updateLead(lead.id, data)
        : await createLead(data)

      console.log('API result:', result)  

      if (result.success) {
        router.refresh()
        onClose()
        toast.success(lead ? "Lead updated" : "Lead created")
      } else {
        // Handle validation errors
        if (result.error?.fields) {
          setErrors(result.error.fields)
          toast.error(result.error.message || "Validation failed")
        } else {
          toast.error(result.error?.message || "Operation failed")
        }
      }
    } catch (error) {
      toast.error("An unexpected error occurred")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="p-4 space-y-4">
        <Input 
          name="name" 
          placeholder="Name" 
          defaultValue={lead?.name}
          aria-invalid={!!errors.name}
        />
        {errors.name && <p className="text-sm text-red-500">{errors.name[0]}</p>}
        
        <Input 
          name="company" 
          placeholder="Company" 
          defaultValue={lead?.company}
          aria-invalid={!!errors.company}
        />
        {errors.company && <p className="text-sm text-red-500">{errors.company[0]}</p>}
        
        <Input 
          name="email" 
          placeholder="Email" 
          defaultValue={lead?.email}
          aria-invalid={!!errors.email}
        />
        {errors.email && <p className="text-sm text-red-500">{errors.email[0]}</p>}
        
        <Input 
          name="phone" 
          placeholder="Phone" 
          defaultValue={lead?.phone}
          aria-invalid={!!errors.phone}
        />
        {errors.phone && <p className="text-sm text-red-500">{errors.phone[0]}</p>}
        
        <Input 
          name="address" 
          placeholder="Address" 
          defaultValue={lead?.address}
          aria-invalid={!!errors.address}
        />
        {errors.address && <p className="text-sm text-red-500">{errors.address[0]}</p>}
        
        <textarea 
          name="notes" 
          placeholder="Notes"
          className="w-full min-h-[100px] p-2 border rounded"
          defaultValue={lead?.notes ?? undefined}
        />
        Status:
        <Select name="status" defaultValue={lead?.status || "NEW"}>
          <SelectTrigger>
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="NEW">New</SelectItem>
            <SelectItem value="CONTACTED">Contacted</SelectItem>
            <SelectItem value="PROPOSAL">Proposal</SelectItem>
            <SelectItem value="FOLLOW_UP">Follow-up</SelectItem>
            <SelectItem value="CONVERTED">Converted</SelectItem>
            <SelectItem value="LOST">Lost</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="mt-4 flex justify-end gap-2 border-t pt-4">
        <Button 
          type="submit" 
          disabled={loading}
        >
          {loading ? "Saving..." : "Save"}
        </Button>
        <Button 
          variant="outline" 
          onClick={onClose}
          type="button"
          disabled={loading}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}