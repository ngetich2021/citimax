"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Loader2, Plus, Image as ImageIcon, Package, Trash2, X, Star } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { updateProduct } from "@/lib/products"
import { getProductCategories } from "@/lib/product-categories"
import { getSuppliers } from "@/lib/suppliers"
import { getStores } from "@/lib/stores"
import type { ProductCategory } from "@/lib/product-categories"
import type { Product } from "@/lib/products"
import type { Supplier } from "@/lib/suppliers"
import type { Store } from "@/lib/stores"

interface ProductVariant {
  id: string
  name: string
  sku: string
  price: string
  cost: string
  stock_quantity: string
  is_active: boolean
  store_id?: string
  images: string[]
  attributes: { key: string; value: string }[]
  allocated: number
  on_hand: number
  options: string[]
}

interface Dimensions {
  length: string
  width: string
  height: string
}

interface EditProductSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Product | null
  onProductUpdated: () => void
}

export function EditProductSheet({ open, onOpenChange, product, onProductUpdated }: EditProductSheetProps) {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Form data
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    brand: "",
    supplier: "",
    tags: "",
    price: "",
    cost: "",
    last_price: "",
    sku: "",
    barcode: "",
    unit_of_measurement: "piece",
    stock: "",
    lowStockThreshold: "10",
    trackInventory: true,
    isActive: true,
    weight: "",
    dimensions: {
      length: "",
      width: "",
      height: ""
    } as Dimensions,
    shippingClass: "standard",
    images: [] as string[],
    primaryImageIndex: 0,
    hasVariations: false,
    store_id: ""
  })
  
  // Variants
  const [variants, setVariants] = useState<ProductVariant[]>([
    {
      id: Date.now().toString(),
      name: "",
      sku: "",
      price: "",
      cost: "",
      stock_quantity: "",
      is_active: true,
      store_id: "",
      images: [],
      attributes: [],
      allocated: 0,
      on_hand: 0,
      options: []
    }
  ])
  
  // Dropdown data
  const [categories, setCategories] = useState<ProductCategory[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [stores, setStores] = useState<Store[]>([])
  
  // Load dropdown data
  useEffect(() => {
    if (open) {
      loadData()
    }
  }, [open])
  
  // Load product data when product changes
  useEffect(() => {
    if (product && open) {
      loadProductData()
    }
  }, [product, open])
  
  const loadData = async () => {
    setIsLoading(true)
    try {
      const [categoriesData, suppliersData, storesData] = await Promise.all([
        getProductCategories(),
        getSuppliers(),
        getStores()
      ])
      
      setCategories(categoriesData)
      setSuppliers(suppliersData)
      setStores(storesData)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load dropdown data",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }
  
  const loadProductData = () => {
    if (!product) return
    
    setFormData({
      name: product.name || "",
      description: product.description || "",
      category: product.category_id || (typeof product.category === 'object' ? product.category?.id || "" : product.category || ""),
      brand: product.brand || "",
      supplier: product.supplier_id || (typeof product.supplier === 'object' ? product.supplier?.id || "" : product.supplier || ""),
      tags: Array.isArray(product.tags) ? product.tags.join(", ") : "",
      price: product.price?.toString() || "",
      cost: product.unit_cost?.toString() || "",
      last_price: product.last_price?.toString() || "",
      sku: product.sku || "",
      barcode: product.barcode || "",
      unit_of_measurement: product.unit_of_measurement || "piece",
      stock: product.stock_quantity?.toString() || "",
      lowStockThreshold: product.low_stock_threshold?.toString() || "10",
      trackInventory: product.track_inventory ?? true,
      isActive: product.is_active ?? true,
      weight: product.weight?.toString() || "",
      dimensions: {
        length: product.length?.toString() || "",
        width: product.width?.toString() || "",
        height: product.height?.toString() || ""
      },
      shippingClass: product.shipping_class || "standard",
      images: Array.isArray(product.images) ? product.images : product.image_url ? [product.image_url] : [],
      primaryImageIndex: product.primary_image_index || 0,
      hasVariations: product.has_variations || false,
      store_id: product.store_id || ""
    })
    
    // Load variants if they exist
    if (product.has_variations && Array.isArray(product.variants) && product.variants.length > 0) {
      const mappedVariants = product.variants.map((variant: any) => ({
        id: variant.id || Date.now().toString() + Math.random(),
        name: variant.name || "",
        sku: variant.sku || "",
        price: variant.price?.toString() || "",
        cost: variant.cost?.toString() || "",
        stock_quantity: variant.stock_quantity?.toString() || "",
        is_active: variant.is_active ?? true,
        store_id: variant.store_id || product.store_id || "",
        images: Array.isArray(variant.images) ? variant.images : [],
        attributes: Array.isArray(variant.attributes) 
          ? variant.attributes.map((attr: any, index: number) => ({
              key: Object.keys(attr)[0] || "",
              value: Object.values(attr)[0] || ""
            }))
          : [],
        allocated: variant.allocated || 0,
        on_hand: variant.on_hand || 0,
        options: Array.isArray(variant.options) ? variant.options : []
      }))
      setVariants(mappedVariants)
    } else {
      setVariants([
        {
          id: Date.now().toString(),
          name: "",
          sku: "",
          price: "",
          cost: "",
          stock_quantity: "",
          is_active: true,
          store_id: "",
          images: [],
          attributes: [],
          allocated: 0,
          on_hand: 0,
          options: []
        }
      ])
    }
  }
  
  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }
  
  const handleDimensionsChange = (field: keyof Dimensions, value: string) => {
    setFormData(prev => ({
      ...prev,
      dimensions: {
        ...prev.dimensions,
        [field]: value
      }
    }))
  }
  
  const handleVariantChange = (id: string, field: keyof ProductVariant, value: string | boolean) => {
    setVariants(prev => 
      prev.map(variant => 
        variant.id === id 
          ? { ...variant, [field]: value } 
          : variant
      )
    )
  }
  
  const addVariant = () => {
    setVariants(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        name: "",
        sku: "",
        price: formData.price,
        cost: formData.cost,
        stock_quantity: "",
        is_active: true,
        store_id: formData.store_id,
        images: [],
        attributes: [],
        allocated: 0,
        on_hand: 0,
        options: []
      }
    ])
  }
  
  const removeVariant = (id: string) => {
    if (variants.length > 1) {
      setVariants(prev => prev.filter(variant => variant.id !== id))
    }
  }
  
  const addVariantAttribute = (variantId: string) => {
    setVariants(prev => 
      prev.map(variant => 
        variant.id === variantId 
          ? { 
              ...variant, 
              attributes: [...variant.attributes, { key: "", value: "" }] 
            } 
          : variant
      )
    )
  }
  
  const updateVariantAttribute = (variantId: string, index: number, field: "key" | "value", value: string) => {
    setVariants(prev => 
      prev.map(variant => 
        variant.id === variantId 
          ? { 
              ...variant, 
              attributes: variant.attributes.map((attr, i) => 
                i === index ? { ...attr, [field]: value } : attr
              ) 
            } 
          : variant
      )
    )
  }
  
  const removeVariantAttribute = (variantId: string, index: number) => {
    setVariants(prev => 
      prev.map(variant => 
        variant.id === variantId 
          ? { 
              ...variant, 
              attributes: variant.attributes.filter((_, i) => i !== index) 
            } 
          : variant
      )
    )
  }
  
  const addVariantOption = (variantId: string, option: string) => {
    setVariants(prev => 
      prev.map(variant => 
        variant.id === variantId 
          ? { 
              ...variant, 
              options: [...variant.options, option] 
            } 
          : variant
      )
    )
  }
  
  const removeVariantOption = (variantId: string, optionIndex: number) => {
    setVariants(prev => 
      prev.map(variant => 
        variant.id === variantId 
          ? { 
              ...variant, 
              options: variant.options.filter((_, i) => i !== optionIndex) 
            } 
          : variant
      )
    )
  }
  
  const updateVariantOption = (variantId: string, optionIndex: number, value: string) => {
    setVariants(prev => 
      prev.map(variant => 
        variant.id === variantId 
          ? { 
              ...variant, 
              options: variant.options.map((option, i) => 
                i === optionIndex ? value : option
              ) 
            } 
          : variant
      )
    )
  }
  
  const handleVariantImageUpload = (variantId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    
    // In a real implementation, you would upload these files to a server
    // For now, we'll just create mock URLs
    const newImages = Array.from(files).map((file, index) => 
      URL.createObjectURL(file)
    )
    
    setVariants(prev => 
      prev.map(variant => 
        variant.id === variantId 
          ? { 
              ...variant, 
              images: [...variant.images, ...newImages] 
            } 
          : variant
      )
    )
    
    // Reset the file input
    e.target.value = ""
  }
  
  const removeVariantImage = (variantId: string, imageIndex: number) => {
    setVariants(prev => 
      prev.map(variant => 
        variant.id === variantId 
          ? { 
              ...variant, 
              images: variant.images.filter((_, i) => i !== imageIndex) 
            } 
          : variant
      )
    )
  }
  
  const triggerFileInput = (inputId: string) => {
    const fileInput = document.getElementById(inputId) as HTMLInputElement | null
    if (fileInput) {
      fileInput.click()
    }
  }
  
  const handleProductImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    
    // In a real implementation, you would upload these files to a server
    // For now, we'll just create mock URLs
    const newImages = Array.from(files).map((file, index) => 
      URL.createObjectURL(file)
    )
    
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...newImages]
    }))
    
    // Reset the file input
    e.target.value = ""
  }
  
  const removeProductImage = (imageIndex: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== imageIndex),
      primaryImageIndex: prev.primaryImageIndex >= prev.images.length - 1 
        ? Math.max(0, prev.images.length - 2) 
        : prev.primaryImageIndex
    }))
  }
  
  const setPrimaryImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      primaryImageIndex: index
    }))
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!product) return
    
    setIsSubmitting(true)
    
    try {
      // Prepare product data to match the ProductData interface
      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        category: formData.category || undefined,
        brand: formData.brand.trim() || undefined,
        supplier: formData.supplier || undefined,
        tags: formData.tags 
          ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
          : [],
        price: parseFloat(formData.price) || 0,
        unit_cost: parseFloat(formData.cost) || 0,
        last_price: formData.last_price ? parseFloat(formData.last_price) : undefined,
        sku: formData.sku.trim() || undefined,
        barcode: formData.barcode.trim() || undefined,
        unit_of_measurement: formData.unit_of_measurement,
        stock_quantity: parseInt(formData.stock) || 0,
        low_stock_threshold: parseInt(formData.lowStockThreshold) || 10,
        track_inventory: formData.trackInventory,
        is_active: formData.isActive,
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        length: formData.dimensions.length ? parseFloat(formData.dimensions.length) : undefined,
        width: formData.dimensions.width ? parseFloat(formData.dimensions.width) : undefined,
        height: formData.dimensions.height ? parseFloat(formData.dimensions.height) : undefined,
        shipping_class: formData.shippingClass,
        images: formData.images,
        primary_image_index: formData.primaryImageIndex,
        has_variations: formData.hasVariations,
        variants: formData.hasVariations 
          ? variants.map(variant => ({
              name: variant.name.trim(),
              sku: variant.sku.trim() || "",
              price: parseFloat(variant.price) || 0,
              cost: parseFloat(variant.cost) || 0,
              stock_quantity: parseInt(variant.stock_quantity) || 0,
              is_active: variant.is_active,
              options: variant.options || [],
              images: variant.images,
              store_id: variant.store_id || formData.store_id,
              allocated: 0,
              on_hand: parseInt(variant.stock_quantity) || 0,
              attributes: variant.attributes.reduce((acc, attr) => {
                if (attr.key && attr.value) {
                  acc[attr.key] = attr.value;
                }
                return acc;
              }, {} as Record<string, string | string[]>)
            }))
          : [],
        store_id: formData.store_id
      }
      
      const result = await updateProduct(product.id, productData)
      
      if (result.status === "success") {
        toast({
          title: "Success",
          description: "Product updated successfully."
        })
        
        onProductUpdated()
        onOpenChange(false)
      } else {
        toast({
          title: "Error",
          description: result.message || "Failed to update product",
          variant: "destructive"
        })
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update product",
        variant: "destructive"
      })
    } finally {
      setIsSubmitting(false)
    }
  }
  
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent 
        className="w-full sm:max-w-4xl flex flex-col"
        style={{ maxWidth: '800px' }}
      >
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Edit Product
          </SheetTitle>
        </SheetHeader>
        
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (
          <>
          <div className="flex-1 overflow-y-auto p-6">
            <form id="edit-product-form" onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Product Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      placeholder="Enter product name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="brand">Brand</Label>
                    <Input
                      id="brand"
                      value={formData.brand}
                      onChange={(e) => handleInputChange("brand", e.target.value)}
                      placeholder="Enter brand"
                    />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange("description", e.target.value)}
                      placeholder="Enter product description"
                      rows={3}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) => handleInputChange("category", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(category => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="supplier">Supplier</Label>
                    <Select
                      value={formData.supplier}
                      onValueChange={(value) => handleInputChange("supplier", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select supplier" />
                      </SelectTrigger>
                      <SelectContent>
                        {suppliers.map(supplier => (
                          <SelectItem key={supplier.id} value={supplier.id}>
                            {supplier.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor="tags">Tags (comma-separated)</Label>
                    <Input
                      id="tags"
                      value={formData.tags}
                      onChange={(e) => handleInputChange("tags", e.target.value)}
                      placeholder="clothing, premium, cotton"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Pricing */}
            <Card>
              <CardHeader>
                <CardTitle>Pricing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Selling Price *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => handleInputChange("price", e.target.value)}
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cost">Cost Price</Label>
                    <Input
                      id="cost"
                      type="number"
                      step="0.01"
                      value={formData.cost}
                      onChange={(e) => handleInputChange("cost", e.target.value)}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last_price">Last Price</Label>
                    <Input
                      id="last_price"
                      type="number"
                      step="0.01"
                      value={formData.last_price}
                      onChange={(e) => handleInputChange("last_price", e.target.value)}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unit_of_measurement">Unit of Measurement</Label>
                    <Select
                      value={formData.unit_of_measurement}
                      onValueChange={(value) => handleInputChange("unit_of_measurement", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select unit" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="piece">Piece</SelectItem>
                        <SelectItem value="kg">Kilogram</SelectItem>
                        <SelectItem value="g">Gram</SelectItem>
                        <SelectItem value="lb">Pound</SelectItem>
                        <SelectItem value="oz">Ounce</SelectItem>
                        <SelectItem value="liter">Liter</SelectItem>
                        <SelectItem value="ml">Milliliter</SelectItem>
                        <SelectItem value="m">Meter</SelectItem>
                        <SelectItem value="cm">Centimeter</SelectItem>
                        <SelectItem value="ft">Foot</SelectItem>
                        <SelectItem value="inch">Inch</SelectItem>
                        <SelectItem value="box">Box</SelectItem>
                        <SelectItem value="pack">Pack</SelectItem>
                        <SelectItem value="pair">Pair</SelectItem>
                        <SelectItem value="set">Set</SelectItem>
                        <SelectItem value="dozen">Dozen</SelectItem>
                        <SelectItem value="roll">Roll</SelectItem>
                        <SelectItem value="bottle">Bottle</SelectItem>
                        <SelectItem value="can">Can</SelectItem>
                        <SelectItem value="bag">Bag</SelectItem>
                        <SelectItem value="carton">Carton</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Inventory */}
            <Card>
              <CardHeader>
                <CardTitle>Inventory</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="store_id">Store *</Label>
                    <Select
                      value={formData.store_id}
                      onValueChange={(value) => handleInputChange("store_id", value)}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select store" />
                      </SelectTrigger>
                      <SelectContent>
                        {stores.map(store => (
                          <SelectItem key={store.id} value={store.id}>
                            {store.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sku">SKU</Label>
                    <Input
                      id="sku"
                      value={formData.sku}
                      onChange={(e) => handleInputChange("sku", e.target.value)}
                      placeholder="Enter SKU"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="barcode">Barcode</Label>
                    <Input
                      id="barcode"
                      value={formData.barcode}
                      onChange={(e) => handleInputChange("barcode", e.target.value)}
                      placeholder="Enter barcode"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stock">Stock Quantity</Label>
                    <Input
                      id="stock"
                      type="number"
                      value={formData.stock}
                      onChange={(e) => handleInputChange("stock", e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lowStockThreshold">Low Stock Threshold</Label>
                    <Input
                      id="lowStockThreshold"
                      type="number"
                      value={formData.lowStockThreshold}
                      onChange={(e) => handleInputChange("lowStockThreshold", e.target.value)}
                      placeholder="10"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="trackInventory"
                      checked={formData.trackInventory}
                      onCheckedChange={(checked) => handleInputChange("trackInventory", checked)}
                    />
                    <Label htmlFor="trackInventory">Track Inventory</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="isActive"
                      checked={formData.isActive}
                      onCheckedChange={(checked) => handleInputChange("isActive", checked)}
                    />
                    <Label htmlFor="isActive">Active Product</Label>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Shipping & Physical Properties */}
            <Card>
              <CardHeader>
                <CardTitle>Shipping & Physical Properties</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="weight">Weight (grams)</Label>
                    <Input
                      id="weight"
                      type="number"
                      step="0.01"
                      value={formData.weight}
                      onChange={(e) => handleInputChange("weight", e.target.value)}
                      placeholder="Enter weight"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="shippingClass">Shipping Class</Label>
                    <Select
                      value={formData.shippingClass}
                      onValueChange={(value) => handleInputChange("shippingClass", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select shipping class" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="standard">Standard</SelectItem>
                        <SelectItem value="express">Express</SelectItem>
                        <SelectItem value="overnight">Overnight</SelectItem>
                        <SelectItem value="free">Free</SelectItem>
                        <SelectItem value="heavy">Heavy</SelectItem>
                        <SelectItem value="fragile">Fragile</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label>Dimensions (cm)</Label>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <Label htmlFor="length" className="text-xs">Length</Label>
                      <Input
                        id="length"
                        type="number"
                        step="0.01"
                        value={formData.dimensions.length}
                        onChange={(e) => handleDimensionsChange("length", e.target.value)}
                        placeholder="Length"
                      />
                    </div>
                    <div>
                      <Label htmlFor="width" className="text-xs">Width</Label>
                      <Input
                        id="width"
                        type="number"
                        step="0.01"
                        value={formData.dimensions.width}
                        onChange={(e) => handleDimensionsChange("width", e.target.value)}
                        placeholder="Width"
                      />
                    </div>
                    <div>
                      <Label htmlFor="height" className="text-xs">Height</Label>
                      <Input
                        id="height"
                        type="number"
                        step="0.01"
                        value={formData.dimensions.height}
                        onChange={(e) => handleDimensionsChange("height", e.target.value)}
                        placeholder="Height"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Variations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Variations</span>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="hasVariations"
                      checked={formData.hasVariations}
                      onCheckedChange={(checked) => handleInputChange("hasVariations", checked)}
                    />
                    <Label htmlFor="hasVariations">Has Variations</Label>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {formData.hasVariations && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-muted-foreground">
                        Add product variations (e.g., size, color)
                      </p>
                      <Button type="button" variant="outline" size="sm" onClick={addVariant}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Variation
                      </Button>
                    </div>
                    
                    {variants.map((variant, index) => (
                      <div key={variant.id} className="border rounded-lg p-4 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">Variation {index + 1}</h4>
                          {variants.length > 1 && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => removeVariant(variant.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor={`variant-name-${variant.id}`}>Name *</Label>
                            <Input
                              id={`variant-name-${variant.id}`}
                              value={variant.name}
                              onChange={(e) => handleVariantChange(variant.id, "name", e.target.value)}
                              placeholder="e.g., Small - Red"
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`variant-sku-${variant.id}`}>SKU</Label>
                            <Input
                              id={`variant-sku-${variant.id}`}
                              value={variant.sku}
                              onChange={(e) => handleVariantChange(variant.id, "sku", e.target.value)}
                              placeholder="Enter SKU"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`variant-price-${variant.id}`}>Price</Label>
                            <Input
                              id={`variant-price-${variant.id}`}
                              type="number"
                              step="0.01"
                              value={variant.price}
                              onChange={(e) => handleVariantChange(variant.id, "price", e.target.value)}
                              placeholder="0.00"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`variant-cost-${variant.id}`}>Cost</Label>
                            <Input
                              id={`variant-cost-${variant.id}`}
                              type="number"
                              step="0.01"
                              value={variant.cost}
                              onChange={(e) => handleVariantChange(variant.id, "cost", e.target.value)}
                              placeholder="0.00"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`variant-stock-${variant.id}`}>Stock Quantity</Label>
                            <Input
                              id={`variant-stock-${variant.id}`}
                              type="number"
                              value={variant.stock_quantity}
                              onChange={(e) => handleVariantChange(variant.id, "stock_quantity", e.target.value)}
                              placeholder="0"
                            />
                          </div>
                          <div className="flex items-center space-x-2 mt-6">
                            <Switch
                              id={`variant-active-${variant.id}`}
                              checked={variant.is_active}
                              onCheckedChange={(checked) => handleVariantChange(variant.id, "is_active", checked)}
                            />
                            <Label htmlFor={`variant-active-${variant.id}`}>Active</Label>
                          </div>
                        </div>
                        
                        {/* Variant Attributes */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Label>Attributes</Label>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => addVariantAttribute(variant.id)}
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              Add Attribute
                            </Button>
                          </div>
                          
                          {variant.attributes.map((attr, attrIndex) => (
                            <div key={attrIndex} className="flex gap-2 items-center">
                              <Input
                                value={attr.key}
                                onChange={(e) => updateVariantAttribute(variant.id, attrIndex, "key", e.target.value)}
                                placeholder="Attribute name"
                                className="flex-1"
                              />
                              <Input
                                value={attr.value}
                                onChange={(e) => updateVariantAttribute(variant.id, attrIndex, "value", e.target.value)}
                                placeholder="Attribute value"
                                className="flex-1"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => removeVariantAttribute(variant.id, attrIndex)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                        
                        {/* Variant Options */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Label>Options</Label>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => addVariantOption(variant.id, "")}
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              Add Option
                            </Button>
                          </div>
                          
                          {variant.options.map((option, optionIndex) => (
                            <div key={optionIndex} className="flex gap-2 items-center">
                              <Input
                                value={option}
                                onChange={(e) => updateVariantOption(variant.id, optionIndex, e.target.value)}
                                placeholder="Option value (e.g., size, color)"
                                className="flex-1"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => removeVariantOption(variant.id, optionIndex)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                        
                        {/* Variant Images */}
                        <div className="space-y-2">
                          <Label>Variant Images</Label>
                          <div className="space-y-2">
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              onChange={(e) => handleVariantImageUpload(variant.id, e)}
                              className="hidden"
                              id={`variant-image-upload-${variant.id}`}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => triggerFileInput(`variant-image-upload-${variant.id}`)}
                            >
                              <ImageIcon className="h-4 w-4 mr-2" />
                              Upload Images
                            </Button>
                            
                            {variant.images.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-2">
                                {variant.images.map((image, imgIndex) => (
                                  <div key={imgIndex} className="relative">
                                    <img 
                                      src={image} 
                                      alt={`Variant ${index + 1} Image ${imgIndex + 1}`} 
                                      className="w-16 h-16 object-cover rounded border"
                                    />
                                    <Button
                                      type="button"
                                      variant="destructive"
                                      size="sm"
                                      className="absolute -top-2 -right-2 h-5 w-5 p-0"
                                      onClick={() => removeVariantImage(variant.id, imgIndex)}
                                    >
                                      <X className="h-3 w-3" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Product Images */}
            <Card>
              <CardHeader>
                <CardTitle>Product Images</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleProductImageUpload}
                    className="hidden"
                    id="product-image-upload"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => triggerFileInput("product-image-upload")}
                  >
                    <ImageIcon className="h-4 w-4 mr-2" />
                    Upload Product Images
                  </Button>
                  
                  {formData.images.length > 0 && (
                    <div className="flex flex-wrap gap-4 mt-4">
                      {formData.images.map((image, imgIndex) => (
                        <div key={imgIndex} className="relative">
                          <img 
                            src={image} 
                            alt={`Product Image ${imgIndex + 1}`} 
                            className="w-24 h-24 object-cover rounded border"
                          />
                          <Button
                            type="button"
                            variant={formData.primaryImageIndex === imgIndex ? "default" : "secondary"}
                            size="sm"
                            className="absolute -top-2 -left-2 h-6 w-6 p-0"
                            onClick={() => setPrimaryImage(imgIndex)}
                          >
                            <Star className={`h-3 w-3 ${formData.primaryImageIndex === imgIndex ? "fill-current" : ""}`} />
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute -top-2 -right-2 h-6 w-6 p-0"
                            onClick={() => removeProductImage(imgIndex)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </form>
        </div>
        
        {/* Fixed Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4">
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" form="edit-product-form" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Package className="h-4 w-4 mr-2" />
                  Update Product
                </>
              )}
            </Button>
          </div>
        </div>
        </>
      )}
      </SheetContent>
    </Sheet>
  )
}