"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { useRouter } from "next/navigation"
import {
  SheetFooter,
} from "@/components/ui/sheet"
import { createPayment } from "@/lib/payments" // Update to use API functions
import { fetchOrderById } from "@/lib/orders"
import { getPayments } from "@/lib/payments"

interface PaymentModalProps {
  orderId: string
  onClose: () => void
}

export function PaymentModal({ orderId, onClose }: PaymentModalProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [amount, setAmount] = useState<number>(0)
  const [paymentMethod, setPaymentMethod] = useState<string>("")
  const [transactionId, setTransactionId] = useState<string>("")
  const [notes, setNotes] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [orderTotal, setOrderTotal] = useState<number>(0)
  const [totalPaid, setTotalPaid] = useState<number>(0)
  const [customerId, setCustomerId] = useState<string>("")

  useEffect(() => {
    async function fetchOrderDetails() {
      try {
        // Use the API to fetch the order
        const order = await fetchOrderById(orderId)
        
        if (order && order.total_amount) {
          setOrderTotal(parseFloat(order.total_amount))
          // Save the customer ID for payment creation
          if (order.customer_id) {
            setCustomerId(order.customer_id)
          }
        }
      } catch (error: any) {
        toast({
          title: "Error",
          description: "Failed to load order details.",
          variant: "destructive",
        })
      }
    }

    async function fetchTotalPaid() {
      try {
        // Use the API to fetch payments
        const payments = await getPayments({ search: orderId })
        const orderPayments = payments.filter(payment => payment.order_id === orderId)
        
        if (orderPayments && Array.isArray(orderPayments)) {
          const sumPaid = orderPayments.reduce(
            (sum, p) => sum + parseFloat(p.amount_paid), 
            0
          ) || 0
          setTotalPaid(sumPaid)
          // Only set amount if orderTotal is already set
          if (orderTotal > 0) {
            setAmount(orderTotal - sumPaid > 0 ? orderTotal - sumPaid : 0) // Pre-fill with remaining balance
          }
        }
      } catch (error: any) {
      }
    }

    if (orderId) {
      fetchOrderDetails()
      fetchTotalPaid()
    }
  }, [orderId, orderTotal, toast])

  // Update amount whenever orderTotal or totalPaid changes
  useEffect(() => {
    const remaining = orderTotal - totalPaid
    if (remaining > 0) {
      setAmount(remaining)
    }
  }, [orderTotal, totalPaid])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (amount <= 0 || !paymentMethod) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid amount and select a payment method.",
        variant: "destructive",
      })
      setLoading(false)
      return
    }

    if (!customerId) {
      toast({
        title: "Error",
        description: "Customer information is missing. Please try again.",
        variant: "destructive",
      })
      setLoading(false)
      return
    }

    try {
      // Use the API to create a payment
      await createPayment({
        order_id: orderId,
        amount_paid: amount.toString(),
        payment_method: paymentMethod,
        transaction_id: transactionId || undefined,
        status: "completed", // Assuming direct payment is completed
        customer_id: customerId,
      })

      toast({
        title: "Payment Recorded",
        description: `Ksh. ${amount.toFixed(2)} received via ${paymentMethod}.`,
      })
      onClose()
      router.refresh() // Revalidate data on the order details page
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to record payment.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const remainingBalance = orderTotal - totalPaid

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
      <div className="space-y-2">
        <Label htmlFor="amount">Amount to Pay</Label>
        <Input
          id="amount"
          type="number"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          required
          min="0.01"
          max={remainingBalance > 0 ? remainingBalance : undefined} // Max is remaining balance if positive
        />
        <p className="text-sm text-muted-foreground">
          Order Total: Ksh. {orderTotal.toFixed(2)} | Already Paid: Ksh. {totalPaid.toFixed(2)} | Remaining: Ksh.{" "}
          {remainingBalance.toFixed(2)}
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="paymentMethod">Payment Method</Label>
        <Select value={paymentMethod} onValueChange={setPaymentMethod} required>
          <SelectTrigger id="paymentMethod">
            <SelectValue placeholder="Select payment method" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="M-Pesa">M-Pesa</SelectItem>
            <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
            <SelectItem value="Cash">Cash</SelectItem>
            <SelectItem value="Credit Card">Credit Card</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="transactionId">Transaction ID (Optional)</Label>
        <Input
          id="transactionId"
          value={transactionId}
          onChange={(e) => setTransactionId(e.target.value)}
          placeholder="Enter transaction ID"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="notes">Notes (Optional)</Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add any payment notes"
        />
      </div>
      <SheetFooter>
        <Button variant="outline" onClick={onClose} disabled={loading} type="button">
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Recording...
            </>
          ) : (
            "Record Payment"
          )}
        </Button>
      </SheetFooter>
    </form>
  )
}
