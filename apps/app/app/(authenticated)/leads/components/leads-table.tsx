"use client"

import { useState } from "react"
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow 
} from "@repo/design-system/components/ui/table"
import { Pagination } from "@repo/design-system/components/ui/pagination"
import { Edit, Trash } from "lucide-react"
import { Button } from "@repo/design-system/components/ui/button"
import { LeadForm } from "./lead-form"
import { Drawer, DrawerContent } from "@repo/design-system/components/ui/drawer"
import { Lead } from "@repo/database"

export function LeadsTable() {
  const [editOpen, setEditOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | undefined>(undefined)

  const handleEdit = (lead : Lead) => {
    setSelectedLead(lead)
    setEditOpen(true)
  }

  const handleDelete = (id: string) => {
    // Add confirmation dialog and delete logic
  }

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Company</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {/* Map through leads */}
        </TableBody>
      </Table>
      
      <div className="mt-4 flex justify-center">
        <Pagination />
      </div>

      <Drawer open={editOpen} onOpenChange={setEditOpen}>
        <DrawerContent>
          <LeadForm lead={selectedLead} onClose={() => setEditOpen(false)} />
        </DrawerContent>
      </Drawer>
    </div>
  )
}