"use client"
import { useState, useEffect, JSXElementConstructor, Key, ReactElement, ReactNode, ReactPortal } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Mail, MoreHorizontal, Phone, Printer, MapPin, ChevronRight, HelpCircle, Truck, FileText, Plus, Eye, Download, CreditCard, History } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { PaymentModal } from "./payment-modal"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { DeliveryLocationModal } from "./delivery-location-modal"
import { toast } from "@/components/ui/use-toast"
import { getPayments, createPayment } from "@/lib/payments"
import { fetchInvoices, fetchInvoiceByOrderId, Invoice } from "@/lib/invoices"
import { getLogistics, createLogistics, CreateLogisticsData, Logistics as ApiLogistics } from "@/lib/logistics"
import { fetchOrderById, OrderDetail } from "@/lib/orders"
import { DeliveryLocation as ApiDeliveryLocation } from "@/lib/delivery-locations"
import { Customer, Product } from "@/app/sales/types"
import { CreateInvoiceFromOrderModal } from "@/components/modals/create-invoice-from-order-modal"
import { RecordPaymentModal } from "@/components/modals/record-payment-modal"
import { PaymentHistoryModal } from "@/components/modals/payment-history-modal"
import { MapPaymentModal } from "@/components/modals/map-payment-modal"
import apiCall from "@/lib/api"

// API type definitions
interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: string;
  total_price: string;
  created_at: string;
  updated_at: string;
  company_id: string;
  product: Product;
}

// Payment type to match the API format
interface Payment {
  id: string;
  order_id: string;
  payment_method: string;
  transaction_id: string | null;
  amount_paid: string;
  status: string;
  created_at: string;
  payment_date: string | null;
  customer_id: string;
  company_id: string;
}

// Update delivery location type to match API format
interface DeliveryLocation {
  id: string;
  customer_id: string;
  house_number: string;
  estate: string | null;
  city: string;
  landmark: string | null;
  is_default: boolean;
  location_note?: string | null;
  created_at: string;
  updated_at: string;
  company_id: string;
}

// Delivery person type
interface DeliveryPerson {
  id: string;
  company_id: string;
  full_name: string;
  phone_number: string;
  availability_status: string;
}

// Using the imported ApiLogistics type to avoid naming conflicts
type Logistics = ApiLogistics;

interface OrderDetailsProps {
  order: OrderDetail;
}

