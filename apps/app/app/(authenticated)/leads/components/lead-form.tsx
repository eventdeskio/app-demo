"use client"

import { Input } from "@repo/design-system/components/ui/input"
import { Button } from "@repo/design-system/components/ui/button"
import { 
    Select, 
    SelectTrigger, 
    SelectValue,
    SelectContent, 
    SelectItem 
} from "@repo/design-system/components/ui/select"
import { Lead } from "@repo/database"
import { FormEvent } from "react"

interface LeadFormProps {
  lead?: Lead;
  onClose: () => void;
}

export function LeadForm({ lead, onClose }: LeadFormProps) {
  const handleSubmit = (e : FormEvent) => {
    e.preventDefault()
    // Add form submission logic
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="p-4 space-y-4">
        <Input name="name" placeholder="Name" defaultValue={lead?.name} />
        <Input name="company" placeholder="Company" defaultValue={lead?.company} />
        <Input name="email" placeholder="Email" defaultValue={lead?.email} />
        <Input name="phone" placeholder="Phone" defaultValue={lead?.phone} />
        <Input name="address" placeholder="Address" defaultValue={lead?.address} />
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

   
        <Button type="submit">Save</Button>
        <Button variant="outline" onClick={onClose}>Cancel</Button>

    </form>
  )
}