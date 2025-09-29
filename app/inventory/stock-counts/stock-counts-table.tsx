"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, Download, ChevronLeft, ChevronRight, Eye, X, Calendar } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ClipboardList, CheckCircle, Clock, AlertCircle, XCircle } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { FileSpreadsheet } from "lucide-react"
import type { StockCount, StockCountSummary } from "@/types/stock-counts"
import { format } from "date-fns"
import { StockCountDetailsModal } from "@/components/modals/stock-count-details-modal"
import { CreateStockCountSheet } from "./components/create-stock-count-sheet" // Import the new sheet

interface StockCountsTableProps {
  stockCounts: StockCount[]
  summaryData: StockCountSummary
  onStockCountCreated: (newCount: StockCount) => void // Add this prop to refresh data
}

export function StockCountsTable({
  stockCounts: initialStockCounts,
  summaryData,
  onStockCountCreated,
}: StockCountsTableProps) {
  const router = useRouter()
  const [stockCounts, setStockCounts] = useState<StockCount[]>(initialStockCounts)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedLocation, setSelectedLocation] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)
  const [selectedCounts, setSelectedCounts] = useState<string[]>([])
  const [totalItems, setTotalItems] = useState(initialStockCounts.length)
  const { toast } = useToast()
  const [selectedStockCountId, setSelectedStockCountId] = useState<string | null>(null)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)
  const [isCreateStockCountSheetOpen, setIsCreateStockCountSheetOpen] = useState(false) // State for the new sheet

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
    setSelectedCounts([])
  }, [searchQuery, selectedLocation, statusFilter])

  // Client-side filtering for demo purposes
  // In production, this would be handled by the server
  const filteredStockCounts = stockCounts.filter(
    (count) =>
      (selectedLocation === "all" || (count.store?.name || count.location) === selectedLocation) &&
      (statusFilter === "all" || count.status === statusFilter) &&
      (count.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        count.count_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ((count.created_by || '').toLowerCase().includes(searchQuery.toLowerCase())) ||
        ((count.store?.name || count.location || '').toLowerCase().includes(searchQuery.toLowerCase()))),
  )

  const totalPages = Math.ceil(filteredStockCounts.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentStockCounts = filteredStockCounts.slice(startIndex, endIndex)

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedCounts(currentStockCounts.map((c) => c.id))
    } else {
      setSelectedCounts([])
    }
  }

  const handleSelectCount = (countId: string, checked: boolean) => {
    if (checked) {
      setSelectedCounts([...selectedCounts, countId])
    } else {
      setSelectedCounts(selectedCounts.filter((id) => id !== countId))
    }
  }

  const exportToCSV = () => {
    const countsToExport =
      selectedCounts.length > 0 ? stockCounts.filter((c) => selectedCounts.includes(c.id)) : filteredStockCounts

    const csv = [
      [
        "Count Number",
        "Name",
        "Location",
        "Type",
        "Status",
        "Created By",
        "Scheduled Date",
        "Products Expected",
        "Products Counted",
        "Variances",
      ],
      ...countsToExport.map((c) => [
        c.count_number,
        c.name,
        c.store?.name || c.location || "-",
        c.count_type,
        c.status,
        c.created_by || "System",
        c.scheduled_date ? format(new Date(c.scheduled_date), "yyyy-MM-dd") : "-",
        c.total_products_expected.toString(),
        c.total_products_counted.toString(),
        c.total_variances.toString(),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `stock-counts-${new Date().toISOString().split("T")[0]}.csv`
    a.click()

    toast({
      title: "Export successful",
      description: `Exported ${countsToExport.length} stock counts to CSV`,
    })
  }

  const clearFilters = () => {
    setSearchQuery("")
    setSelectedLocation("all")
    setStatusFilter("all")
    setSelectedCounts([])
  }

  const hasActiveFilters = searchQuery || selectedLocation !== "all" || statusFilter !== "all"

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case "draft":
        return "border-yellow-500 text-yellow-500"
      case "in_progress":
        return "border-blue-500 text-blue-500"
      case "completed":
        return "border-green-500 text-green-500"
      case "approved":
        return "border-purple-500 text-purple-500"
      case "cancelled":
        return "border-red-500 text-red-500"
      default:
        return ""
    }
  }

  const formatStatusLabel = (status: string) => {
    switch (status) {
      case "in_progress":
        return "In Progress"
      default:
        return status.charAt(0).toUpperCase() + status.slice(1)
    }
  }

  const handleViewDetails = (stockCountId: string) => {
    setSelectedStockCountId(stockCountId)
    setIsDetailsModalOpen(true)
  }

  const handleCloseDetailsModal = () => {
    setIsDetailsModalOpen(false)
  }

  // Listen for changes to initialStockCounts prop
  useEffect(() => {
    setStockCounts(initialStockCounts);
  }, [initialStockCounts]);

  const handleStockCountCreated = (newCount: StockCount) => {
    setStockCounts((prev) => [newCount, ...prev]);
    onStockCountCreated(newCount); // Propagate up to refresh parent data if needed
  }

  return (
    <div className="space-y-4">
      {/* Metric Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Counts</CardTitle>
            <ClipboardList className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryData.totalCounts}</div>
            <p className="text-xs text-muted-foreground">All time counts</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryData.completedCounts}</div>
            <p className="text-xs text-muted-foreground">
              {summaryData.totalCounts > 0
                ? ((summaryData.completedCounts / summaryData.totalCounts) * 100).toFixed(1)
                : 0}
              % completion rate
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryData.inProgressCounts}</div>
            <p className="text-xs text-muted-foreground">Currently being counted</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryData.pendingCounts}</div>
            <p className="text-xs text-muted-foreground">Awaiting start</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cancelled</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryData.cancelledCounts}</div>
            <p className="text-xs text-muted-foreground">Cancelled counts</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Actions */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search stock counts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 w-full sm:w-[250px]"
            />
          </div>
          <Select value={selectedLocation} onValueChange={setSelectedLocation}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="All Locations" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Locations</SelectItem>
              {/* Extract locations from store.name or location field */}
              {Array.from(
                new Set(
                  stockCounts
                    .map((count) => count.store?.name || count.location)
                    .filter(Boolean)
                )
              ).map((location) => (
                <SelectItem key={location} value={location as string}>
                  {location}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="h-9">
              <X className="mr-2 h-4 w-4" />
              Clear filters
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2">
          {selectedCounts.length > 0 && (
            <span className="text-sm text-muted-foreground">{selectedCounts.length} selected</span>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-9">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={exportToCSV}>
                <FileSpreadsheet className="mr-2 h-4 w-4" />
                Export to CSV
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" className="h-9" onClick={() => setIsCreateStockCountSheetOpen(true)}>
            {" "}
            {/* Open the sheet */}
            <Plus className="mr-2 h-4 w-4" />
            New Count
          </Button>
        </div>
      </div>

      {/* Stock Counts Table */}
      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">
                <Checkbox
                  checked={currentStockCounts.length > 0 && selectedCounts.length === currentStockCounts.length}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead>Count #</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created By</TableHead>
              <TableHead>Scheduled</TableHead>
              <TableHead>Items</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentStockCounts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-8">
                  <p className="text-muted-foreground">No stock counts found</p>
                </TableCell>
              </TableRow>
            ) : (
              currentStockCounts.map((count) => (
                <TableRow key={count.id} className="hover:bg-muted/50">
                  <TableCell>
                    <Checkbox
                      checked={selectedCounts.includes(count.id)}
                      onCheckedChange={(checked) => handleSelectCount(count.id, checked as boolean)}
                    />
                  </TableCell>
                  <TableCell>{count.count_number}</TableCell>
                  <TableCell>{count.name}</TableCell>
                  <TableCell>{count.store?.name || count.location || "-"}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {count.count_type.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn(getStatusBadgeStyle(count.status))}>
                      {formatStatusLabel(count.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>{count.created_by || "System"}</TableCell>
                  <TableCell>
                    {count.scheduled_date ? (
                      <div className="flex items-center">
                        <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                        {format(new Date(count.scheduled_date), "MMM d, yyyy")}
                      </div>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">
                        {count.total_products_counted} / {count.total_products_expected}
                      </span>
                      {count.total_variances > 0 && (
                        <span className="text-xs text-red-500">
                          {count.total_variances} {count.total_variances === 1 ? 'variance' : 'variances'}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => handleViewDetails(count.id)}>
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {filteredStockCounts.length > 0 && (
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm">
            <span className="text-muted-foreground">Rows per page</span>
            <Select
              value={itemsPerPage.toString()}
              onValueChange={(value) => {
                setItemsPerPage(Number(value))
                setCurrentPage(1)
              }}
            >
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue placeholder={itemsPerPage} />
              </SelectTrigger>
              <SelectContent side="top">
                {[5, 10, 20, 50, 100].map((size) => (
                  <SelectItem key={size} value={size.toString()}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-[100px] items-center justify-center text-sm font-medium">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((old) => Math.max(old - 1, 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((old) => Math.min(old + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Stock Count Details Modal */}
      <StockCountDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={handleCloseDetailsModal}
        stockCountId={selectedStockCountId}
      />

      {/* Create Stock Count Sheet */}
      <CreateStockCountSheet
        isOpen={isCreateStockCountSheetOpen}
        onOpenChange={setIsCreateStockCountSheetOpen}
        onStockCountCreated={handleStockCountCreated}
      />
    </div>
  )
}
