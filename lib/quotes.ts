import apiCall from "@/lib/api"

// Define the Quote type based on the API response
export interface Quote {
  id: string
  customer_id: string
  company_id: string
  quote_number: string
  total_amount: string
  status: string
  valid_until: string
  created_at: string
  updated_at: string
  customer: {
    id: string
    name: string
    email: string
    phone: string
  } | null
  quote_items?: Array<{
    id: string
    product_id: string
    quantity: number
    unit_price: string
    product?: {
      id: string
      name: string
      description?: string
      price: string
    }
  }>
}

// API response interfaces
interface QuotesApiResponse {
  status: string
  quotes: {
    data: Quote[]
  }
  message?: string
}

interface QuoteApiResponse {
  status: string
  quote: Quote
  message?: string
}

// Singleton to track ongoing requests
class RequestTracker {
  private static instance: RequestTracker;
  private pendingRequests: Map<string, Promise<any>> = new Map();
  
  private constructor() {}
  
  public static getInstance(): RequestTracker {
    if (!RequestTracker.instance) {
      RequestTracker.instance = new RequestTracker();
    }
    return RequestTracker.instance;
  }
  
  public trackRequest<T>(key: string, requestFn: () => Promise<T>): Promise<T> {
    // If there's already a pending request for this key, return it
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key) as Promise<T>;
    }
    
    // Otherwise, create a new request and track it
    const requestPromise = requestFn()
      .finally(() => {
        // Remove from tracking once completed (whether success or failure)
        this.pendingRequests.delete(key);
      });
      
    this.pendingRequests.set(key, requestPromise);
    return requestPromise;
  }
}

// Helper function to normalize quote data
function normalizeQuote(quote: Quote): Quote {
  return {
    ...quote,
    total_amount: quote.total_amount || "0",
    status: quote.status || "pending",
    customer: quote.customer || { id: "", name: "Unknown", email: "", phone: "" },
    quote_items: (quote.quote_items || []).map(item => ({
      ...item,
      unit_price: item.unit_price || "0",
      product: item.product || { id: item.product_id, name: "Unknown Product", price: "0" }
    }))
  };
}

/**
 * Fetches a list of quotes from the API.
 * Uses request deduplication to prevent multiple concurrent requests for the same data.
 */
