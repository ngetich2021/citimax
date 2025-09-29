import type { ReactNode } from "react"
import apiCall from "./api"
import type { ProductCategory } from "./product-categories"
import { getApiUrl } from "@/lib/config"

// Define product types based on API response
export interface ProductStore {
  id: string
  company_id: string
  name: string
  description?: string | null
  store_code?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  city?: string | null
  state?: string | null
  country?: string | null
  postal_code?: string | null
  manager_name?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ProductCompany {
  id: string
  name: string
  description?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  city?: string | null
  state?: string | null
  country?: string | null
  postal_code?: string | null
  website?: string | null
  logo_url?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  is_first_time: boolean
  current_subscription_id?: string | null
}

export interface ProductVariant {
  damaged: number
  on_hold: number
  id: number
  allocated: number
  on_hand: number
  name: string
  sku: string
  price: number
  cost: number
  stock_quantity: number
  is_active: boolean
  options?: string[]
  images: string[]
  attributes: Record<string, string | string[]>
  store_id?: string
}

export interface Dimensions {
  length: string
  width: string
  height: string
}

export interface ProductData {
  name: string
  description?: string
  category?: string // now optional and stored as category id or name depending on backend
  brand?: string
  supplier?: string
  tags: string[]
  price: number
  cost: number
  last_price?: number
  sku?: string
  barcode?: string
  unit_of_measurement?: string
  stock: number
  lowStockThreshold: number
  trackInventory: boolean
  isActive: boolean
  weight?: number
  dimensions: Dimensions
  shippingClass?: string
  images: string[]
  primaryImageIndex: number
  hasVariations: boolean
  variants: ProductVariant[]
  store_id?: string
  product_code?: string
  is_featured?: boolean
  is_digital?: boolean
  on_hand?: number
  allocated?: number
  // category_id removed in favor of category (optional)
}

export interface ProductSupplier {
  id: string
  company_id: string
  name: string
  email?: string | null
  phone?: string | null
  address?: string | null
  city?: string | null
  state?: string | null
  country?: string | null
  postal_code?: string | null
  contact_person?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  company_id: string
  store_id: string
  name: string
  description?: string | null
  short_description?: string | null
  price: string
  unit_cost: string
  last_price: string | null
  stock_quantity: number
  low_stock_threshold: number
  category?: ProductCategory | null
  sku?: string | null
  barcode?: string | null
  brand?: string | null
  supplier?: string | ProductSupplier | null
  unit_of_measurement?: string | null
  is_active: boolean
  is_featured: boolean
  is_digital: boolean
  track_inventory: boolean
  weight?: string | null
  length?: string | null
  width?: string | null
  height?: string | null
  shipping_class?: string | null
  image_url?: string | null
  images: any[]
  primary_image_index: number
  has_variations: boolean
  tags: any[]
  created_at: string
  updated_at: string
  on_hand: number
  allocated: number
  category_id?: string | null
  expiry_date?: string | null
  on_hold: number
  damaged: number
  inventory_status: string
  product_number?: string | null
  supplier_id?: string | null
  product_code?: string | null
  store: ProductStore
  company: ProductCompany
  variants: ProductVariant[]
}

export interface ProductSummary {
  totalProducts: number
  activeProducts: number
  totalValue: number
  lowStockProducts: number
}

// New interface for API product summary response
export interface ApiProductSummary {
  status: string
  message: string
  data: {
    overview: {
      total_products: number
      active_products: number
      inactive_products: number
      featured_products: number
      digital_products: number
      products_with_variations: number
      recently_added: number
    }
    inventory: {
      low_stock_products: number
      out_of_stock_products: number
      total_inventory_value: number
      total_potential_value: number
      potential_profit: number
    }
    categories: {
      top_categories: {
        category_name: string
        product_count: number
      }[]
      categories_count: number
    }
    filters: {
      store_id: string | null
      company_id: string
    }
    generated_at: string
  }
}

export interface ProductResponse {
  status: "success" | "failed"
  message: string
  data: {
    current_page: number
    data: Product[]
    first_page_url: string
    from: number
    last_page: number
    last_page_url: string
    links: {
      url: string | null
      label: string
      active: boolean
    }[]
    next_page_url: string | null
    path: string
    per_page: number
    prev_page_url: string | null
    to: number
    total: number
  }
}

/**
 * Fetches products from the API with pagination support
 * @param page Page number (default: 1)
 * @param pageSize Number of items per page (default: 20)
 * @param filters Optional filters for search, status, category
 * @returns Promise<{data: Product[], count: number, pagination: object}> Array of products, total count, and pagination info
 */
export async function getProducts(
  page = 1,
  pageSize = 20,
  filters: {
    search?: string
    status?: string
    category?: string
  } = {}
): Promise<{ data: Product[]; count: number; pagination?: { current_page: number, per_page: number, total: number, last_page: number } }> {
  try {
    // Build query parameters
    const queryParams = new URLSearchParams()
    queryParams.append('page', page.toString())
    queryParams.append('per_page', pageSize.toString())
    
    if (filters.search) queryParams.append('search', filters.search)
    if (filters.status && filters.status !== 'all') queryParams.append('status', filters.status)
    if (filters.category && filters.category !== 'all') queryParams.append('category', filters.category)
    
    const queryString = queryParams.toString() ? `?${queryParams.toString()}` : ''

    const response = await apiCall<ProductResponse>(`/products${queryString}`, "GET", undefined, true)

    // Handle the response structure
    if (response.status === "success" && response.data && Array.isArray(response.data.data)) {
      const productsArray = response.data.data;
      const totalCount = response.data.total;

      const processedProducts = productsArray.map((product: any) => ({
        ...product,
        price: product.price || "0.00",
        unit_cost: product.unit_cost || "0.00",
        stock_quantity: Number(product.stock_quantity || 0),
        low_stock_threshold: Number(product.low_stock_threshold || 10),
        image_url: product.image_url || null,
        images: Array.isArray(product.images) ? product.images : [],
        is_active: Boolean(product.is_active),
        is_featured: Boolean(product.is_featured),
        is_digital: Boolean(product.is_digital),
        track_inventory: Boolean(product.track_inventory),
        has_variations: Boolean(product.has_variations),
        tags: Array.isArray(product.tags) ? product.tags : [],
        on_hand: Number(product.on_hand || 0),
        allocated: Number(product.allocated || 0),
        on_hold: Number(product.on_hold || 0),
        damaged: Number(product.damaged || 0),
      }));
      
      return {
        data: processedProducts,
        count: totalCount,
        pagination: {
          current_page: response.data.current_page,
          per_page: response.data.per_page,
          total: response.data.total,
          last_page: response.data.last_page
        }
      };
    } else {
      throw new Error("Unexpected API response structure")
    }
  } catch (error: any) {
    console.error("Error fetching products:", error);
    
    // Provide more user-friendly error messages
    if (error.message && error.message.includes("You are not logged in")) {
      throw new Error("You are not logged in. Please sign in and try again.")
    }
    
    if (error.message && error.message.includes("Failed to fetch")) {
      throw new Error("Unable to connect to the server. Please check your internet connection and try again.")
    }

    throw new Error(`Failed to fetch products: ${error.message || "Unknown error"}`)
  }
}

/**
 * Fetches a product by its ID
 * @param productId The ID of the product to fetch
 * @returns Promise<Product> The product or null if not found
 */
export async function getProductById(productId: string): Promise<any> {
  try {
    const response = await apiCall<{ status: string; data: Product; message?: string }>(`/products/${productId}`, "GET", undefined, true)

    if (response.status === "success" && response.data) {
      let product = response.data as any
      // Remove any quote or quote_items associations if present (type-safe)
      if ('quote' in product || 'quote_items' in product) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { quote, quote_items, ...cleanProduct } = product
        product = cleanProduct
      }
      return {
        status: "success",
        data: {
          ...product,
          price: product.price || "0.00",
          unit_cost: product.unit_cost || "0.00",
          stock_quantity: Number(product.stock_quantity || 0),
          low_stock_threshold: Number(product.low_stock_threshold || 10),
          image_url: product.image_url || null,
          images: Array.isArray(product.images) ? product.images : [],
          is_active: Boolean(product.is_active),
          is_featured: Boolean(product.is_featured),
          is_digital: Boolean(product.is_digital),
          track_inventory: Boolean(product.track_inventory),
          has_variations: Boolean(product.has_variations),
          tags: Array.isArray(product.tags) ? product.tags : [],
          on_hand: Number(product.on_hand || 0),
          allocated: Number(product.allocated || 0),
          on_hold: Number(product.on_hold || 0),
          damaged: Number(product.damaged || 0),
        },
      }
    } else {
      return {
        status: "error",
        message: typeof response.message === "string" ? response.message : "Failed to fetch product",
      }
    }
  } catch (error: any) {
    throw new Error(`Failed to fetch product: ${error.message || "Unknown error"}`)
  }
}

