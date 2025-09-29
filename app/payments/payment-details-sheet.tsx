"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, CreditCard, DollarSign, CalendarIcon, Loader2, Split } from "lucide-react"
import { getPaymentById, Payment } from "@/lib/payments"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Printer, Download, Eye, MessageCircle } from "lucide-react"
import { PaymentAllocationModal } from "@/components/modals/payment-allocation-modal"

interface PaymentDetailsSheetProps {
  paymentId: string
  isOpen: boolean
  onClose: () => void
}

export function PaymentDetailsSheet({ paymentId, isOpen, onClose }: PaymentDetailsSheetProps) {
  const [payment, setPayment] = useState<Payment | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [showReceipt, setShowReceipt] = useState(false)
  const [sendingWhatsApp, setSendingWhatsApp] = useState(false)
  const [showAllocation, setShowAllocation] = useState(false)

  useEffect(() => {
    if (isOpen && paymentId) {
      fetchPaymentDetails()
    }
  }, [isOpen, paymentId])

  async function fetchPaymentDetails() {
    setLoading(true)
    setError(null)
    
    try {
      const paymentData = await getPaymentById(paymentId)
      setPayment(paymentData)
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch payment details'))
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadgeClass = (status: string) => {
    if (!status) return "bg-gray-100 text-gray-800"

    switch (status.toLowerCase()) {
      case "completed":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "failed":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const generateReceiptText = () => {
    if (!payment) return ""
    let receipt = ""
    receipt += `RECEIPT\n`
    receipt += `------------------------------\n`
    receipt += `Date: ${payment.payment_date ? new Date(payment.payment_date).toLocaleDateString() : "N/A"}\n`
    receipt += `Amount: Ksh ${parseFloat(payment.amount_paid || "0").toFixed(2)}\n`
    receipt += `Status: ${payment.status}\n`
    receipt += `Method: ${payment.payment_method}\n`
    receipt += `Customer: ${payment.customers?.name || "N/A"}\n`
    if (payment.customers?.phone) receipt += `Phone: ${payment.customers.phone}\n`
    if (payment.customers?.email) receipt += `Email: ${payment.customers.email}\n`
    receipt += `------------------------------\n`
    receipt += `Transaction ID: ${payment.transaction_id || "N/A"}\n`
    receipt += `Reference: ${payment.gateway_reference || "N/A"}\n`
    receipt += `------------------------------\n`
    receipt += `Thank you for your payment!\n`
    return receipt
  }

  const generateReceiptHTML = () => {
    if (!payment) return ""
    return `
      <div style="max-width: 420px; margin: 0 auto; font-family: Arial, sans-serif; color: #333; border: 1px solid #eee; border-radius: 8px; box-shadow: 0 2px 8px #0001;">
        <div style="background: #E30040; color: #fff; padding: 24px 0; border-radius: 8px 8px 0 0; text-align: center;">
          <h2 style="margin: 0; font-size: 2rem; letter-spacing: 2px;">PAYMENT RECEIPT</h2>
          <div style="font-size: 1.1rem; margin-top: 8px;">Cherry360</div>
        </div>
        <div style="padding: 24px;">
          <div style="margin-bottom: 18px;">
            <strong>Date:</strong> ${payment.payment_date ? new Date(payment.payment_date).toLocaleDateString() : "N/A"}<br/>
            <strong>Receipt #:</strong> ${payment.id}<br/>
            <strong>Status:</strong> <span style="color: #16a34a; text-transform: capitalize;">${payment.status}</span>
          </div>
          <div style="margin-bottom: 18px;">
            <strong>Customer:</strong> ${payment.customers?.name || "N/A"}<br/>
            ${payment.customers?.phone ? `<strong>Phone:</strong> ${payment.customers.phone}<br/>` : ""}
            ${payment.customers?.email ? `<strong>Email:</strong> ${payment.customers.email}<br/>` : ""}
          </div>
          <div style="margin-bottom: 18px;">
            <strong>Amount Paid:</strong> <span style="font-size: 1.3rem; color: #E30040;">Ksh ${parseFloat(payment.amount_paid || "0").toFixed(2)}</span><br/>
            <strong>Payment Method:</strong> ${payment.payment_method}<br/>
            <strong>Transaction ID:</strong> ${payment.transaction_id || "N/A"}<br/>
            <strong>Reference:</strong> ${payment.gateway_reference || "N/A"}
          </div>
          <div style="margin-bottom: 18px;">
            <strong>Order:</strong> ${payment.orders?.order_number || "N/A"}<br/>
            <strong>Order Total:</strong> ${payment.orders?.total_amount ? `Ksh ${parseFloat(payment.orders.total_amount).toFixed(2)}` : "N/A"}
          </div>
          <div style="margin: 32px 0 0 0; text-align: center; color: #888; font-size: 1rem;">
            Thank you for your payment!<br/>
            <span style="font-size: 0.95rem;">Cherry360 &copy; ${new Date().getFullYear()}</span>
          </div>
        </div>
      </div>
    `
  }

  const handlePrintReceipt = () => {
    const printWindow = window.open("", "_blank")
    if (printWindow) {
      printWindow.document.write(`<!DOCTYPE html><html><head><title>Receipt</title></head><body>${generateReceiptHTML()}</body></html>`)
      printWindow.document.close()
      printWindow.focus()
      printWindow.print()
    }
  }

  const handleSendWhatsApp = async () => {
    if (!payment?.customers?.phone) return
    setSendingWhatsApp(true)
    try {
      await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumber: payment.customers.phone,
          message: generateReceiptText(),
        }),
      })
      // Optionally show a toast or feedback
    } finally {
      setSendingWhatsApp(false)
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="sm:max-w-lg md:max-w-xl lg:max-w-2xl overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center">
            <Button variant="ghost" size="icon" className="mr-2" onClick={onClose}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            Payment Details
          </SheetTitle>
          <SheetDescription>View and manage payment information</SheetDescription>
        </SheetHeader>

        {loading ? (
          <div className="flex flex-col items-center justify-center h-64">
            <Loader2 className="h-12 w-12 animate-spin text-[#E30040] mb-4" />
            <p>Loading payment details...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-64 text-red-500">
            <p>Error loading payment details.</p>
            <p className="text-sm">{error.message}</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={() => fetchPaymentDetails()}>
              Try Again
            </Button>
          </div>
        ) : payment ? (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Amount</CardTitle>
                  <span className="text-[#E30040] font-bold">Ksh</span>
                </CardHeader>
                <CardContent>
                  <div className="text-lg font-bold">Ksh {parseFloat(payment.amount_paid || "0").toFixed(2)}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Status</CardTitle>
                  <CreditCard className="h-4 w-4 text-[#E30040]" />
                </CardHeader>
                <CardContent>
                  <Badge className={getStatusBadgeClass(payment.status)}>{payment.status}</Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Date</CardTitle>
                  <CalendarIcon className="h-4 w-4 text-[#E30040]" />
                </CardHeader>
                <CardContent>
                  <div className="text-sm font-medium">
                    {payment.payment_date ? new Date(payment.payment_date).toLocaleDateString() : "N/A"}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs for different sections */}
            <Tabs defaultValue="details">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="customer">Customer</TabsTrigger>
                <TabsTrigger value="order">Order</TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Transaction ID</h4>
                    <p className="mt-1">{payment.transaction_id || "N/A"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Payment Method</h4>
                    <p className="mt-1">{payment.payment_method || "N/A"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Amount Paid</h4>
                    <p className="mt-1">Ksh {parseFloat(payment.amount_paid || "0").toFixed(2)}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Currency</h4>
                    <p className="mt-1">{payment.currency || "KES"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Gateway</h4>
                    <p className="mt-1">{payment.payment_gateway || "N/A"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Reference</h4>
                    <p className="mt-1">{payment.gateway_reference || "N/A"}</p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="customer" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Name</h4>
                    <p className="mt-1">{payment.customers?.name || "N/A"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Email</h4>
                    <p className="mt-1">{payment.customers?.email || "N/A"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Phone</h4>
                    <p className="mt-1">{payment.customers?.phone || "N/A"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Customer ID</h4>
                    <p className="mt-1">{payment.customer_id || "N/A"}</p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="order" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Order Number</h4>
                    <p className="mt-1">{payment.orders?.order_number || "N/A"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Order Date</h4>
                    <p className="mt-1">
                      {payment.orders?.order_date ? new Date(payment.orders.order_date).toLocaleDateString() : "N/A"}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Order Total</h4>
                    <p className="mt-1">
                      {payment.orders?.total_amount ? `Ksh ${parseFloat(payment.orders.total_amount).toFixed(2)}` : "N/A"}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Payment Status</h4>
                    <p className="mt-1">{payment.status || "N/A"}</p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-2 pt-4">
              <Button 
                variant="outline" 
                onClick={() => setShowAllocation(true)}
                className="flex items-center gap-2"
              >
                <Split className="h-4 w-4" />
                Allocate to Invoices
              </Button>
              <Button variant="outline">Send Receipt</Button>
              <Button className="bg-[#E30040] hover:bg-[#E30040]/90">Process Refund</Button>
              <Dialog open={showReceipt} onOpenChange={setShowReceipt}>
                <DialogTrigger asChild>
                  <Button variant="outline" onClick={() => setShowReceipt(true)}>
                    <Eye className="h-4 w-4 mr-1" /> Generate Receipt
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Payment Receipt</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div dangerouslySetInnerHTML={{ __html: generateReceiptHTML() }} className="bg-white rounded shadow p-4" />
                    <div className="flex gap-2">
                      <Button onClick={handlePrintReceipt} className="flex-1" variant="outline">
                        <Printer className="h-4 w-4 mr-1" /> Print
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Payment Allocation Modal */}
            {payment && (
              <PaymentAllocationModal
                payment={payment}
                isOpen={showAllocation}
                onClose={() => setShowAllocation(false)}
                onAllocationComplete={(result) => {
                  // Refresh payment details to show updated allocation status
                  fetchPaymentDetails()
                  setShowAllocation(false)
                }}
              />
            )}
          </div>
        ) : (
          <div className="text-center py-8">Payment not found</div>
        )}
      </SheetContent>
    </Sheet>
  )
}