export async function fetchQuotes(
  filters: {
    search?: string;
    status?: string;
    dateRange?: { from: string; to: string };
  } = {}
): Promise<Quote[]> {
  // Server-side check
  if (typeof window === 'undefined') {
    return [];
  }

  // Check for token
  const token = localStorage.getItem('token');
  if (!token) {
    return [];
  }
  
  // Build query parameters
  const queryParams = new URLSearchParams();
  
  if (filters.search) queryParams.append('search', filters.search);
  if (filters.status && filters.status !== 'all') queryParams.append('status', filters.status);
  if (filters.dateRange?.from) queryParams.append('from_date', filters.dateRange.from);
  if (filters.dateRange?.to) queryParams.append('to_date', filters.dateRange.to);
  
  const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
  const requestKey = `quotes${queryString}`;
  
  // Use the RequestTracker to deduplicate requests
  return RequestTracker.getInstance().trackRequest(requestKey, async () => {
    try {
      const response = await apiCall<QuotesApiResponse>(`/quotes${queryString}`, "GET", undefined, true);

      if (response.status === "success" && response.quotes?.data) {
        return response.quotes.data.map(normalizeQuote);
      } else {
        const errorMessage = typeof response.message === 'string' 
          ? response.message 
          : 'Failed to fetch quotes';
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      // Handle specific error types without throwing
      if (
        (error.message && error.message.includes("role")) ||
        (error.message && error.message.includes("company_id") && error.message.includes("null")) ||
        error.isPdoError
      ) {
        return [];
      }
      
      throw error;
    }
  });
}

/**
 * Fetches a single quote by ID.
 * Uses request deduplication to prevent multiple concurrent requests for the same quote.
 */
export async function getQuoteById(quoteId: string): Promise<Quote | null> {
  // Server-side check
  if (typeof window === 'undefined') {
    return null;
  }

  // Check for token
  const token = localStorage.getItem('token');
  if (!token) {
    return null;
  }
  
  const requestKey = `quote_${quoteId}`;
  
  // Use the RequestTracker to deduplicate requests
  return RequestTracker.getInstance().trackRequest(requestKey, async () => {
    try {
      const response = await apiCall<QuoteApiResponse>(`/quotes/${quoteId}`, "GET", undefined, true);
      
      if (response.status === "success" && response.quote) {
        return normalizeQuote(response.quote);
      } else {
        const errorMessage = typeof response.message === 'string' 
          ? response.message 
          : 'Failed to fetch quote';
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      // Handle specific error types without throwing
      if (
        (error.message && error.message.includes("role")) ||
        (error.message && error.message.includes("company_id") && error.message.includes("null")) ||
        error.isPdoError
      ) {
        return null;
      }
      
      throw error;
    }
  });
}

/**
 * Creates a new quote in the system.
 */
export async function createQuote(quoteData: {
  customer_id: string;
  quote_items: { product_id: string; quantity: number; unit_price: string }[];
  notes?: string;
  valid_until?: string;
}): Promise<Quote> {
  // Server-side check
  if (typeof window === 'undefined') {
    throw new Error("createQuote must be called client-side");
  }
  
  // Check for token
  const token = localStorage.getItem('token');
  if (!token) {
    throw new Error("Authentication required. Please sign in to create a quote.");
  }
  
  const requestKey = `create_quote_${Date.now()}`;
  
  // Use the RequestTracker to deduplicate requests
  return RequestTracker.getInstance().trackRequest(requestKey, async () => {
    try {
      const response = await apiCall<QuoteApiResponse>("/quotes", "POST", quoteData, true);
      
      if (response.status === "success" && response.quote) {
        return normalizeQuote(response.quote);
      } else {
        const errorMessage = typeof response.message === 'string' 
          ? response.message 
          : 'Failed to create quote';
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      // For create operations, we don't want to silently handle errors
      // But we'll provide more context for specific error types
      if (error.message && error.message.includes("role")) {
        throw new Error("You don't have permission to create quotes. Please check your role.");
      }
      
      if (error.message && error.message.includes("company_id") && error.message.includes("null")) {
        throw new Error("Company ID is required. Please ensure your account is associated with a company.");
      }
      
      if (error.isPdoError) {
        throw new Error("Database connection issue occurred. Please try again.");
      }
      
      throw error;
    }
  });
}

/**
 * Updates an existing quote.
 */
export async function updateQuote(
  quoteId: string, 
  quoteData: {
    customer_id?: string;
    quote_items?: { product_id: string; quantity: number; unit_price: string }[];
    notes?: string;
    valid_until?: string;
    status?: string;
  }
): Promise<Quote> {
  // Server-side check
  if (typeof window === 'undefined') {
    throw new Error("updateQuote must be called client-side");
  }
  
  // Check for token
  const token = localStorage.getItem('token');
  if (!token) {
    throw new Error("Authentication required. Please sign in to update a quote.");
  }
  
  const requestKey = `update_quote_${quoteId}_${Date.now()}`;
  
  // Use the RequestTracker to deduplicate requests
  return RequestTracker.getInstance().trackRequest(requestKey, async () => {
    try {
      const response = await apiCall<QuoteApiResponse>(`/quotes/${quoteId}`, "PUT", quoteData, true);
      
      if (response.status === "success" && response.quote) {
        return normalizeQuote(response.quote);
      } else {
        const errorMessage = typeof response.message === 'string' 
          ? response.message 
          : 'Failed to update quote';
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      // For update operations, we don't want to silently handle errors
      // But we'll provide more context for specific error types
      if (error.message && error.message.includes("role")) {
        throw new Error("You don't have permission to update quotes. Please check your role.");
      }
      
      if (error.message && error.message.includes("company_id") && error.message.includes("null")) {
        throw new Error("Company ID is required. Please ensure your account is associated with a company.");
      }
      
      if (error.isPdoError) {
        throw new Error("Database connection issue occurred. Please try again.");
      }
      
      throw error;
    }
  });
}

/**
 * Deletes a quote by ID.
 */
export async function deleteQuote(quoteId: string): Promise<boolean> {
  // Server-side check
  if (typeof window === 'undefined') {
    throw new Error("deleteQuote must be called client-side");
  }
  
  // Check for token
  const token = localStorage.getItem('token');
  if (!token) {
    throw new Error("Authentication required. Please sign in to delete a quote.");
  }
  
  const requestKey = `delete_quote_${quoteId}`;
  
  // Use the RequestTracker to deduplicate requests
  return RequestTracker.getInstance().trackRequest(requestKey, async () => {
    try {
      const response = await apiCall<{status: string; message?: string}>(
        `/quotes/${quoteId}`, 
        "DELETE", 
        undefined, 
        true
      );
      
      if (response.status === "success") {
        return true;
      } else {
        const errorMessage = typeof response.message === 'string' 
          ? response.message 
          : 'Failed to delete quote';
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      // For delete operations, we don't want to silently handle errors
      // But we'll provide more context for specific error types
      if (error.message && error.message.includes("role")) {
        throw new Error("You don't have permission to delete quotes. Please check your role.");
      }
      
      if (error.message && error.message.includes("company_id") && error.message.includes("null")) {
        throw new Error("Company ID is required. Please ensure your account is associated with a company.");
      }
      
      if (error.isPdoError) {
        throw new Error("Database connection issue occurred. Please try again.");
      }
      
      throw error;
    }
  });
}