export function OrderDetails({ order }: OrderDetailsProps) {
  const router = useRouter()
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  const [isDeliveryLocationModalOpen, setIsDeliveryLocationModalOpen] = useState(false)
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false)
  const [isRecordPaymentModalOpen, setIsRecordPaymentModalOpen] = useState(false)
  const [isPaymentHistoryModalOpen, setIsPaymentHistoryModalOpen] = useState(false)
  const [isMapPaymentModalOpen, setIsMapPaymentModalOpen] = useState(false)
  const [deliveryLocations, setDeliveryLocations] = useState<DeliveryLocation[]>([])
  const [deliveryPersons, setDeliveryPersons] = useState<DeliveryPerson[]>([])
  const [isLoadingLocations, setIsLoadingLocations] = useState(false)
  const [orderInvoice, setOrderInvoice] = useState<Invoice | null>(null)
  const [isLoadingInvoice, setIsLoadingInvoice] = useState(true)

  // Fetch delivery locations when modal opens
  useEffect(() => {
    const fetchDeliveryLocations = async () => {
      if (isDeliveryLocationModalOpen && order.customer_id) {
        setIsLoadingLocations(true)
        try {
          const data = await apiCall<{ status: string; message: string; delivery_locations: DeliveryLocation[] }>(
            `/delivery-locations/customer/${order.customer_id}`,
            "GET",
            undefined,
            true
          )
          if (data.status === "success" && Array.isArray(data.delivery_locations)) {
            setDeliveryLocations(data.delivery_locations)
          } else {
            setDeliveryLocations([])
            toast({
              title: "No locations found",
              description: data.message || "No delivery locations available for this customer.",
              variant: "destructive",
            })
          }
        } catch (error) {
          setDeliveryLocations([])
          toast({
            title: "Error",
            description: "Failed to fetch delivery locations.",
            variant: "destructive",
          })
        } finally {
          setIsLoadingLocations(false)
        }
      }
    }
    fetchDeliveryLocations()
  }, [isDeliveryLocationModalOpen, order.customer_id])

  // Fetch delivery persons on mount
  useEffect(() => {
    const fetchDeliveryPersons = async () => {
      try {
        const data = await apiCall<{ status: string; message: string; delivery_persons: DeliveryPerson[] }>(
          "/delivery-people",
          "GET",
          undefined,
          true
        )
        if (data.status === "success" && Array.isArray(data.delivery_persons)) {
          setDeliveryPersons(data.delivery_persons)
        } else {
          setDeliveryPersons([])
        }
      } catch (error) {
        setDeliveryPersons([])
      }
    }
    fetchDeliveryPersons()
  }, [])

  // Fetch invoice data for this order
  useEffect(() => {
    const fetchInvoiceData = async () => {
      if (!order.id) return;
      
      setIsLoadingInvoice(true);
      try {
        const invoice = await fetchInvoiceByOrderId(order.id);
        setOrderInvoice(invoice);
      } catch (error: any) {
        // Don't show error for 404 - just means no invoice exists yet
        if (error.response?.status !== 404) {
          toast({
            title: "Error",
            description: "Failed to fetch invoice data",
            variant: "destructive",
          });
        }
      } finally {
        setIsLoadingInvoice(false);
      }
    };

    fetchInvoiceData();
  }, [order.id])

  // Use the payments from the order prop and invoice from state
  const payments = order.payments || []
  const invoices = orderInvoice ? [orderInvoice] : []
  const logisticsData = order.delivery_details?.[0] || null
  
  const totalPaid = payments.reduce((sum, payment) => sum + parseFloat(payment.amount_paid), 0);

  const getCurrentStatus = () => {
    return logisticsData?.delivery_status || order.status || "pending"
  }

  // Calculate total paid from payments
  const paymentStatus =
    totalPaid === 0
      ? "Not Paid"
      : totalPaid < parseFloat(order.total_amount.toString())
        ? "Partially Paid"
        : totalPaid === parseFloat(order.total_amount.toString())
          ? "Paid"
          : "Overpayment"

  const badgeStyles = {
    "Not Paid": "bg-red-100 text-red-800",
    "Partially Paid": "bg-yellow-100 text-yellow-800",
    Paid: "bg-green-100 text-green-800",
    Overpayment: "bg-purple-100 text-purple-800",
  }

  const handleDispatchOrder = async () => {
    setIsDeliveryLocationModalOpen(true)
  }

  const handleDeliveryLocationSelected = async (locationId: string) => {
    try {
      // This logic can be simplified as the primary goal is display
      toast({
        title: "Success",
        description: "Delivery location selected successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update order status. Please try again.",
        variant: "destructive",
      });
    }
  }

  const generateTrackingNumber = () => {
    const prefix = "TRK"
    const timestamp = Date.now().toString(36)
    const random = Math.random().toString(36).substr(2, 5)
    return `${prefix}-${timestamp}-${random}`.toUpperCase()
  }

  const handleDispatchInitiated = async (locationId: string, deliveryPersonId: string, deliveryMethod: string) => {
    // For display purposes, we can simplify this
    toast({
      title: "Dispatch Initiated",
      description: "Order dispatch process has started.",
    });
    setIsDeliveryLocationModalOpen(false);
  }

  const handleInvoiceCreated = async () => {
    setIsInvoiceModalOpen(false);
    
    // Refetch invoice data to show the newly created invoice
    try {
      const invoice = await fetchInvoiceByOrderId(order.id);
      setOrderInvoice(invoice);
      
      toast({
        title: "Success",
        description: "Invoice created successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Success",
        description: "Invoice created successfully. Please refresh to see the latest data.",
      });
    }
  }

  const handlePaymentRecorded = async () => {
    setIsRecordPaymentModalOpen(false);
    
    // Refetch invoice data to show updated payment status
    try {
      const invoice = await fetchInvoiceByOrderId(order.id);
      setOrderInvoice(invoice);
      
      toast({
        title: "Success",
        description: "Payment recorded successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Success", 
        description: "Payment recorded successfully. Please refresh to see the latest data.",
      });
    }
  }

  const handlePaymentMapped = async () => {
    setIsMapPaymentModalOpen(false);
    
    // Refetch invoice data to show updated payment status
    try {
      const invoice = await fetchInvoiceByOrderId(order.id);
      setOrderInvoice(invoice);
      
      toast({
        title: "Success",
        description: "Payment mapped to invoice successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Success",
        description: "Payment mapped successfully. Please refresh to see the latest data.",
      });
    }
  }

  const getInvoiceStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid':
        return 'bg-green-100 text-green-800'
      case 'sent':
        return 'bg-blue-100 text-blue-800'
      case 'overdue':
        return 'bg-red-100 text-red-800'
      case 'partially_paid':
        return 'bg-yellow-100 text-yellow-800'
      case 'draft':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  // No need for loading or error states if we rely on the prop
  if (!order) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 p-6 rounded-lg">
          <h2 className="text-lg font-semibold text-primary">Error Loading Order</h2>
          <p className="mt-2 text-primary/80">Order data is not available.</p>
          <Button 
            variant="outline" 
            onClick={() => router.back()} 
            className="mt-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-4 sm:py-6">
      {/* Header Section - Responsive */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div className="flex items-center gap-2 sm:gap-4">
          <Button variant="ghost" onClick={() => router.back()} size="sm" className="p-2 sm:p-2">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-semibold">Order #{order.order_number}</h1>
            <Badge
              variant="secondary"
              className={`text-xs sm:text-sm ${
                getCurrentStatus() === "completed"
                  ? "bg-green-100 text-green-800"
                  : getCurrentStatus() === "cancelled"
                    ? "bg-red-100 text-red-800"
                    : getCurrentStatus() === "dispatched"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-blue-50 text-blue-700"
              }`}
            >
              {getCurrentStatus().charAt(0).toUpperCase() + getCurrentStatus().slice(1).replace("_", " ")}
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
          {/* <Button variant="outline" onClick={handleDispatchOrder} size="sm" className="text-xs sm:text-sm h-8 sm:h-9">
            <Truck className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
            Dispatch
          </Button> */}
          <Button variant="outline" size="sm" className="text-xs sm:text-sm h-8 sm:h-9">
            <Printer className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
            Print
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-9 sm:w-9">
                <MoreHorizontal className="h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem className="text-xs sm:text-sm">Edit Order</DropdownMenuItem>
              <DropdownMenuItem className="text-xs sm:text-sm">Cancel Order</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Main Content - Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Left Column - Takes full width on mobile, 2/3 on desktop */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          {/* Order Summary Card */}
          <Card className="p-4 sm:p-6">
            <div className="space-y-3 sm:space-y-4">
              <div className="flex flex-col sm:flex-row justify-between gap-2 text-xs sm:text-sm">
                <div>
                  <div className="text-muted-foreground mb-1">Ordered</div>
                  <div>{order.order_items?.length || 0} Product(s)</div>
                </div>
                <div className="sm:text-right">
                  <div className="text-muted-foreground mb-1">Order created</div>
                  <div>{new Date(order.created_at).toLocaleString()}</div>
                </div>
              </div>
            </div>
          </Card>

          {/* Customer Card */}
          <Card className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8 sm:h-10 sm:w-10 bg-purple-100">
                  <AvatarFallback className="text-purple-500 text-xs sm:text-sm">
                    {order.customer?.name?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium text-sm sm:text-base">{order.customer?.name || "Unknown Customer"}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground">Individual</div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="text-xs sm:text-sm h-8 sm:h-9">
                  <Mail className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                  Email
                </Button>
                <Button variant="outline" size="sm" className="text-xs sm:text-sm h-8 sm:h-9">
                  <Phone className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                  {order.customer?.phone || "No phone"}
                </Button>
              </div>
            </div>
          </Card>

          {/* Delivery Progress Card */}
          {/* <Card className="p-4 sm:p-6">
            <div className="space-y-3 sm:space-y-4">
              <h2 className="font-semibold text-sm sm:text-base">DELIVERY PROGRESS</h2>
              <div className="w-full bg-gray-200 h-1.5 sm:h-2 rounded-full">
                <div
                  className="bg-black h-full rounded-full"
                  style={{
                    width:
                      getCurrentStatus() === "completed" ? "100%" : getCurrentStatus() === "dispatched" ? "66%" : "33%",
                  }}
                ></div>
              </div>
              <div className="flex flex-col sm:flex-row justify-between items-start gap-2 text-xs sm:text-sm">
                <div>
                  <div className="text-muted-foreground mb-1">Delivery Status:</div>
                  <div className="font-semibold text-sm sm:text-base">
                    {getCurrentStatus().charAt(0).toUpperCase() + getCurrentStatus().slice(1).replace("_", " ")}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
                  <span className="text-xs sm:text-sm">
                    {logisticsData?.delivery_address || (order.delivery_location ? `${order.delivery_location.street}, ${order.delivery_location.city}` : "Address not set")}
                  </span>
                </div>
              </div>
              {logisticsData?.tracking_number && (
                <div className="text-xs sm:text-sm">
                  <span className="text-muted-foreground">Tracking: </span>
                  <span className="font-medium">{logisticsData.tracking_number}</span>
                </div>
              )}
            </div>
          </Card> */}

          {/* Order Items Table */}
          <Card className="p-4 sm:p-6 overflow-x-auto">
            <div className="space-y-4 sm:space-y-6">
              <div className="min-w-[500px] sm:min-w-full">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead>Variant</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {order.order_items?.map(item => (
                      <TableRow key={item.id}>
                        <TableCell>{item.product?.name || 'Unknown Product'}</TableCell>
                        <TableCell>
                          {item.variant?.name || ""}
                        </TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>KES {parseFloat(item.unit_price).toFixed(2)}</TableCell>
                        <TableCell className="text-right">KES {parseFloat(item.total_price).toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="space-y-2 text-xs sm:text-sm border-t pt-3 sm:pt-4">
                <div className="grid grid-cols-3 items-center">
                  <span className="col-start-2 text-right pr-2 sm:pr-4 text-muted-foreground">Subtotal</span>
                  <span className="text-right font-medium">KES {parseFloat(order.total_amount).toFixed(2)}</span>
                </div>
                <div className="grid grid-cols-3 items-center">
                  <span className="col-start-2 text-right pr-2 sm:pr-4 text-muted-foreground">Delivery</span>
                  <div className="col-start-2 flex items-center justify-end pr-2 sm:pr-4">
                    <HelpCircle className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground ml-1" />
                  </div>
                  <span className="text-right font-medium">KES 0.00</span>
                </div>
                <div className="grid grid-cols-3 items-center">
                  <span className="col-start-2 text-right pr-2 sm:pr-4 text-green-600">Discount</span>
                  <span className="text-right text-green-600">KES {parseFloat(order.discount || "0").toFixed(2)}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column - Payments/Invoices - Full width on mobile, 1/3 on desktop */}
        <div className="space-y-4 sm:space-y-6">
          <Card className="p-4 sm:p-6">
            <Tabs defaultValue="payments">
              <TabsList className="w-full">
                <TabsTrigger value="payments" className="flex-1 text-xs sm:text-sm">
                  Payments
                </TabsTrigger>
                <TabsTrigger value="invoices" className="flex-1 text-xs sm:text-sm">
                  Invoices
                </TabsTrigger>
                <TabsTrigger value="notes" className="flex-1 text-xs sm:text-sm">
                  Notes
                </TabsTrigger>
              </TabsList>
              <TabsContent value="payments" className="space-y-3 sm:space-y-4 mt-3 sm:mt-4">
                <div>
                  <div className="text-xs sm:text-sm text-muted-foreground mb-1">STATUS:</div>
                  <Badge variant="secondary" className={`text-xs sm:text-sm ${badgeStyles[paymentStatus]}`}>
                    {paymentStatus}
                  </Badge>
                </div>
                <div className="space-y-1 sm:space-y-2">
                  <div className="flex justify-between text-xs sm:text-sm">
                    <span className="text-muted-foreground">Total Paid:</span>
                    <span className="font-medium">KES {totalPaid.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs sm:text-sm">
                    <span className="text-muted-foreground">Balance:</span>
                    <span className="font-medium">KES {(parseFloat(order.total_amount) - totalPaid).toFixed(2)}</span>
                  </div>
                </div>
                {payments && payments.length > 0 ? (
                  <div className="space-y-3 sm:space-y-4">
                    {payments.map((payment) => (
                      <div key={payment.id} className="flex justify-between items-start">
                        <div>
                          <div className="font-medium text-xs">Payment #{payment.id.substring(0, 7)}</div>
                          <div className="text-xs text-muted-foreground">{payment.payment_method}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-xs">KES {parseFloat(payment.amount_paid).toFixed(2)}</div>
                          <div className="text-xs text-muted-foreground">{new Date(payment.created_at).toLocaleDateString()}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs sm:text-sm text-muted-foreground">No payments recorded yet</div>
                )}
                <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t">
                  <Button
                    className="w-full bg-black hover:bg-gray-800 text-white text-xs sm:text-sm h-8 sm:h-9"
                    onClick={() => setIsPaymentModalOpen(true)}
                  >
                    Record Payment
                    <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1 sm:ml-2" />
                  </Button>
                </div>
              </TabsContent>
              <TabsContent value="invoices" className="space-y-3 sm:space-y-4 mt-3 sm:mt-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs sm:text-sm font-medium">Invoices</div>
                  {!isLoadingInvoice && !orderInvoice && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsInvoiceModalOpen(true)}
                      className="text-xs h-8"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Create Invoice
                    </Button>
                  )}
                </div>
                
                {isLoadingInvoice ? (
                  <div className="text-center py-6">
                    <div className="text-sm text-muted-foreground">Loading invoice information...</div>
                  </div>
                ) : orderInvoice ? (
                  <div className="space-y-3">
                    <div className="border rounded-lg p-3 space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <div className="font-medium text-sm">
                            Invoice #{orderInvoice.invoice_number}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Issued: {new Date(orderInvoice.invoice_date).toLocaleDateString()}
                          </div>
                          {orderInvoice.due_date && (
                            <div className="text-xs text-muted-foreground">
                              Due: {new Date(orderInvoice.due_date).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                        <div className="text-right space-y-1">
                          <div className="font-medium text-sm">
                            KES {parseFloat(orderInvoice.total_amount.toString()).toFixed(2)}
                          </div>
                          <Badge 
                            variant="secondary" 
                            className={`text-xs ${getInvoiceStatusColor(orderInvoice.status)}`}
                          >
                            {orderInvoice.status.charAt(0).toUpperCase() + orderInvoice.status.slice(1).replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                      
                      {/* Invoice Line Items */}
                      {orderInvoice.line_items && orderInvoice.line_items.length > 0 && (
                        <div className="space-y-2 pt-2 border-t">
                          <div className="text-xs font-medium text-muted-foreground">Line Items</div>
                          <div className="space-y-2">
                            {orderInvoice.line_items.map((item, index) => (
                              <div key={item.id || index} className="flex justify-between items-start p-2 bg-gray-50 rounded text-xs">
                                <div className="flex-1">
                                  <div className="font-medium">{item.description}</div>
                                  <div className="text-muted-foreground">
                                    {item.quantity} {item.unit} × KES {parseFloat(item.unit_price.toString()).toFixed(2)}
                                  </div>
                                  {item.variant_id && (
                                    <div className="text-muted-foreground text-xs">
                                      Variant ID: {item.variant_id}
                                    </div>
                                  )}
                                </div>
                                <div className="text-right">
                                  <div className="font-medium">
                                    KES {(parseFloat(item.quantity.toString()) * parseFloat(item.unit_price.toString())).toFixed(2)}
                                  </div>
                                  {parseFloat(item.discount_amount.toString()) > 0 && (
                                    <div className="text-green-600 text-xs">
                                      -KES {parseFloat(item.discount_amount.toString()).toFixed(2)}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Invoice summary */}
                      <div className="space-y-2 pt-2 border-t">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Subtotal</span>
                          <span>KES {parseFloat(orderInvoice.subtotal.toString()).toFixed(2)}</span>
                        </div>
                        {parseFloat(orderInvoice.tax_amount.toString()) > 0 && (
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">Tax</span>
                            <span>KES {parseFloat(orderInvoice.tax_amount.toString()).toFixed(2)}</span>
                          </div>
                        )}
                        {parseFloat(orderInvoice.discount_amount.toString()) > 0 && (
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">Discount</span>
                            <span className="text-green-600">-KES {parseFloat(orderInvoice.discount_amount.toString()).toFixed(2)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-xs font-medium pt-1 border-t">
                          <span>Total</span>
                          <span>KES {parseFloat(orderInvoice.total_amount.toString()).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Amount Paid</span>
                          <span className="text-green-600">KES {parseFloat(orderInvoice.amount_paid.toString()).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Balance</span>
                          <span className={parseFloat(orderInvoice.balance_amount.toString()) > 0 ? "text-red-600" : "text-green-600"}>
                            KES {parseFloat(orderInvoice.balance_amount.toString()).toFixed(2)}
                          </span>
                        </div>
                      </div>
                      
                      {orderInvoice.notes && (
                        <div className="text-xs text-muted-foreground bg-gray-50 p-2 rounded">
                          <strong>Notes:</strong> {orderInvoice.notes}
                        </div>
                      )}

                      {orderInvoice.payment_terms && (
                        <div className="text-xs text-muted-foreground">
                          <strong>Payment Terms:</strong> {orderInvoice.payment_terms}
                        </div>
                      )}
                      
                      <div className="flex gap-2 pt-2 border-t">
                        <Button variant="outline" size="sm" className="text-xs h-7 flex-1">
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                        <Button variant="outline" size="sm" className="text-xs h-7 flex-1">
                          <Download className="h-3 w-3 mr-1" />
                          Download
                        </Button>
                        <Button variant="outline" size="sm" className="text-xs h-7 flex-1">
                          <Mail className="h-3 w-3 mr-1" />
                          Send
                        </Button>
                      </div>
                      
                      {/* Payment Management Actions */}
                      {parseFloat(orderInvoice.balance_amount.toString()) > 0 && (
                        <div className="flex gap-2 pt-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-xs h-7 flex-1"
                            onClick={() => setIsRecordPaymentModalOpen(true)}
                          >
                            <CreditCard className="h-3 w-3 mr-1" />
                            Record Payment
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-xs h-7 flex-1"
                            onClick={() => setIsMapPaymentModalOpen(true)}
                          >
                            <Plus className="h-3 w-3 mr-1" />
                            Map Payment
                          </Button>
                        </div>
                      )}
                      
                      <div className="flex gap-2 pt-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-xs h-7 w-full"
                          onClick={() => setIsPaymentHistoryModalOpen(true)}
                        >
                          <History className="h-3 w-3 mr-1" />
                          Payment History
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 space-y-2">
                    <FileText className="h-8 w-8 mx-auto text-muted-foreground" />
                    <div className="text-sm text-muted-foreground">No invoice created yet</div>
                    <div className="text-xs text-muted-foreground">
                      Create an invoice to bill this order
                    </div>
                  </div>
                )}
              </TabsContent>
              <TabsContent value="notes">
                <div className="text-xs sm:text-sm text-muted-foreground">{order.notes || "No notes yet"}</div>
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>

      {/* Modals */}
      <Sheet open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
        <SheetContent side="right" className="sm:max-w-[425px] w-full">
          <SheetHeader>
            <SheetTitle>Record Payment</SheetTitle>
            <SheetDescription>Enter payment details for order #{order.id}</SheetDescription>
          </SheetHeader>
          <PaymentModal orderId={order.id} onClose={() => setIsPaymentModalOpen(false)} />{" "}
        </SheetContent>
      </Sheet>

      <DeliveryLocationModal
        isOpen={isDeliveryLocationModalOpen}
        onClose={() => setIsDeliveryLocationModalOpen(false)}
        deliveryLocations={deliveryLocations.map(loc => ({
          ...loc,
          estate: loc.estate === undefined ? null : loc.estate,
          landmark: loc.landmark === undefined ? null : loc.landmark,
        }))}
        customerId={order.customer_id}
        onLocationSelected={handleDeliveryLocationSelected}
        onLocationAdded={async (newLocation) => {
          setDeliveryLocations((prev) => [
            ...prev,
            {
              ...newLocation,
              estate: newLocation.estate === undefined ? null : newLocation.estate,
              landmark: newLocation.landmark === undefined ? null : newLocation.landmark,
            } as DeliveryLocation
          ])
        }}
        onLocationUpdated={async (updatedLocation) => {
          try {
            const data = await apiCall<{ status: string; message: string; delivery_location: DeliveryLocation }>(
              `/delivery-locations/${updatedLocation.id}`,
              "POST",
              updatedLocation,
              true
            )
            if (data.status === "success" && data.delivery_location) {
              setDeliveryLocations((prev) => prev.map(loc => loc.id === data.delivery_location.id ? data.delivery_location : loc))
              toast({
                title: "Location updated",
                description: data.message || "Delivery location updated successfully.",
                variant: "default",
              })
            } else {
              toast({
                title: "Update failed",
                description: data.message || "Could not update delivery location.",
                variant: "destructive",
              })
            }
          } catch (error) {
            toast({
              title: "Error",
              description: "Failed to update delivery location.",
              variant: "destructive",
            })
          }
        }}
        onDispatchInitiated={handleDispatchInitiated}
        companyId={order.company_id || ""}
      />

      {/* Invoice Creation Modal */}
      <CreateInvoiceFromOrderModal
        open={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        onSuccess={handleInvoiceCreated}
      />

      {/* Payment Management Modals */}
      {orderInvoice && (
        <>
          <RecordPaymentModal
            isOpen={isRecordPaymentModalOpen}
            onClose={() => setIsRecordPaymentModalOpen(false)}
            invoiceId={orderInvoice.id}
            invoiceNumber={orderInvoice.invoice_number}
            totalAmount={parseFloat(orderInvoice.total_amount.toString())}
            balanceAmount={parseFloat(orderInvoice.balance_amount.toString())}
            onPaymentRecorded={handlePaymentRecorded}
          />

          <PaymentHistoryModal
            isOpen={isPaymentHistoryModalOpen}
            onClose={() => setIsPaymentHistoryModalOpen(false)}
            invoiceId={orderInvoice.id}
            invoiceNumber={orderInvoice.invoice_number}
          />

          <MapPaymentModal
            isOpen={isMapPaymentModalOpen}
            onClose={() => setIsMapPaymentModalOpen(false)}
            invoiceId={orderInvoice.id}
            invoiceNumber={orderInvoice.invoice_number}
            balanceAmount={parseFloat(orderInvoice.balance_amount.toString())}
            customerId={order.customer_id}
            onPaymentMapped={handlePaymentMapped}
          />
        </>
      )}
    </div>
  )
}
