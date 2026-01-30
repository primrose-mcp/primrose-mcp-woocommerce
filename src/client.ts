/**
 * WooCommerce API Client
 *
 * Handles all HTTP communication with the WooCommerce REST API v3.
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple WooCommerce stores.
 */

import type {
  Attribute,
  AttributeCreateInput,
  AttributeUpdateInput,
  AttributeTerm,
  AttributeTermCreateInput,
  AttributeTermUpdateInput,
  CategoryCreateInput,
  CategoryUpdateInput,
  Continent,
  Country,
  Coupon,
  CouponCreateInput,
  CouponUpdateInput,
  Currency,
  Customer,
  CustomerCreateInput,
  CustomerDownload,
  CustomerUpdateInput,
  Order,
  OrderCreateInput,
  OrderNote,
  OrderNoteCreateInput,
  OrderUpdateInput,
  PaginatedResponse,
  PaginationParams,
  PaymentGateway,
  PaymentGatewayUpdateInput,
  Product,
  ProductCategory,
  ProductCreateInput,
  ProductReview,
  ProductTag,
  ProductUpdateInput,
  ProductVariation,
  Refund,
  RefundCreateInput,
  Report,
  ReviewCreateInput,
  ReviewUpdateInput,
  SalesReport,
  SettingGroup,
  SettingOption,
  SettingUpdateInput,
  ShippingClass,
  ShippingClassCreateInput,
  ShippingClassUpdateInput,
  ShippingMethod,
  ShippingZone,
  ShippingZoneCreateInput,
  ShippingZoneLocation,
  ShippingZoneMethod,
  ShippingZoneMethodCreateInput,
  ShippingZoneMethodUpdateInput,
  ShippingZoneUpdateInput,
  SystemStatus,
  SystemStatusTool,
  TagCreateInput,
  TagUpdateInput,
  TaxClass,
  TaxClassCreateInput,
  TaxRate,
  TaxRateCreateInput,
  TaxRateUpdateInput,
  TopSellersReport,
  VariationCreateInput,
  VariationUpdateInput,
  Webhook,
  WebhookCreateInput,
  WebhookUpdateInput,
} from './types/entities.js';
import type { TenantCredentials } from './types/env.js';
import { ApiError, AuthenticationError, RateLimitError } from './utils/errors.js';

// =============================================================================
// Helper Functions
// =============================================================================

/**
 * Convert snake_case keys to camelCase
 */
function toCamelCase(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

/**
 * Convert camelCase keys to snake_case
 */
function toSnakeCase(str: string): string {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

/**
 * Transform object keys from snake_case to camelCase
 */
function transformKeys<T>(obj: unknown): T {
  if (obj === null || obj === undefined) {
    return obj as T;
  }
  if (Array.isArray(obj)) {
    return obj.map((item) => transformKeys(item)) as T;
  }
  if (typeof obj === 'object') {
    const transformed: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      transformed[toCamelCase(key)] = transformKeys(value);
    }
    return transformed as T;
  }
  return obj as T;
}

/**
 * Transform object keys from camelCase to snake_case for API requests
 */
function transformKeysToSnake(obj: unknown): unknown {
  if (obj === null || obj === undefined) {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map((item) => transformKeysToSnake(item));
  }
  if (typeof obj === 'object') {
    const transformed: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      transformed[toSnakeCase(key)] = transformKeysToSnake(value);
    }
    return transformed;
  }
  return obj;
}

// =============================================================================
// WooCommerce Client Interface
// =============================================================================