/**
 * Deletes a product
 * @param productId The ID of the product to delete
 * @returns Promise<boolean> True if deletion was successful
 */
export async function deleteProduct(productId: string): Promise<boolean> {
  try {
    const response = await apiCall<{ status: string; message?: string }>(`/products/${productId}`, "DELETE", undefined, true)

    if (response.status === "success") {
      return true
    } else {
      const errorMessage = typeof response.message === "string" ? response.message : "Failed to delete product"
      throw new Error(errorMessage)
    }
  } catch (error: any) {
    throw new Error(`Failed to delete product: ${error.message || "Unknown error"}`)
  }
}

/**
 * Creates a product using direct API call
 * @param productData The data for the new product
 * @returns Promise<{success: boolean, data?: any, message?: string}> Result of the operation
 */
export async function createProduct(productData: ProductData) {
  try {
    // Prepare the payload for the API call
    const payload = {
      name: productData.name.trim(),
      description: productData.description || null,
      short_description: productData.description ? productData.description.substring(0, 100) : null,
      product_code: productData.product_code || null,
      category: productData.category || null,
      sku: productData.sku?.trim() || null,
      barcode: productData.barcode?.trim() || null,
      brand: productData.brand?.trim() || null,
      supplier: productData.supplier?.trim() || null,
      unit_of_measurement: productData.unit_of_measurement || "piece",
      is_active: productData.isActive,
      is_featured: productData.is_featured || false,
      is_digital: productData.is_digital || false,
      track_inventory: productData.trackInventory,
      weight: productData.weight || null,
      length: productData.dimensions.length ? Number.parseFloat(productData.dimensions.length) : null,
      width: productData.dimensions.width ? Number.parseFloat(productData.dimensions.width) : null,
      height: productData.dimensions.height ? Number.parseFloat(productData.dimensions.height) : null,
      shipping_class: productData.shippingClass || null,
      image_url: productData.images.length > 0 ? productData.images[productData.primaryImageIndex] : null,
      images: productData.images,
      primary_image_index: productData.primaryImageIndex,
      has_variations: productData.hasVariations,
      tags: Array.isArray(productData.tags) ? productData.tags.filter(Boolean) : [],
      on_hand: productData.on_hand || 0,
      allocated: productData.allocated || 0,
      stock_quantity: productData.stock,
      low_stock_threshold: productData.lowStockThreshold,
      price: productData.price,
      unit_cost: productData.cost,
      last_price: productData.last_price || null,
      store_id: productData.store_id,
      variations: Array.isArray(productData.variants) ? productData.variants.map(variant => ({
        name: variant.name,
        sku: variant.sku,
        price: variant.price,
        cost: variant.cost,
        stock_quantity: variant.stock_quantity,
        is_active: variant.is_active,
        options: variant.options || [],
        images: variant.images,
        store_id: variant.store_id,
        allocated: variant.allocated,
        on_hand: variant.on_hand,
        attributes: variant.attributes
      })) : [],
    }

    // Add debug logging
    console.log('API payload being sent:', JSON.stringify(payload, null, 2))
    console.log('Has variations in payload:', payload.has_variations)
    console.log('Number of variations in payload:', payload.variations.length)
    
    if (payload.has_variations && payload.variations.length > 0) {
      console.log('Variations data:', JSON.stringify(payload.variations, null, 2))
      
      // Log the structure of the first variation to check if it matches expected format
      console.log('First variation structure:', {
        name: typeof payload.variations[0].name,
        sku: typeof payload.variations[0].sku,
        price: typeof payload.variations[0].price,
        cost: typeof payload.variations[0].cost,
        stock_quantity: typeof payload.variations[0].stock_quantity,
        is_active: typeof payload.variations[0].is_active,
        options: Array.isArray(payload.variations[0].options) ? payload.variations[0].options : 'Not an array',
        images: Array.isArray(payload.variations[0].images) ? payload.variations[0].images : 'Not an array',
        store_id: typeof payload.variations[0].store_id,
        allocated: typeof payload.variations[0].allocated,
        on_hand: typeof payload.variations[0].on_hand,
        attributes: typeof payload.variations[0].attributes
      });
    }

    const response = await apiCall<{ status: string; data: { id: string }; message?: string }>(
      "/products",
      "POST",
      payload,
      true
    )
    
    console.log('API response received:', response)

    // Check if response indicates success
    if (response.status === "success") {
      console.log('Product created successfully with ID:', response.data?.id)
      return {
        success: true,
        data: response.data,
        message: "Product created successfully.",
      }
    } else {
      // Handle error cases
      const errorMessage = response.message || "Failed to create product.";
      console.error('Product creation failed:', errorMessage)
      return {
        success: false,
        message: typeof errorMessage === "string" ? errorMessage : "Failed to create product.",
      }
    }
  } catch (error: any) {
    console.error('Exception in createProduct:', error)
    return {
      success: false,
      message: error.message || "Failed to create product.",
    }
  }
}

