"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { getProducts } from "@/lib/products"
import { createStockCount } from "@/lib/stock-counts" // Updated import
import type { StockCount } from "@/types/stock-counts"
import type { Product } from "@/lib/products"

interface CreateStockCountSheetProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onStockCountCreated: (newCount: StockCount) => void
}

export function CreateStockCountSheet({ isOpen, onOpenChange, onStockCountCreated }: CreateStockCountSheetProps) {
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [formState, setFormState] = useState({
    name: "",
    count_type: "full_inventory" as "full_inventory" | "cycle_count",
    location: "",
    scheduled_date: "",
    notes: "",
  })

  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoadingProducts(true)
        const productsList = await getProducts()
        setProducts(productsList || [])
      } catch (error: any) {
        toast({
          title: "Error",
          description: "Failed to load products for selection. " + (error.message || "Please try again."),
          variant: "destructive",
        })
      } finally {
        setLoadingProducts(false)
      }
    }

    if (isOpen) {
      fetchProducts()
      // Reset form when opening
      setFormState({
        name: "",
        count_type: "full_inventory",
        location: "",
        scheduled_date: "",
        notes: "",
      })
      setSelectedProducts([])
    }
  }, [isOpen, toast])

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormState((prev) => ({ ...prev, [name]: value }))
  }

  const handleProductSelection = (productId: string, isChecked: boolean) => {
    setSelectedProducts((prev) => (isChecked ? [...prev, productId] : prev.filter((id) => id !== productId)))
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)

    const { name, count_type, location, scheduled_date, notes } = formState

    if (!name || !location || !scheduled_date || selectedProducts.length === 0) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields and select at least one product.",
        variant: "destructive",
      })
      setSaving(false)
      return
    }

    try {
      // Prepare products data for the API
      const productsData = selectedProducts.map((productId) => ({
        product_id: productId,
        expected_quantity: products.find((p) => p.id === productId)?.stock_quantity || 0,
      }))

      // Create stock count via API
      const newStockCount = await createStockCount({
        name,
        count_type,
        location,
        scheduled_date,
        notes: notes || undefined,
        products: productsData,
      })

      if (!newStockCount) throw new Error("Failed to create stock count")

      toast({
        title: "Success",
        description: "Stock count created successfully!",
      })
      onStockCountCreated(newStockCount as StockCount) // Pass the newly created stock count
      onOpenChange(false)
      // Reset form state
      setFormState({
        name: "",
        count_type: "full_inventory",
        location: "",
        scheduled_date: "",
        notes: "",
      })
      setSelectedProducts([])
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create stock count.",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-2xl flex flex-col">
        <SheetHeader>
          <SheetTitle>Create New Stock Count</SheetTitle>
          <SheetDescription>Define the details for your new stock count.</SheetDescription>
        </SheetHeader>
        <form id="create-stock-count-form" onSubmit={handleSubmit} className="grid gap-6 py-4 flex-grow overflow-y-auto">
          <div className="space-y-2">
            <Label htmlFor="name">Count Name</Label>
            <Input id="name" name="name" value={formState.name} onChange={handleFormChange} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="count_type">Count Type</Label>
              <Select
                name="count_type"
                value={formState.count_type}
                onValueChange={(value) => setFormState((prev) => ({ ...prev, count_type: value as "full_inventory" | "cycle_count" }))}
                required
              >
                <SelectTrigger id="count_type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full_inventory">Full Inventory</SelectItem>
                  <SelectItem value="cycle_count">Cycle Count</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" name="location" value={formState.location} onChange={handleFormChange} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="scheduled_date">Scheduled Date</Label>
            <Input
              id="scheduled_date"
              name="scheduled_date"
              type="date"
              value={formState.scheduled_date}
              onChange={handleFormChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea id="notes" name="notes" value={formState.notes} onChange={handleFormChange} rows={3} />
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Products to Count ({selectedProducts.length} selected)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 max-h-60 overflow-y-auto border rounded-md p-4">
              {products.length === 0 ? (
                <p className="col-span-full text-center text-muted-foreground">No products available.</p>
              ) : (
                products.map((product) => (
                  <div key={product.id} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`product-${product.id}`}
                      checked={selectedProducts.includes(product.id)}
                      onChange={(e) => handleProductSelection(product.id, e.target.checked)}
                      className="h-4 w-4 text-[#E30040] border-gray-300 rounded focus:ring-[#E30040]"
                    />
                    <label
                      htmlFor={`product-${product.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {product.name} ({product.sku})
                    </label>
                  </div>
                ))
              )}
            </div>
          </div>
        </form>
        <SheetFooter className="mt-auto pt-4 border-t bg-background dark:bg-gray-950">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="create-stock-count-form" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              "Create Stock Count"
            )}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