export interface WooCommerceClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string }>;

  // Products
  listProducts(params?: ProductListParams): Promise<PaginatedResponse<Product>>;
  getProduct(id: number): Promise<Product>;
  createProduct(input: ProductCreateInput): Promise<Product>;
  updateProduct(id: number, input: ProductUpdateInput): Promise<Product>;
  deleteProduct(id: number, force?: boolean): Promise<Product>;

  // Product Variations
  listVariations(
    productId: number,
    params?: PaginationParams
  ): Promise<PaginatedResponse<ProductVariation>>;
  getVariation(productId: number, variationId: number): Promise<ProductVariation>;
  createVariation(productId: number, input: VariationCreateInput): Promise<ProductVariation>;
  updateVariation(
    productId: number,
    variationId: number,
    input: VariationUpdateInput
  ): Promise<ProductVariation>;
  deleteVariation(productId: number, variationId: number, force?: boolean): Promise<ProductVariation>;

  // Product Categories
  listCategories(params?: PaginationParams): Promise<PaginatedResponse<ProductCategory>>;
  getCategory(id: number): Promise<ProductCategory>;
  createCategory(input: CategoryCreateInput): Promise<ProductCategory>;
  updateCategory(id: number, input: CategoryUpdateInput): Promise<ProductCategory>;
  deleteCategory(id: number, force?: boolean): Promise<ProductCategory>;

  // Product Tags
  listTags(params?: PaginationParams): Promise<PaginatedResponse<ProductTag>>;
  getTag(id: number): Promise<ProductTag>;
  createTag(input: TagCreateInput): Promise<ProductTag>;
  updateTag(id: number, input: TagUpdateInput): Promise<ProductTag>;
  deleteTag(id: number, force?: boolean): Promise<ProductTag>;

  // Product Attributes
  listAttributes(): Promise<Attribute[]>;
  getAttribute(id: number): Promise<Attribute>;
  createAttribute(input: AttributeCreateInput): Promise<Attribute>;
  updateAttribute(id: number, input: AttributeUpdateInput): Promise<Attribute>;
  deleteAttribute(id: number, force?: boolean): Promise<Attribute>;

  // Attribute Terms
  listAttributeTerms(
    attributeId: number,
    params?: PaginationParams
  ): Promise<PaginatedResponse<AttributeTerm>>;
  getAttributeTerm(attributeId: number, termId: number): Promise<AttributeTerm>;
  createAttributeTerm(attributeId: number, input: AttributeTermCreateInput): Promise<AttributeTerm>;
  updateAttributeTerm(
    attributeId: number,
    termId: number,
    input: AttributeTermUpdateInput
  ): Promise<AttributeTerm>;
  deleteAttributeTerm(
    attributeId: number,
    termId: number,
    force?: boolean
  ): Promise<AttributeTerm>;

  // Product Reviews
  listReviews(params?: ReviewListParams): Promise<PaginatedResponse<ProductReview>>;
  getReview(id: number): Promise<ProductReview>;
  createReview(input: ReviewCreateInput): Promise<ProductReview>;
  updateReview(id: number, input: ReviewUpdateInput): Promise<ProductReview>;
  deleteReview(id: number, force?: boolean): Promise<ProductReview>;

  // Shipping Classes
  listShippingClasses(params?: PaginationParams): Promise<PaginatedResponse<ShippingClass>>;
  getShippingClass(id: number): Promise<ShippingClass>;
  createShippingClass(input: ShippingClassCreateInput): Promise<ShippingClass>;
  updateShippingClass(id: number, input: ShippingClassUpdateInput): Promise<ShippingClass>;
  deleteShippingClass(id: number, force?: boolean): Promise<ShippingClass>;

  // Orders
  listOrders(params?: OrderListParams): Promise<PaginatedResponse<Order>>;
  getOrder(id: number): Promise<Order>;
  createOrder(input: OrderCreateInput): Promise<Order>;
  updateOrder(id: number, input: OrderUpdateInput): Promise<Order>;
  deleteOrder(id: number, force?: boolean): Promise<Order>;

  // Order Notes
  listOrderNotes(orderId: number): Promise<OrderNote[]>;
  getOrderNote(orderId: number, noteId: number): Promise<OrderNote>;
  createOrderNote(orderId: number, input: OrderNoteCreateInput): Promise<OrderNote>;
  deleteOrderNote(orderId: number, noteId: number, force?: boolean): Promise<OrderNote>;

  // Refunds
  listRefunds(orderId: number, params?: PaginationParams): Promise<PaginatedResponse<Refund>>;
  getRefund(orderId: number, refundId: number): Promise<Refund>;
  createRefund(orderId: number, input: RefundCreateInput): Promise<Refund>;
  deleteRefund(orderId: number, refundId: number, force?: boolean): Promise<Refund>;

  // Customers
  listCustomers(params?: CustomerListParams): Promise<PaginatedResponse<Customer>>;
  getCustomer(id: number): Promise<Customer>;
  createCustomer(input: CustomerCreateInput): Promise<Customer>;
  updateCustomer(id: number, input: CustomerUpdateInput): Promise<Customer>;
  deleteCustomer(id: number, force?: boolean): Promise<Customer>;
  getCustomerDownloads(id: number): Promise<CustomerDownload[]>;

  // Coupons
  listCoupons(params?: CouponListParams): Promise<PaginatedResponse<Coupon>>;
  getCoupon(id: number): Promise<Coupon>;
  createCoupon(input: CouponCreateInput): Promise<Coupon>;
  updateCoupon(id: number, input: CouponUpdateInput): Promise<Coupon>;
  deleteCoupon(id: number, force?: boolean): Promise<Coupon>;

  // Reports
  listReports(): Promise<Report[]>;
  getSalesReport(params?: ReportParams): Promise<SalesReport[]>;
  getTopSellersReport(params?: ReportParams): Promise<TopSellersReport[]>;

  // Tax Rates
  listTaxRates(params?: PaginationParams): Promise<PaginatedResponse<TaxRate>>;
  getTaxRate(id: number): Promise<TaxRate>;
  createTaxRate(input: TaxRateCreateInput): Promise<TaxRate>;
  updateTaxRate(id: number, input: TaxRateUpdateInput): Promise<TaxRate>;
  deleteTaxRate(id: number, force?: boolean): Promise<TaxRate>;

  // Tax Classes
  listTaxClasses(): Promise<TaxClass[]>;
  createTaxClass(input: TaxClassCreateInput): Promise<TaxClass>;
  deleteTaxClass(slug: string, force?: boolean): Promise<TaxClass>;

  // Shipping Zones
  listShippingZones(): Promise<ShippingZone[]>;
  getShippingZone(id: number): Promise<ShippingZone>;
  createShippingZone(input: ShippingZoneCreateInput): Promise<ShippingZone>;
  updateShippingZone(id: number, input: ShippingZoneUpdateInput): Promise<ShippingZone>;
  deleteShippingZone(id: number, force?: boolean): Promise<ShippingZone>;

  // Shipping Zone Locations
  getShippingZoneLocations(zoneId: number): Promise<ShippingZoneLocation[]>;
  updateShippingZoneLocations(
    zoneId: number,
    locations: ShippingZoneLocation[]
  ): Promise<ShippingZoneLocation[]>;

  // Shipping Zone Methods
  listShippingZoneMethods(zoneId: number): Promise<ShippingZoneMethod[]>;
  getShippingZoneMethod(zoneId: number, instanceId: number): Promise<ShippingZoneMethod>;
  createShippingZoneMethod(
    zoneId: number,
    input: ShippingZoneMethodCreateInput
  ): Promise<ShippingZoneMethod>;
  updateShippingZoneMethod(
    zoneId: number,
    instanceId: number,
    input: ShippingZoneMethodUpdateInput
  ): Promise<ShippingZoneMethod>;
  deleteShippingZoneMethod(
    zoneId: number,
    instanceId: number,
    force?: boolean
  ): Promise<ShippingZoneMethod>;

  // Shipping Methods
  listShippingMethods(): Promise<ShippingMethod[]>;
  getShippingMethod(id: string): Promise<ShippingMethod>;

  // Payment Gateways
  listPaymentGateways(): Promise<PaymentGateway[]>;
  getPaymentGateway(id: string): Promise<PaymentGateway>;
  updatePaymentGateway(id: string, input: PaymentGatewayUpdateInput): Promise<PaymentGateway>;

  // Settings
  listSettingGroups(): Promise<SettingGroup[]>;
  listSettingOptions(group: string): Promise<SettingOption[]>;
  getSettingOption(group: string, id: string): Promise<SettingOption>;
  updateSettingOption(group: string, id: string, input: SettingUpdateInput): Promise<SettingOption>;

  // Webhooks
  listWebhooks(params?: PaginationParams): Promise<PaginatedResponse<Webhook>>;
  getWebhook(id: number): Promise<Webhook>;
  createWebhook(input: WebhookCreateInput): Promise<Webhook>;
  updateWebhook(id: number, input: WebhookUpdateInput): Promise<Webhook>;
  deleteWebhook(id: number, force?: boolean): Promise<Webhook>;

  // System Status
  getSystemStatus(): Promise<SystemStatus>;
  listSystemStatusTools(): Promise<SystemStatusTool[]>;
  runSystemStatusTool(id: string): Promise<SystemStatusTool>;

  // Data
  listContinents(): Promise<Continent[]>;
  getContinent(code: string): Promise<Continent>;
  listCountries(): Promise<Country[]>;
  getCountry(code: string): Promise<Country>;
  listCurrencies(): Promise<Currency[]>;
  getCurrency(code: string): Promise<Currency>;
  getCurrentCurrency(): Promise<Currency>;
}

