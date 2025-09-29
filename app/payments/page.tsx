import { PaymentsTable } from "./payments-table"
import { PaymentsSummary } from "./payments-summary"

export const metadata = {
  title: "Payments | Citimax - Enterprise Resource Management",
  description: "Manage and track your payments",
}

export default function PaymentsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Payment Management</h1>
        <p className="text-muted-foreground">Track, manage, and analyze your payment transactions in one place.</p>
      </div>

      <PaymentsSummary />
      
      <PaymentsTable />
    </div>
  )
}
