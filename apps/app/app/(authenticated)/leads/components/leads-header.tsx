"use client"

import { Input } from "@repo/design-system/components/ui/input"
import { Button } from "@repo/design-system/components/ui/button"
import { useState } from "react"
import { LeadForm } from "./lead-form"
import { 
  Drawer, 
  DrawerContent,
  DrawerHeader,
  DrawerTitle 
} from "@repo/design-system/components/ui/drawer"

export function LeadsHeader() {
  const [open, setOpen] = useState(false)
  
  return (
    <div className="flex items-center justify-between mb-6">
      <h1 className="text-2xl font-bold">Leads</h1>
      <div className="flex gap-4">
        <Input 
          placeholder="Search leads..." 
          className="w-[300px]" 
        />
        <Button onClick={() => setOpen(true)}>Add Lead</Button>
      </div>

      <Drawer direction="right" open={open} onOpenChange={setOpen}>
        <DrawerContent className="w-[400px]">
          <DrawerHeader>
            <DrawerTitle>Add New Lead</DrawerTitle>
          </DrawerHeader>
          <LeadForm onClose={() => setOpen(false)} />
        </DrawerContent>
      </Drawer>
    </div>
  )
}