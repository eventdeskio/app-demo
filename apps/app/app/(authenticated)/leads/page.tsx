import { LeadsHeader } from "./components/leads-header"
import { LeadsTable } from "./components/leads-table"

export default function LeadsPage() {
  return (
    <div className="container mx-auto py-6">
      <LeadsHeader />
      <LeadsTable />
    </div>
  )
}