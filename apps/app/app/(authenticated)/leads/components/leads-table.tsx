"use client"

import { getLeads, deleteLead } from "@/app/actions/leads"
import { toast } from "sonner"
import { useState, useEffect } from "react"
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow 
} from "@repo/design-system/components/ui/table"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@repo/design-system/components/ui/pagination"
import { Edit, Trash } from "lucide-react"
import { Button } from "@repo/design-system/components/ui/button"
import { LeadForm } from "./lead-form"
import { Drawer, DrawerContent } from "@repo/design-system/components/ui/drawer"
import { Lead } from "@repo/database"

const ITEMS_PER_PAGE = 10

export function LeadsTable() {
  const [editOpen, setEditOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | undefined>(undefined)
  const [leads, setLeads] = useState<Lead[]>([])
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [totalLeads, setTotalLeads] = useState(0)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchLeads = async (retryCount = 0) => {
      setLoading(true)
      setError(null)
      
      try {
        const result = await getLeads()
        if (result.success) {
          setLeads(result.data)
          setTotalLeads(result.data.length)
        } else {
          throw new Error(result.error || 'Failed to fetch leads')
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An error occurred'
        
        if (retryCount < 3) {
          // Retry with exponential backoff
          setTimeout(() => fetchLeads(retryCount + 1), Math.pow(2, retryCount) * 1000)
          return
        }
        
        setError(errorMessage)
        toast.error(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    fetchLeads()
  }, [page])

  const handleEdit = (lead: Lead) => {
    setSelectedLead(lead)
    setEditOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this lead?")) {
      const result = await deleteLead(id)
      if (result.success) {
        setLeads(leads.filter(lead => lead.id !== id))
      }
    }
  }

  const paginatedLeads = leads.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  )

  const isFirstPage = page === 1
  const isLastPage = page === Math.ceil(totalLeads / ITEMS_PER_PAGE)

  if (error) {
    return (
      <div className="text-center p-4">
        <p className="text-destructive mb-2">{error}</p>
        <Button 
          onClick={() => {
            setError(null)
            setPage(1)
          }}
        >
          Retry
        </Button>
      </div>
    )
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
          {loading ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center">
                Loading...
              </TableCell>
            </TableRow>
          ) : paginatedLeads.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center">
                No leads found
              </TableCell>
            </TableRow>
          ) : (
            paginatedLeads.map((lead) => (
              <TableRow key={lead.id}>
                <TableCell>{lead.name}</TableCell>
                <TableCell>{lead.company}</TableCell>
                <TableCell>{lead.email}</TableCell>
                <TableCell>{lead.phone}</TableCell>
                <TableCell>{lead.status}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(lead)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(lead.id)}
                    >
                      <Trash className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      
      <div className="mt-4 flex justify-center">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  if (!isFirstPage && !loading) setPage(page - 1)
                }}
                className={loading || isFirstPage ? "pointer-events-none opacity-50" : ""}
                aria-disabled={loading || isFirstPage}
              />
            </PaginationItem>
            {[...Array(Math.ceil(totalLeads / ITEMS_PER_PAGE))].map((_, i) => (
              <PaginationItem key={i + 1}>
                <PaginationLink
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    if (!loading) setPage(i + 1)
                  }}
                  isActive={page === i + 1}
                  className={loading ? "pointer-events-none opacity-50" : ""}
                  aria-disabled={loading}
                >
                  {i + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  if (!isLastPage && !loading) setPage(page + 1)
                }}
                className={loading || isLastPage ? "pointer-events-none opacity-50" : ""}
                aria-disabled={loading || isLastPage}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>

      <Drawer open={editOpen} onOpenChange={setEditOpen}>
        <DrawerContent>
          <LeadForm lead={selectedLead} onClose={() => setEditOpen(false)} />
        </DrawerContent>
      </Drawer>
    </div>
  )
}