// =============================================================================
// Extended Parameter Types
// =============================================================================

export interface ProductListParams extends PaginationParams {
  [key: string]: unknown;
  search?: string;
  status?: 'draft' | 'pending' | 'private' | 'publish' | 'any';
  type?: 'simple' | 'grouped' | 'external' | 'variable';
  sku?: string;
  featured?: boolean;
  category?: number;
  tag?: number;
  onSale?: boolean;
  minPrice?: string;
  maxPrice?: string;
  stockStatus?: 'instock' | 'outofstock' | 'onbackorder';
  orderby?: 'date' | 'id' | 'include' | 'title' | 'slug' | 'price' | 'popularity' | 'rating';
  order?: 'asc' | 'desc';
}

export interface OrderListParams extends PaginationParams {
  [key: string]: unknown;
  status?:
    | 'any'
    | 'pending'
    | 'processing'
    | 'on-hold'
    | 'completed'
    | 'cancelled'
    | 'refunded'
    | 'failed'
    | 'trash';
  customer?: number;
  product?: number;
  after?: string;
  before?: string;
  orderby?: 'date' | 'id' | 'include' | 'title' | 'slug';
  order?: 'asc' | 'desc';
}

export interface CustomerListParams extends PaginationParams {
  [key: string]: unknown;
  search?: string;
  email?: string;
  role?: string;
  orderby?: 'id' | 'include' | 'name' | 'registered_date';
  order?: 'asc' | 'desc';
}

export interface CouponListParams extends PaginationParams {
  [key: string]: unknown;
  search?: string;
  code?: string;
  after?: string;
  before?: string;
  orderby?: 'date' | 'id' | 'include' | 'title' | 'slug';
  order?: 'asc' | 'desc';
}

export interface ReviewListParams extends PaginationParams {
  [key: string]: unknown;
  search?: string;
  product?: number;
  status?: 'all' | 'hold' | 'approved' | 'spam' | 'trash';
}

export interface ReportParams {
  [key: string]: unknown;
  period?: 'week' | 'month' | 'last_month' | 'year';
  dateMin?: string;
  dateMax?: string;
}

// =============================================================================
// WooCommerce Client Implementation
// =============================================================================

