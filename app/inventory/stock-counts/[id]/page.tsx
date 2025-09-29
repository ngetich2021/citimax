"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Search } from "lucide-react"

// Mock data for stock counts (same as in the list page)
const stockCounts = [
  { id: 1, date: "2023-06-15", store: "Store 1", countedBy: "John Doe", totalItems: 500, discrepancies: 5 },
  { id: 2, date: "2023-06-10", store: "Warehouse 1", countedBy: "Jane Smith", totalItems: 1000, discrepancies: 12 },
  { id: 3, date: "2023-06-05", store: "Store 2", countedBy: "Mike Johnson", totalItems: 750, discrepancies: 8 },
  // ... (other stock counts)
]

// Mock data for stock count details
const stockCountDetails = [
  { id: 1, sku: "PROD001", name: "Product 1", expectedQuantity: 100, countedQuantity: 98, discrepancy: -2 },
  { id: 2, sku: "PROD002", name: "Product 2", expectedQuantity: 50, countedQuantity: 52, discrepancy: 2 },
  { id: 3, sku: "PROD003", name: "Product 3", expectedQuantity: 75, countedQuantity: 75, discrepancy: 0 },
  { id: 4, sku: "PROD004", name: "Product 4", expectedQuantity: 30, countedQuantity: 29, discrepancy: -1 },
  { id: 5, sku: "PROD005", name: "Product 5", expectedQuantity: 60, countedQuantity: 60, discrepancy: 0 },
]

export default function StockCountDetailsPage() {
  const router = useRouter()
  const { id } = useParams()
  const [searchQuery, setSearchQuery] = useState("")

  const stockCount = stockCounts.find((count) => count.id === Number(id))

  if (!stockCount) {
    return <div>Stock count not found</div>
  }

  const filteredDetails = stockCountDetails.filter(
    (item) =>
      item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="container mx-auto py-6">
      <Button variant="ghost" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Stock Counts
      </Button>

      <h1 className="text-3xl font-bold mb-6">Stock Count Details</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Stock Count Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Date</p>
              <p className="text-xl font-semibold">{stockCount.date}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Store</p>
              <p className="text-xl font-semibold">{stockCount.store}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Counted By</p>
              <p className="text-xl font-semibold">{stockCount.countedBy}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Items</p>
              <p className="text-xl font-semibold">{stockCount.totalItems}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Discrepancies</p>
              <p className="text-xl font-semibold">{stockCount.discrepancies}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-2 mb-4">
        <div className="relative flex-grow">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <Input
            className="pl-8"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Product Name</TableHead>
              <TableHead>Expected Quantity</TableHead>
              <TableHead>Counted Quantity</TableHead>
              <TableHead>Discrepancy</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredDetails.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.sku}</TableCell>
                <TableCell>{item.name}</TableCell>
                <TableCell>{item.expectedQuantity}</TableCell>
                <TableCell>{item.countedQuantity}</TableCell>
                <TableCell>{item.discrepancy}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
