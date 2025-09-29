import apiCall from "./api"
import type {
  StockCount,
  StockCountSummary,
  StockCountOverview,
  StockCountVariance,
  StockCountDetails,
} from "@/types/stock-counts"

export interface StockCountResponse {
  status: string;
  stock_counts: StockCount[];
  total_count?: number;
  message?: string;
}

// Add new interfaces for creating stock counts
export interface CreateStockCountData {
  name: string;
  count_type: "full_inventory" | "cycle_count";
  location: string;
  scheduled_date: string;
  notes?: string;
  products: {
    product_id: string;
    expected_quantity: number;
  }[];
}

export interface CreateStockCountResponse {
  status: string;
  message?: string;
  stock_count: StockCount;
}

export interface StockCountDetailsResponse {
  status: string;
  message?: string;
  stock_count: StockCountDetails;
}

export interface StockCountLocationsResponse {
  status: string;
  message?: string;
  locations: string[];
}

/**
 * Fetches stock counts from the API
 * @param page Page number for pagination
 * @param pageSize Number of items per page
 * @param filters Optional filters for search, status, location, and date range
 * @returns Promise with stock counts data and total count
 */
export async function getStockCounts(
  page = 1,
  pageSize = 10,
  filters: {
    search?: string
    status?: string
    location?: string
    dateRange?: { from: string; to: string }
  } = {},
): Promise<{ data: StockCount[]; count: number }> {
  try {
    // Build query parameters
    const queryParams = new URLSearchParams();
    
    if (page) queryParams.append('page', page.toString());
    if (pageSize) queryParams.append('per_page', pageSize.toString());
    if (filters.search) queryParams.append('search', filters.search);
    if (filters.status && filters.status !== 'all') queryParams.append('status', filters.status);
    if (filters.location && filters.location !== 'all') queryParams.append('location', filters.location);
    if (filters.dateRange?.from) queryParams.append('from_date', filters.dateRange.from);
    if (filters.dateRange?.to) queryParams.append('to_date', filters.dateRange.to);
    
    const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
    
    // Make API call
    const response = await apiCall<StockCountResponse>(
      `/stock-counts${queryString}`,
      "GET",
      undefined,
      true
    );
    
    if (response.status === "success" && response.stock_counts) {
      return { 
        data: response.stock_counts,
        count: response.total_count || response.stock_counts.length 
      };
    } else {
      // Convert potential object error message to string
      const errorMessage = typeof response.message === "string" 
        ? response.message 
        : "Failed to fetch stock counts";
      throw new Error(errorMessage);
    }
  } catch (error: any) {
    throw new Error(`Failed to fetch stock counts: ${error.message || "Unknown error"}`);
  }
}

/**
 * Gets detailed information about a specific stock count
 * @param stockCountId ID of the stock count
 * @returns Promise with stock count details
 */
export async function getStockCountDetails(stockCountId: string): Promise<StockCountDetails | null> {
  try {
    const response = await apiCall<StockCountDetailsResponse>(
      `/stock-counts/${stockCountId}`,
      "GET",
      undefined,
      true
    );
    
    if (response.status === "success" && response.stock_count) {
      return response.stock_count;
    } else {
      // Convert potential object error message to string
      const errorMessage = typeof response.message === "string" 
        ? response.message 
        : "Failed to fetch stock count details";
      throw new Error(errorMessage);
    }
  } catch (error: any) {
    throw new Error(`Failed to fetch stock count details: ${error.message || "Unknown error"}`);
  }
}

/**
 * Gets summary information about all stock counts
 * @returns Promise with stock count summary
 */
export async function getStockCountSummary(): Promise<StockCountSummary> {
  try {
    // Since the /summary endpoint doesn't exist on the backend, calculate from the list
    const { data: stockCounts } = await getStockCounts(1, 1000); // Get all counts to calculate summary
    
    const totalCounts = stockCounts.length;
    const completedCounts = stockCounts.filter(count => count.status === 'completed').length;
    const inProgressCounts = stockCounts.filter(count => count.status === 'in_progress').length;
    const pendingCounts = stockCounts.filter(count => count.status === 'draft').length;
    const cancelledCounts = stockCounts.filter(count => count.status === 'cancelled').length;
    
    return {
      totalCounts,
      completedCounts,
      inProgressCounts,
      pendingCounts,
      cancelledCounts
    };
  } catch (error: any) {
    return {
      totalCounts: 0,
      completedCounts: 0,
      inProgressCounts: 0,
      pendingCounts: 0,
      cancelledCounts: 0,
    };
  }
}

/**
 * Gets a list of unique locations for stock counts
 * @returns Promise with array of location names
 */
export async function getStockCountLocations(): Promise<string[]> {
  try {
    const response = await apiCall<StockCountLocationsResponse>(
      "/stock-counts/locations",
      "GET",
      undefined,
      true
    );
    
    if (response.status === "success" && response.locations) {
      return response.locations;
    } else {
      // If API doesn't provide locations, extract from list
      const { data: stockCounts } = await getStockCounts(1, 1000);
      
      // Extract unique locations
      const locations = Array.from(
        new Set(
          stockCounts
            .map(count => count.location)
            .filter(location => location !== null) as string[]
        )
      );
      
      return locations;
    }
  } catch (error: any) {
    return [];
  }
}

/**
 * Creates a new stock count and associated product entries
 * @param data Stock count data with products to include
 * @returns Promise with the created stock count
 */
export async function createStockCount(data: CreateStockCountData): Promise<StockCount> {
  try {
    const response = await apiCall<CreateStockCountResponse>(
      "/stock-counts",
      "POST",
      data,
      true
    );
    
    if (response.status === "success" && response.stock_count) {
      return response.stock_count;
    } else {
      // Convert potential object error message to string
      const errorMessage = typeof response.message === "string" 
        ? response.message 
        : "Failed to create stock count";
      throw new Error(errorMessage);
    }
  } catch (error: any) {
    throw new Error(`Failed to create stock count: ${error.message || "Unknown error"}`);
  }
}