class WooCommerceClientImpl implements WooCommerceClient {
  private credentials: TenantCredentials;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
  }

  // ===========================================================================
  // HTTP Request Helper
  // ===========================================================================

  private getBaseUrl(): string {
    const siteUrl = this.credentials.siteUrl?.replace(/\/$/, '');
    return `${siteUrl}/wp-json/wc/v3`;
  }

  private getAuthHeaders(): Record<string, string> {
    if (!this.credentials.consumerKey || !this.credentials.consumerSecret) {
      throw new AuthenticationError('Missing WooCommerce API credentials');
    }

    const credentials = btoa(
      `${this.credentials.consumerKey}:${this.credentials.consumerSecret}`
    );
    return {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/json',
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<{ data: T; total?: number; totalPages?: number }> {
    const url = `${this.getBaseUrl()}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    // Handle rate limiting
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError(
        'Rate limit exceeded',
        retryAfter ? parseInt(retryAfter, 10) : 60
      );
    }

    // Handle authentication errors
    if (response.status === 401) {
      throw new AuthenticationError('Invalid WooCommerce API credentials');
    }

    // Handle other errors
    if (!response.ok) {
      const errorBody = await response.text();
      let message = `WooCommerce API error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.message || errorJson.error || message;
      } catch {
        // Use default message
      }
      throw new ApiError(message, response.status);
    }

    // Parse response
    const data = (await response.json()) as T;

    // Get pagination headers
    const total = response.headers.get('X-WP-Total');
    const totalPages = response.headers.get('X-WP-TotalPages');

    return {
      data: transformKeys<T>(data),
      total: total ? parseInt(total, 10) : undefined,
      totalPages: totalPages ? parseInt(totalPages, 10) : undefined,
    };
  }

  private buildQueryString(params: Record<string, unknown>): string {
    const queryParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        queryParams.set(toSnakeCase(key), String(value));
      }
    }
    return queryParams.toString();
  }

  private async requestWithPagination<T>(
    endpoint: string,
    params?: PaginationParams & Record<string, unknown>
  ): Promise<PaginatedResponse<T>> {
    const queryString = params ? this.buildQueryString(params) : '';
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;

    const { data, total, totalPages } = await this.request<T[]>(url);

    const currentPage = params?.page || 1;

    return {
      items: data,
      count: data.length,
      total,
      totalPages,
      hasMore: totalPages ? currentPage < totalPages : data.length > 0,
    };
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      await this.request('/');
      return { connected: true, message: 'Successfully connected to WooCommerce' };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // ===========================================================================
  // Products
  // ===========================================================================

  async listProducts(params?: ProductListParams): Promise<PaginatedResponse<Product>> {
    return this.requestWithPagination<Product>('/products', params);
  }

  async getProduct(id: number): Promise<Product> {
    const { data } = await this.request<Product>(`/products/${id}`);
    return data;
  }

  async createProduct(input: ProductCreateInput): Promise<Product> {
    const { data } = await this.request<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async updateProduct(id: number, input: ProductUpdateInput): Promise<Product> {
    const { data } = await this.request<Product>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async deleteProduct(id: number, force = false): Promise<Product> {
    const { data } = await this.request<Product>(`/products/${id}?force=${force}`, {
      method: 'DELETE',
    });
    return data;
  }

  // ===========================================================================
  // Product Variations
  // ===========================================================================

  async listVariations(
    productId: number,
    params?: PaginationParams
  ): Promise<PaginatedResponse<ProductVariation>> {
    return this.requestWithPagination<ProductVariation>(
      `/products/${productId}/variations`,
      params
    );
  }

  async getVariation(productId: number, variationId: number): Promise<ProductVariation> {
    const { data } = await this.request<ProductVariation>(
      `/products/${productId}/variations/${variationId}`
    );
    return data;
  }

  async createVariation(
    productId: number,
    input: VariationCreateInput
  ): Promise<ProductVariation> {
    const { data } = await this.request<ProductVariation>(
      `/products/${productId}/variations`,
      {
        method: 'POST',
        body: JSON.stringify(transformKeysToSnake(input)),
      }
    );
    return data;
  }

  async updateVariation(
    productId: number,
    variationId: number,
    input: VariationUpdateInput
  ): Promise<ProductVariation> {
    const { data } = await this.request<ProductVariation>(
      `/products/${productId}/variations/${variationId}`,
      {
        method: 'PUT',
        body: JSON.stringify(transformKeysToSnake(input)),
      }
    );
    return data;
  }

  async deleteVariation(
    productId: number,
    variationId: number,
    force = false
  ): Promise<ProductVariation> {
    const { data } = await this.request<ProductVariation>(
      `/products/${productId}/variations/${variationId}?force=${force}`,
      { method: 'DELETE' }
    );
    return data;
  }

  // ===========================================================================
  // Product Categories
  // ===========================================================================

  async listCategories(params?: PaginationParams): Promise<PaginatedResponse<ProductCategory>> {
    return this.requestWithPagination<ProductCategory>('/products/categories', params);
  }

  async getCategory(id: number): Promise<ProductCategory> {
    const { data } = await this.request<ProductCategory>(`/products/categories/${id}`);
    return data;
  }

  async createCategory(input: CategoryCreateInput): Promise<ProductCategory> {
    const { data } = await this.request<ProductCategory>('/products/categories', {
      method: 'POST',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async updateCategory(id: number, input: CategoryUpdateInput): Promise<ProductCategory> {
    const { data } = await this.request<ProductCategory>(`/products/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async deleteCategory(id: number, force = false): Promise<ProductCategory> {
    const { data } = await this.request<ProductCategory>(
      `/products/categories/${id}?force=${force}`,
      { method: 'DELETE' }
    );
    return data;
  }

  // ===========================================================================
  // Product Tags
  // ===========================================================================

  async listTags(params?: PaginationParams): Promise<PaginatedResponse<ProductTag>> {
    return this.requestWithPagination<ProductTag>('/products/tags', params);
  }

  async getTag(id: number): Promise<ProductTag> {
    const { data } = await this.request<ProductTag>(`/products/tags/${id}`);
    return data;
  }

  async createTag(input: TagCreateInput): Promise<ProductTag> {
    const { data } = await this.request<ProductTag>('/products/tags', {
      method: 'POST',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async updateTag(id: number, input: TagUpdateInput): Promise<ProductTag> {
    const { data } = await this.request<ProductTag>(`/products/tags/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async deleteTag(id: number, force = false): Promise<ProductTag> {
    const { data } = await this.request<ProductTag>(`/products/tags/${id}?force=${force}`, {
      method: 'DELETE',
    });
    return data;
  }

  // ===========================================================================
  // Product Attributes
  // ===========================================================================

  async listAttributes(): Promise<Attribute[]> {
    const { data } = await this.request<Attribute[]>('/products/attributes');
    return data;
  }

  async getAttribute(id: number): Promise<Attribute> {
    const { data } = await this.request<Attribute>(`/products/attributes/${id}`);
    return data;
  }

  async createAttribute(input: AttributeCreateInput): Promise<Attribute> {
    const { data } = await this.request<Attribute>('/products/attributes', {
      method: 'POST',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async updateAttribute(id: number, input: AttributeUpdateInput): Promise<Attribute> {
    const { data } = await this.request<Attribute>(`/products/attributes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async deleteAttribute(id: number, force = false): Promise<Attribute> {
    const { data } = await this.request<Attribute>(
      `/products/attributes/${id}?force=${force}`,
      { method: 'DELETE' }
    );
    return data;
  }

  // ===========================================================================
  // Attribute Terms
  // ===========================================================================

  async listAttributeTerms(
    attributeId: number,
    params?: PaginationParams
  ): Promise<PaginatedResponse<AttributeTerm>> {
    return this.requestWithPagination<AttributeTerm>(
      `/products/attributes/${attributeId}/terms`,
      params
    );
  }

  async getAttributeTerm(attributeId: number, termId: number): Promise<AttributeTerm> {
    const { data } = await this.request<AttributeTerm>(
      `/products/attributes/${attributeId}/terms/${termId}`
    );
    return data;
  }

  async createAttributeTerm(
    attributeId: number,
    input: AttributeTermCreateInput
  ): Promise<AttributeTerm> {
    const { data } = await this.request<AttributeTerm>(
      `/products/attributes/${attributeId}/terms`,
      {
        method: 'POST',
        body: JSON.stringify(transformKeysToSnake(input)),
      }
    );
    return data;
  }

  async updateAttributeTerm(
    attributeId: number,
    termId: number,
    input: AttributeTermUpdateInput
  ): Promise<AttributeTerm> {
    const { data } = await this.request<AttributeTerm>(
      `/products/attributes/${attributeId}/terms/${termId}`,
      {
        method: 'PUT',
        body: JSON.stringify(transformKeysToSnake(input)),
      }
    );
    return data;
  }

  async deleteAttributeTerm(
    attributeId: number,
    termId: number,
    force = false
  ): Promise<AttributeTerm> {
    const { data } = await this.request<AttributeTerm>(
      `/products/attributes/${attributeId}/terms/${termId}?force=${force}`,
      { method: 'DELETE' }
    );
    return data;
  }

  // ===========================================================================
  // Product Reviews
  // ===========================================================================

  async listReviews(params?: ReviewListParams): Promise<PaginatedResponse<ProductReview>> {
    return this.requestWithPagination<ProductReview>('/products/reviews', params);
  }

  async getReview(id: number): Promise<ProductReview> {
    const { data } = await this.request<ProductReview>(`/products/reviews/${id}`);
    return data;
  }

  async createReview(input: ReviewCreateInput): Promise<ProductReview> {
    const { data } = await this.request<ProductReview>('/products/reviews', {
      method: 'POST',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async updateReview(id: number, input: ReviewUpdateInput): Promise<ProductReview> {
    const { data } = await this.request<ProductReview>(`/products/reviews/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async deleteReview(id: number, force = false): Promise<ProductReview> {
    const { data } = await this.request<ProductReview>(
      `/products/reviews/${id}?force=${force}`,
      { method: 'DELETE' }
    );
    return data;
  }

  // ===========================================================================
  // Shipping Classes
  // ===========================================================================

  async listShippingClasses(
    params?: PaginationParams
  ): Promise<PaginatedResponse<ShippingClass>> {
    return this.requestWithPagination<ShippingClass>('/products/shipping_classes', params);
  }

  async getShippingClass(id: number): Promise<ShippingClass> {
    const { data } = await this.request<ShippingClass>(`/products/shipping_classes/${id}`);
    return data;
  }

  async createShippingClass(input: ShippingClassCreateInput): Promise<ShippingClass> {
    const { data } = await this.request<ShippingClass>('/products/shipping_classes', {
      method: 'POST',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async updateShippingClass(
    id: number,
    input: ShippingClassUpdateInput
  ): Promise<ShippingClass> {
    const { data } = await this.request<ShippingClass>(`/products/shipping_classes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async deleteShippingClass(id: number, force = false): Promise<ShippingClass> {
    const { data } = await this.request<ShippingClass>(
      `/products/shipping_classes/${id}?force=${force}`,
      { method: 'DELETE' }
    );
    return data;
  }

  // ===========================================================================
  // Orders
  // ===========================================================================

  async listOrders(params?: OrderListParams): Promise<PaginatedResponse<Order>> {
    return this.requestWithPagination<Order>('/orders', params);
  }

  async getOrder(id: number): Promise<Order> {
    const { data } = await this.request<Order>(`/orders/${id}`);
    return data;
  }

  async createOrder(input: OrderCreateInput): Promise<Order> {
    const { data } = await this.request<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async updateOrder(id: number, input: OrderUpdateInput): Promise<Order> {
    const { data } = await this.request<Order>(`/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async deleteOrder(id: number, force = false): Promise<Order> {
    const { data } = await this.request<Order>(`/orders/${id}?force=${force}`, {
      method: 'DELETE',
    });
    return data;
  }

  // ===========================================================================
  // Order Notes
  // ===========================================================================

  async listOrderNotes(orderId: number): Promise<OrderNote[]> {
    const { data } = await this.request<OrderNote[]>(`/orders/${orderId}/notes`);
    return data;
  }

  async getOrderNote(orderId: number, noteId: number): Promise<OrderNote> {
    const { data } = await this.request<OrderNote>(`/orders/${orderId}/notes/${noteId}`);
    return data;
  }

  async createOrderNote(orderId: number, input: OrderNoteCreateInput): Promise<OrderNote> {
    const { data } = await this.request<OrderNote>(`/orders/${orderId}/notes`, {
      method: 'POST',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async deleteOrderNote(orderId: number, noteId: number, force = false): Promise<OrderNote> {
    const { data } = await this.request<OrderNote>(
      `/orders/${orderId}/notes/${noteId}?force=${force}`,
      { method: 'DELETE' }
    );
    return data;
  }

  // ===========================================================================
  // Refunds
  // ===========================================================================

  async listRefunds(
    orderId: number,
    params?: PaginationParams
  ): Promise<PaginatedResponse<Refund>> {
    return this.requestWithPagination<Refund>(`/orders/${orderId}/refunds`, params);
  }

  async getRefund(orderId: number, refundId: number): Promise<Refund> {
    const { data } = await this.request<Refund>(`/orders/${orderId}/refunds/${refundId}`);
    return data;
  }

  async createRefund(orderId: number, input: RefundCreateInput): Promise<Refund> {
    const { data } = await this.request<Refund>(`/orders/${orderId}/refunds`, {
      method: 'POST',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async deleteRefund(orderId: number, refundId: number, force = false): Promise<Refund> {
    const { data } = await this.request<Refund>(
      `/orders/${orderId}/refunds/${refundId}?force=${force}`,
      { method: 'DELETE' }
    );
    return data;
  }

  // ===========================================================================
  // Customers
  // ===========================================================================

  async listCustomers(params?: CustomerListParams): Promise<PaginatedResponse<Customer>> {
    return this.requestWithPagination<Customer>('/customers', params);
  }

  async getCustomer(id: number): Promise<Customer> {
    const { data } = await this.request<Customer>(`/customers/${id}`);
    return data;
  }

  async createCustomer(input: CustomerCreateInput): Promise<Customer> {
    const { data } = await this.request<Customer>('/customers', {
      method: 'POST',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async updateCustomer(id: number, input: CustomerUpdateInput): Promise<Customer> {
    const { data } = await this.request<Customer>(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async deleteCustomer(id: number, force = false): Promise<Customer> {
    const { data } = await this.request<Customer>(`/customers/${id}?force=${force}`, {
      method: 'DELETE',
    });
    return data;
  }

  async getCustomerDownloads(id: number): Promise<CustomerDownload[]> {
    const { data } = await this.request<CustomerDownload[]>(`/customers/${id}/downloads`);
    return data;
  }

  // ===========================================================================
  // Coupons
  // ===========================================================================

  async listCoupons(params?: CouponListParams): Promise<PaginatedResponse<Coupon>> {
    return this.requestWithPagination<Coupon>('/coupons', params);
  }

  async getCoupon(id: number): Promise<Coupon> {
    const { data } = await this.request<Coupon>(`/coupons/${id}`);
    return data;
  }

  async createCoupon(input: CouponCreateInput): Promise<Coupon> {
    const { data } = await this.request<Coupon>('/coupons', {
      method: 'POST',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async updateCoupon(id: number, input: CouponUpdateInput): Promise<Coupon> {
    const { data } = await this.request<Coupon>(`/coupons/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async deleteCoupon(id: number, force = false): Promise<Coupon> {
    const { data } = await this.request<Coupon>(`/coupons/${id}?force=${force}`, {
      method: 'DELETE',
    });
    return data;
  }

  // ===========================================================================
  // Reports
  // ===========================================================================

  async listReports(): Promise<Report[]> {
    const { data } = await this.request<Report[]>('/reports');
    return data;
  }

  async getSalesReport(params?: ReportParams): Promise<SalesReport[]> {
    const queryString = params ? `?${this.buildQueryString(params)}` : '';
    const { data } = await this.request<SalesReport[]>(`/reports/sales${queryString}`);
    return data;
  }

  async getTopSellersReport(params?: ReportParams): Promise<TopSellersReport[]> {
    const queryString = params ? `?${this.buildQueryString(params)}` : '';
    const { data } = await this.request<TopSellersReport[]>(
      `/reports/top_sellers${queryString}`
    );
    return data;
  }

  // ===========================================================================
  // Tax Rates
  // ===========================================================================

  async listTaxRates(params?: PaginationParams): Promise<PaginatedResponse<TaxRate>> {
    return this.requestWithPagination<TaxRate>('/taxes', params);
  }

  async getTaxRate(id: number): Promise<TaxRate> {
    const { data } = await this.request<TaxRate>(`/taxes/${id}`);
    return data;
  }

  async createTaxRate(input: TaxRateCreateInput): Promise<TaxRate> {
    const { data } = await this.request<TaxRate>('/taxes', {
      method: 'POST',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async updateTaxRate(id: number, input: TaxRateUpdateInput): Promise<TaxRate> {
    const { data } = await this.request<TaxRate>(`/taxes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async deleteTaxRate(id: number, force = false): Promise<TaxRate> {
    const { data } = await this.request<TaxRate>(`/taxes/${id}?force=${force}`, {
      method: 'DELETE',
    });
    return data;
  }

  // ===========================================================================
  // Tax Classes
  // ===========================================================================

  async listTaxClasses(): Promise<TaxClass[]> {
    const { data } = await this.request<TaxClass[]>('/taxes/classes');
    return data;
  }

  async createTaxClass(input: TaxClassCreateInput): Promise<TaxClass> {
    const { data } = await this.request<TaxClass>('/taxes/classes', {
      method: 'POST',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async deleteTaxClass(slug: string, force = false): Promise<TaxClass> {
    const { data } = await this.request<TaxClass>(`/taxes/classes/${slug}?force=${force}`, {
      method: 'DELETE',
    });
    return data;
  }

  // ===========================================================================
  // Shipping Zones
  // ===========================================================================

  async listShippingZones(): Promise<ShippingZone[]> {
    const { data } = await this.request<ShippingZone[]>('/shipping/zones');
    return data;
  }

  async getShippingZone(id: number): Promise<ShippingZone> {
    const { data } = await this.request<ShippingZone>(`/shipping/zones/${id}`);
    return data;
  }

  async createShippingZone(input: ShippingZoneCreateInput): Promise<ShippingZone> {
    const { data } = await this.request<ShippingZone>('/shipping/zones', {
      method: 'POST',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async updateShippingZone(id: number, input: ShippingZoneUpdateInput): Promise<ShippingZone> {
    const { data } = await this.request<ShippingZone>(`/shipping/zones/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async deleteShippingZone(id: number, force = false): Promise<ShippingZone> {
    const { data } = await this.request<ShippingZone>(
      `/shipping/zones/${id}?force=${force}`,
      { method: 'DELETE' }
    );
    return data;
  }

  // ===========================================================================
  // Shipping Zone Locations
  // ===========================================================================

  async getShippingZoneLocations(zoneId: number): Promise<ShippingZoneLocation[]> {
    const { data } = await this.request<ShippingZoneLocation[]>(
      `/shipping/zones/${zoneId}/locations`
    );
    return data;
  }

  async updateShippingZoneLocations(
    zoneId: number,
    locations: ShippingZoneLocation[]
  ): Promise<ShippingZoneLocation[]> {
    const { data } = await this.request<ShippingZoneLocation[]>(
      `/shipping/zones/${zoneId}/locations`,
      {
        method: 'PUT',
        body: JSON.stringify(transformKeysToSnake(locations)),
      }
    );
    return data;
  }

  // ===========================================================================
  // Shipping Zone Methods
  // ===========================================================================

  async listShippingZoneMethods(zoneId: number): Promise<ShippingZoneMethod[]> {
    const { data } = await this.request<ShippingZoneMethod[]>(
      `/shipping/zones/${zoneId}/methods`
    );
    return data;
  }

  async getShippingZoneMethod(zoneId: number, instanceId: number): Promise<ShippingZoneMethod> {
    const { data } = await this.request<ShippingZoneMethod>(
      `/shipping/zones/${zoneId}/methods/${instanceId}`
    );
    return data;
  }

  async createShippingZoneMethod(
    zoneId: number,
    input: ShippingZoneMethodCreateInput
  ): Promise<ShippingZoneMethod> {
    const { data } = await this.request<ShippingZoneMethod>(
      `/shipping/zones/${zoneId}/methods`,
      {
        method: 'POST',
        body: JSON.stringify(transformKeysToSnake(input)),
      }
    );
    return data;
  }

  async updateShippingZoneMethod(
    zoneId: number,
    instanceId: number,
    input: ShippingZoneMethodUpdateInput
  ): Promise<ShippingZoneMethod> {
    const { data } = await this.request<ShippingZoneMethod>(
      `/shipping/zones/${zoneId}/methods/${instanceId}`,
      {
        method: 'PUT',
        body: JSON.stringify(transformKeysToSnake(input)),
      }
    );
    return data;
  }

  async deleteShippingZoneMethod(
    zoneId: number,
    instanceId: number,
    force = false
  ): Promise<ShippingZoneMethod> {
    const { data } = await this.request<ShippingZoneMethod>(
      `/shipping/zones/${zoneId}/methods/${instanceId}?force=${force}`,
      { method: 'DELETE' }
    );
    return data;
  }

  // ===========================================================================
  // Shipping Methods
  // ===========================================================================

  async listShippingMethods(): Promise<ShippingMethod[]> {
    const { data } = await this.request<ShippingMethod[]>('/shipping_methods');
    return data;
  }

  async getShippingMethod(id: string): Promise<ShippingMethod> {
    const { data } = await this.request<ShippingMethod>(`/shipping_methods/${id}`);
    return data;
  }

  // ===========================================================================
  // Payment Gateways
  // ===========================================================================

  async listPaymentGateways(): Promise<PaymentGateway[]> {
    const { data } = await this.request<PaymentGateway[]>('/payment_gateways');
    return data;
  }

  async getPaymentGateway(id: string): Promise<PaymentGateway> {
    const { data } = await this.request<PaymentGateway>(`/payment_gateways/${id}`);
    return data;
  }

  async updatePaymentGateway(
    id: string,
    input: PaymentGatewayUpdateInput
  ): Promise<PaymentGateway> {
    const { data } = await this.request<PaymentGateway>(`/payment_gateways/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  // ===========================================================================
  // Settings
  // ===========================================================================

  async listSettingGroups(): Promise<SettingGroup[]> {
    const { data } = await this.request<SettingGroup[]>('/settings');
    return data;
  }

  async listSettingOptions(group: string): Promise<SettingOption[]> {
    const { data } = await this.request<SettingOption[]>(`/settings/${group}`);
    return data;
  }

  async getSettingOption(group: string, id: string): Promise<SettingOption> {
    const { data } = await this.request<SettingOption>(`/settings/${group}/${id}`);
    return data;
  }

  async updateSettingOption(
    group: string,
    id: string,
    input: SettingUpdateInput
  ): Promise<SettingOption> {
    const { data } = await this.request<SettingOption>(`/settings/${group}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  // ===========================================================================
  // Webhooks
  // ===========================================================================

  async listWebhooks(params?: PaginationParams): Promise<PaginatedResponse<Webhook>> {
    return this.requestWithPagination<Webhook>('/webhooks', params);
  }

  async getWebhook(id: number): Promise<Webhook> {
    const { data } = await this.request<Webhook>(`/webhooks/${id}`);
    return data;
  }

  async createWebhook(input: WebhookCreateInput): Promise<Webhook> {
    const { data } = await this.request<Webhook>('/webhooks', {
      method: 'POST',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async updateWebhook(id: number, input: WebhookUpdateInput): Promise<Webhook> {
    const { data } = await this.request<Webhook>(`/webhooks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transformKeysToSnake(input)),
    });
    return data;
  }

  async deleteWebhook(id: number, force = false): Promise<Webhook> {
    const { data } = await this.request<Webhook>(`/webhooks/${id}?force=${force}`, {
      method: 'DELETE',
    });
    return data;
  }

  // ===========================================================================
  // System Status
  // ===========================================================================

  async getSystemStatus(): Promise<SystemStatus> {
    const { data } = await this.request<SystemStatus>('/system_status');
    return data;
  }

  async listSystemStatusTools(): Promise<SystemStatusTool[]> {
    const { data } = await this.request<SystemStatusTool[]>('/system_status/tools');
    return data;
  }

  async runSystemStatusTool(id: string): Promise<SystemStatusTool> {
    const { data } = await this.request<SystemStatusTool>(`/system_status/tools/${id}`, {
      method: 'PUT',
    });
    return data;
  }

  // ===========================================================================
  // Data
  // ===========================================================================

  async listContinents(): Promise<Continent[]> {
    const { data } = await this.request<Continent[]>('/data/continents');
    return data;
  }

  async getContinent(code: string): Promise<Continent> {
    const { data } = await this.request<Continent>(`/data/continents/${code}`);
    return data;
  }

  async listCountries(): Promise<Country[]> {
    const { data } = await this.request<Country[]>('/data/countries');
    return data;
  }

  async getCountry(code: string): Promise<Country> {
    const { data } = await this.request<Country>(`/data/countries/${code}`);
    return data;
  }

  async listCurrencies(): Promise<Currency[]> {
    const { data } = await this.request<Currency[]>('/data/currencies');
    return data;
  }

  async getCurrency(code: string): Promise<Currency> {
    const { data } = await this.request<Currency>(`/data/currencies/${code}`);
    return data;
  }

  async getCurrentCurrency(): Promise<Currency> {
    const { data } = await this.request<Currency>('/data/currencies/current');
    return data;
  }
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create a WooCommerce client instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides its own credentials via headers,
 * allowing a single server deployment to serve multiple WooCommerce stores.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
export function createWooCommerceClient(credentials: TenantCredentials): WooCommerceClient {
  return new WooCommerceClientImpl(credentials);
}
