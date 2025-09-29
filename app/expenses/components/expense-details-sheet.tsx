"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { getExpenseById } from "@/lib/expenses"
import { formatCurrency } from "@/lib/utils"
import { DollarSign, Calendar, FileText, Receipt, FileImage, Paperclip } from "lucide-react"
import type { Expense } from "@/types/expenses"

interface ExpenseDetailsSheetProps {
  expenseId: string
  isOpen: boolean
  onClose: () => void
}

export function ExpenseDetailsSheet({ expenseId, isOpen, onClose }: ExpenseDetailsSheetProps) {
  const [expense, setExpense] = useState<Expense | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isOpen && expenseId) {
      setLoading(true)
      getExpenseById(expenseId)
        .then((data) => {
          setExpense(data)
        })
        .catch((error) => {
          // console.error("Error fetching expense details:", error)
        })
        .finally(() => {
          setLoading(false)
        })
    }
  }, [expenseId, isOpen])

  const getStatusBadgeVariant = (status: string) => {
    switch (status?.toLowerCase()) {
      case "approved":
      case "paid":
        return "default"
      case "pending":
        return "secondary"
      case "rejected":
        return "destructive"
      default:
        return "outline"
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="sm:max-w-md md:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Expense Details</SheetTitle>
        </SheetHeader>

        {/* Summary Cards */}
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Amount</CardTitle>
                <DollarSign className="h-4 w-4 text-[#E30040]" />
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-6 w-20" />
                ) : (
                  <div className="text-xl font-bold">{formatCurrency(expense?.amount || 0)}</div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Date</CardTitle>
                <Calendar className="h-4 w-4 text-[#E30040]" />
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-6 w-20" />
                ) : (
                  <div className="text-xl font-bold">
                    {expense?.expense_date ? new Date(expense.expense_date).toLocaleDateString() : "N/A"}
                  </div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Status</CardTitle>
                <FileText className="h-4 w-4 text-[#E30040]" />
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-6 w-20" />
                ) : (
                  <Badge variant={getStatusBadgeVariant(expense?.status || "")} className="capitalize">
                    {expense?.status || "N/A"}
                  </Badge>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="details" className="mt-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="receipt">Receipt</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
          </TabsList>
          <TabsContent value="details" className="space-y-4 mt-4">
            {loading ? (
              <div className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Vendor</p>
                    <p className="text-base">{expense?.vendor_name || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Category</p>
                    <p className="text-base">{expense?.category_name || "N/A"}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Payment Method</p>
                    <p className="text-base capitalize">{expense?.payment_method?.replace(/_/g, " ") || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Created By</p>
                    <p className="text-base">{expense?.created_by_name || "N/A"}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Description</p>
                  <p className="text-base">{expense?.description || "No description provided."}</p>
                </div>
              </div>
            )}
          </TabsContent>
          <TabsContent value="receipt" className="space-y-4 mt-4">
            {loading ? (
              <div className="space-y-4">
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : expense?.receipt_url ? (
              <div className="flex flex-col items-center space-y-4">
                <div className="border rounded-md p-2 w-full max-w-sm">
                  <img
                    src={expense.receipt_url || "/placeholder.svg"}
                    alt="Receipt"
                    className="w-full h-auto object-contain"
                    onError={(e) => {
                      e.currentTarget.src = "/placeholder.svg?height=300&width=200"
                    }}
                  />
                </div>
                <Button variant="outline" className="w-full max-w-sm">
                  <FileImage className="mr-2 h-4 w-4" /> View Full Receipt
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-40 border border-dashed rounded-md">
                <Receipt className="h-10 w-10 text-muted-foreground mb-2" />
                <p className="text-muted-foreground">No receipt uploaded</p>
              </div>
            )}
          </TabsContent>
          <TabsContent value="notes" className="space-y-4 mt-4">
            {loading ? (
              <div className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : expense?.notes ? (
              <div className="border rounded-md p-4">
                <p className="whitespace-pre-wrap">{expense.notes}</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-40 border border-dashed rounded-md">
                <Paperclip className="h-10 w-10 text-muted-foreground mb-2" />
                <p className="text-muted-foreground">No notes available</p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        <SheetFooter className="mt-6">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button className="bg-[#E30040] hover:bg-[#C20036] text-white">Edit Expense</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