/**
 * Bulk creates products by sending them to the backend /products/bulk endpoint
 * @param products Array of product objects to create
 * @returns Promise<any> Backend response (success/failure summary)
 */
export async function createProductsBulk(products: any[]): Promise<any> {
  try {
    const response = await apiCall("/products/bulk", "POST", { products }, true)
    return response
  } catch (error: any) {
    throw new Error(error.message || "Bulk product creation failed")
  }
}

export async function updateProduct(productId: string, productData: any): Promise<any> {
  try {
    const response = await apiCall<{ status: string; data: Product; message?: string }>(
      `/products/${productId}`,
      "PUT",
      productData,
      true
    );
    return response;
  } catch (error: any) {
    return {
      status: "error",
      message: `Failed to update product: ${error.message || "Unknown error"}`,
    };
  }
}

/**
 * Fetches product summary from the API
 * @returns Promise<ApiProductSummary> Product summary data from API
 */
export async function getProductSummary(): Promise<ApiProductSummary> {
  try {
    const response = await apiCall<ApiProductSummary>("/products/summary", "GET", undefined, true)
    return response
  } catch (error: any) {
    console.error("Error fetching product summary:", error)
    throw new Error(`Failed to fetch product summary: ${error.message || "Unknown error"}`)
  }
}

/**
 * Calculates summary data for products
 * @param products Array of products
 * @returns ProductSummary Object with summary data
 */
export function calculateProductSummary(products: Product[]): ProductSummary {
  // Handle case where products might be undefined or null
  if (!products || !Array.isArray(products)) {
    return {
      totalProducts: 0,
      activeProducts: 0,
      totalValue: 0,
      lowStockProducts: 0,
    };
  }

  const totalProducts = products.length;
  const activeProducts = products.filter(p => p.is_active).length;
  
  // Safely calculate total value
  let totalValue = 0;
  try {
    totalValue = products.reduce((sum, p) => {
      const price = parseFloat(p.price || "0");
      const quantity = Number(p.stock_quantity || 0);
      return sum + (price * quantity);
    }, 0);
  } catch (error) {
    console.warn("Error calculating total product value:", error);
    totalValue = 0;
  }
  
  const lowStockProducts = products.filter((p) => {
    const stockQuantity = Number(p.stock_quantity || 0);
    const lowStockThreshold = Number(p.low_stock_threshold || 10);
    return stockQuantity <= lowStockThreshold;
  }).length;

  return {
    totalProducts,
    activeProducts,
    totalValue,
    lowStockProducts,
  };
}