"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, DollarSign, Calendar, FileText } from "lucide-react"
import { getExpenseById } from "@/lib/expenses"
import { formatCurrency } from "@/lib/utils"

interface ExpenseDetailsSheetProps {
  expenseId: string
  isOpen: boolean
  onClose: () => void
}

export function ExpenseDetailsSheet({ expenseId, isOpen, onClose }: ExpenseDetailsSheetProps) {
  const [expense, setExpense] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isOpen && expenseId) {
      fetchExpenseDetails()
    }
  }, [isOpen, expenseId])

  async function fetchExpenseDetails() {
    setLoading(true)
    try {
      const data = await getExpenseById(expenseId)
      if (data) {
        setExpense(data)
      }
    } catch (error) {
      // console.error("Error fetching expense details:", error)
    } finally {
      setLoading(false)
    }
  }

  const getCategoryBadgeClass = (category: string) => {
    if (!category) return "bg-gray-100 text-gray-800"

    switch (category.toLowerCase()) {
      case "office supplies":
        return "bg-blue-100 text-blue-800"
      case "travel":
        return "bg-green-100 text-green-800"
      case "marketing":
        return "bg-purple-100 text-purple-800"
      case "utilities":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="sm:max-w-md md:max-w-lg overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center">
            <Button variant="ghost" size="icon" className="mr-2" onClick={onClose}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            Expense Details
          </SheetTitle>
          <SheetDescription>View and manage expense information</SheetDescription>
        </SheetHeader>

        {loading ? (
          <div className="flex items-center justify-center h-40">Loading...</div>
        ) : expense ? (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Amount</CardTitle>
                  <DollarSign className="h-4 w-4 text-[#E30040]" />
                </CardHeader>
                <CardContent>
                  <div className="text-lg font-bold">Ksh. {expense.amount?.toFixed(2) || "0.00"}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Category</CardTitle>
                  <FileText className="h-4 w-4 text-[#E30040]" />
                </CardHeader>
                <CardContent>
                  <Badge className={getCategoryBadgeClass(expense.category)}>
                    {expense.category || "Uncategorized"}
                  </Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Date</CardTitle>
                  <Calendar className="h-4 w-4 text-[#E30040]" />
                </CardHeader>
                <CardContent>
                  <div className="text-sm font-medium">
                    {expense.expense_date ? new Date(expense.expense_date).toLocaleDateString() : "N/A"}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs for different sections */}
            <Tabs defaultValue="details">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="receipt">Receipt</TabsTrigger>
                <TabsTrigger value="notes">Notes</TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Description</h4>
                    <p className="mt-1">{expense.description || "N/A"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Vendor</h4>
                    <p className="mt-1">{expense.vendor || "N/A"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Payment Method</h4>
                    <p className="mt-1">{expense.payment_method || "N/A"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Reference</h4>
                    <p className="mt-1">{expense.reference_number || "N/A"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Tax Amount</h4>
                    <p className="mt-1">Ksh. {expense.tax_amount?.toFixed(2) || "0.00"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Status</h4>
                    <p className="mt-1">{expense.status || "Pending"}</p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="receipt" className="space-y-4 mt-4">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Receipt URL</h4>
                    <p className="mt-1">
                      {expense.receipt_url ? (
                        <a
                          href={expense.receipt_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          View Receipt
                        </a>
                      ) : (
                        "No receipt uploaded"
                      )}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Receipt Number</h4>
                    <p className="mt-1">{expense.receipt_number || "N/A"}</p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="notes" className="space-y-4 mt-4">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Notes</h4>
                    <p className="mt-1">{expense.notes || "No notes available"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Created At</h4>
                    <p className="mt-1">{expense.created_at ? new Date(expense.created_at).toLocaleString() : "N/A"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Updated At</h4>
                    <p className="mt-1">{expense.updated_at ? new Date(expense.updated_at).toLocaleString() : "N/A"}</p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="outline">Edit Expense</Button>
              <Button className="bg-[#E30040] hover:bg-[#E30040]/90">Generate Report</Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">Expense not found</div>
        )}
      </SheetContent>
    </Sheet>
  )
}
