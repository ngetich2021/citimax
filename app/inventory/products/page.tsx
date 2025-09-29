"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, PackageCheck, DollarSign, AlertTriangle } from "lucide-react"
import { ProductTable } from "./product-table"
import { useState, useEffect } from "react"
import { getProducts, getProductSummary, type Product, type ApiProductSummary } from "@/lib/products"
import { useDataCache, invalidateCacheKey } from "@/lib/data-cache"
import { PermissionGuard } from "@/components/PermissionGuard"

export default function ProductsPage() {
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(20)
  
  // Use the data cache hook for products with pagination
  const { 
    data: productsData,
    isLoading: isLoadingProducts,
    refetch: refreshProducts,
    error,
    invalidateCache
  } = useDataCache<{data: Product[], count: number, pagination?: { current_page: number, per_page: number, total: number, last_page: number }}>(
    `products_page_${currentPage}_${itemsPerPage}`, 
    () => getProducts(currentPage, itemsPerPage, {}), // Fetch with pagination
    {
      expirationMs: 5 * 60 * 1000 // 5 minutes cache
    }
  )

  // Use the data cache hook for product summary
  const {
    data: productSummaryData,
    isLoading: isLoadingSummary,
    error: summaryError
  } = useDataCache<ApiProductSummary>(
    "product_summary",
    () => getProductSummary(),
    {
      expirationMs: 5 * 60 * 1000 // 5 minutes cache
    }
  )

  // Ensure products is always an array
  const safeProducts = productsData?.data || []
  const pagination = productsData?.pagination
  const totalProductsCount = productsData?.pagination?.total || productsData?.count || 0

  // Handle error state
  useEffect(() => {
    if (error) {
      console.error("Error loading products:", error)
    }
    if (summaryError) {
      console.error("Error loading product summary:", summaryError)
    }
  }, [error, summaryError])

  // Handle page change
  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage)
  }

  // Handle items per page change
  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    // Invalidate cache for the new configuration before changing state
    invalidateCacheKey(`products_page_1_${newItemsPerPage}`)
    setItemsPerPage(newItemsPerPage)
    setCurrentPage(1) // Reset to first page when changing items per page
  }

  // Extract key metrics from the API response
  const keyMetrics = {
    totalProducts: productSummaryData?.data?.overview?.total_products || 0,
    activeProducts: productSummaryData?.data?.overview?.active_products || 0,
    lowStockProducts: productSummaryData?.data?.inventory?.low_stock_products || 0,
    totalValue: productSummaryData?.data?.inventory?.total_inventory_value || 0
  }

  return (
    <PermissionGuard permissions={["can_view_products_menu","can_view_products",  "can_manage_system", "can_manage_company"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Products</h1>
          <p className="text-sm text-gray-600">
            Manage your product inventory and catalog
          </p>
        </div>

        {/* Summary Cards - Only 4 key metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoadingSummary ? (
                  <div className="h-6 w-16 bg-gray-200 rounded animate-pulse" />
                ) : (
                  keyMetrics.totalProducts
                )}
              </div>
              <p className="text-xs text-muted-foreground">All products in inventory</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Products</CardTitle>
              <PackageCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoadingSummary ? (
                  <div className="h-6 w-16 bg-gray-200 rounded animate-pulse" />
                ) : (
                  keyMetrics.activeProducts
                )}
              </div>
              <p className="text-xs text-muted-foreground">Currently available</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoadingSummary ? (
                  <div className="h-6 w-16 bg-gray-200 rounded animate-pulse" />
                ) : (
                  keyMetrics.lowStockProducts
                )}
              </div>
              <p className="text-xs text-muted-foreground">Products below threshold</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoadingSummary ? (
                  <div className="h-6 w-24 bg-gray-200 rounded animate-pulse" />
                ) : (
                  `KES ${keyMetrics.totalValue.toLocaleString()}`
                )}
              </div>
              <p className="text-xs text-muted-foreground">Inventory value</p>
            </CardContent>
          </Card>
        </div>

        <ProductTable 
          products={safeProducts} 
          summaryData={{
            totalProducts: keyMetrics.totalProducts,
            activeProducts: keyMetrics.activeProducts,
            totalValue: keyMetrics.totalValue,
            lowStockProducts: keyMetrics.lowStockProducts
          }}
          onProductUpdated={refreshProducts}
          isLoading={isLoadingProducts}
          error={error}
          onRefresh={refreshProducts}
          pagination={pagination}
          onPageChange={handlePageChange}
          onItemsPerPageChange={handleItemsPerPageChange}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
        />
      </div>
    </PermissionGuard>
  )
}