/**
 * WooCommerce Entity Types
 *
 * Type definitions for WooCommerce REST API entities.
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PaginationParams {
  [key: string]: unknown;
  /** Page number (1-indexed) */
  page?: number;
  /** Items per page */
  perPage?: number;
}

export interface PaginatedResponse<T> {
  /** Array of items */
  items: T[];
  /** Number of items in this response */
  count: number;
  /** Total count (from X-WP-Total header) */
  total?: number;
  /** Total pages (from X-WP-TotalPages header) */
  totalPages?: number;
  /** Whether more items are available */
  hasMore: boolean;
}

// =============================================================================
// Response Format
// =============================================================================

export type ResponseFormat = 'json' | 'markdown';

// =============================================================================
// Common Types
// =============================================================================

export interface WooAddress {
  firstName?: string;
  lastName?: string;
  company?: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  postcode?: string;
  country?: string;
  email?: string;
  phone?: string;
}

export interface WooImage {
  id: number;
  src: string;
  name?: string;
  alt?: string;
}

export interface WooMeta {
  id: number;
  key: string;
  value: string;
}

// =============================================================================
// Products
// =============================================================================

export type ProductStatus = 'draft' | 'pending' | 'private' | 'publish';
export type ProductType = 'simple' | 'grouped' | 'external' | 'variable';
export type StockStatus = 'instock' | 'outofstock' | 'onbackorder';

export interface Product {
  id: number;
  name: string;
  slug: string;
  permalink?: string;
  type: ProductType;
  status: ProductStatus;
  featured: boolean;
  catalogVisibility: string;
  description: string;
  shortDescription: string;
  sku: string;
  price: string;
  regularPrice: string;
  salePrice: string;
  onSale: boolean;
  purchasable: boolean;
  totalSales: number;
  virtual: boolean;
  downloadable: boolean;
  taxStatus: string;
  taxClass: string;
  manageStock: boolean;
  stockQuantity: number | null;
  stockStatus: StockStatus;
  backorders: string;
  backordersAllowed: boolean;
  backordered: boolean;
  soldIndividually: boolean;
  weight: string;
  dimensions: {
    length: string;
    width: string;
    height: string;
  };
  shippingRequired: boolean;
  shippingTaxable: boolean;
  shippingClass: string;
  shippingClassId: number;
  reviewsAllowed: boolean;
  averageRating: string;
  ratingCount: number;
  parentId: number;
  purchaseNote: string;
  categories: Array<{ id: number; name: string; slug: string }>;
  tags: Array<{ id: number; name: string; slug: string }>;
  images: WooImage[];
  attributes: ProductAttribute[];
  defaultAttributes: Array<{ id: number; name: string; option: string }>;
  variations: number[];
  groupedProducts: number[];
  menuOrder: number;
  relatedIds: number[];
  metaData: WooMeta[];
  dateCreated: string;
  dateModified: string;
}

export interface ProductAttribute {
  id: number;
  name: string;
  position: number;
  visible: boolean;
  variation: boolean;
  options: string[];
}

export interface ProductCreateInput {
  name: string;
  type?: ProductType;
  status?: ProductStatus;
  featured?: boolean;
  catalogVisibility?: string;
  description?: string;
  shortDescription?: string;
  sku?: string;
  regularPrice?: string;
  salePrice?: string;
  virtual?: boolean;
  downloadable?: boolean;
  taxStatus?: string;
  taxClass?: string;
  manageStock?: boolean;
  stockQuantity?: number;
  stockStatus?: StockStatus;
  backorders?: string;
  soldIndividually?: boolean;
  weight?: string;
  dimensions?: { length?: string; width?: string; height?: string };
  shippingClass?: string;
  reviewsAllowed?: boolean;
  purchaseNote?: string;
  categories?: Array<{ id: number }>;
  tags?: Array<{ id: number }>;
  images?: Array<{ src: string; name?: string; alt?: string }>;
  attributes?: Array<{
    name: string;
    position?: number;
    visible?: boolean;
    variation?: boolean;
    options: string[];
  }>;
  defaultAttributes?: Array<{ name: string; option: string }>;
  menuOrder?: number;
  metaData?: Array<{ key: string; value: string }>;
}

export interface ProductUpdateInput extends Partial<ProductCreateInput> {}

// =============================================================================
// Product Variations
// =============================================================================

export interface ProductVariation {
  id: number;
  dateCreated: string;
  dateModified: string;
  description: string;
  permalink: string;
  sku: string;
  price: string;
  regularPrice: string;
  salePrice: string;
  onSale: boolean;
  status: ProductStatus;
  purchasable: boolean;
  virtual: boolean;
  downloadable: boolean;
  taxStatus: string;
  taxClass: string;
  manageStock: boolean;
  stockQuantity: number | null;
  stockStatus: StockStatus;
  backorders: string;
  backordersAllowed: boolean;
  backordered: boolean;
  weight: string;
  dimensions: { length: string; width: string; height: string };
  shippingClass: string;
  shippingClassId: number;
  image: WooImage | null;
  attributes: Array<{ id: number; name: string; option: string }>;
  menuOrder: number;
  metaData: WooMeta[];
}

export interface VariationCreateInput {
  description?: string;
  sku?: string;
  regularPrice?: string;
  salePrice?: string;
  status?: ProductStatus;
  virtual?: boolean;
  downloadable?: boolean;
  taxStatus?: string;
  taxClass?: string;
  manageStock?: boolean;
  stockQuantity?: number;
  stockStatus?: StockStatus;
  backorders?: string;
  weight?: string;
  dimensions?: { length?: string; width?: string; height?: string };
  shippingClass?: string;
  image?: { src: string; name?: string; alt?: string };
  attributes: Array<{ name: string; option: string }>;
  menuOrder?: number;
  metaData?: Array<{ key: string; value: string }>;
}

export interface VariationUpdateInput extends Partial<VariationCreateInput> {}

// =============================================================================
// Product Categories
// =============================================================================

export interface ProductCategory {
  id: number;
  name: string;
  slug: string;
  parent: number;
  description: string;
  display: string;
  image: WooImage | null;
  menuOrder: number;
  count: number;
}

export interface CategoryCreateInput {
  name: string;
  slug?: string;
  parent?: number;
  description?: string;
  display?: string;
  image?: { src: string; name?: string; alt?: string };
  menuOrder?: number;
}

export interface CategoryUpdateInput extends Partial<CategoryCreateInput> {}

// =============================================================================
// Product Tags
// =============================================================================

export interface ProductTag {
  id: number;
  name: string;
  slug: string;
  description: string;
  count: number;
}

export interface TagCreateInput {
  name: string;
  slug?: string;
  description?: string;
}

export interface TagUpdateInput extends Partial<TagCreateInput> {}

// =============================================================================
// Product Attributes
// =============================================================================

export interface Attribute {
  id: number;
  name: string;
  slug: string;
  type: string;
  orderBy: string;
  hasArchives: boolean;
}

export interface AttributeCreateInput {
  name: string;
  slug?: string;
  type?: string;
  orderBy?: string;
  hasArchives?: boolean;
}

export interface AttributeUpdateInput extends Partial<AttributeCreateInput> {}

// =============================================================================
// Attribute Terms
// =============================================================================

export interface AttributeTerm {
  id: number;
  name: string;
  slug: string;
  description: string;
  menuOrder: number;
  count: number;
}

export interface AttributeTermCreateInput {
  name: string;
  slug?: string;
  description?: string;
  menuOrder?: number;
}

export interface AttributeTermUpdateInput extends Partial<AttributeTermCreateInput> {}

// =============================================================================
// Product Reviews
// =============================================================================

export interface ProductReview {
  id: number;
  dateCreated: string;
  productId: number;
  status: string;
  reviewer: string;
  reviewerEmail: string;
  review: string;
  rating: number;
  verified: boolean;
}

export interface ReviewCreateInput {
  productId: number;
  status?: string;
  reviewer: string;
  reviewerEmail: string;
  review: string;
  rating: number;
}

export interface ReviewUpdateInput extends Partial<ReviewCreateInput> {}

// =============================================================================
// Product Shipping Classes
// =============================================================================

export interface ShippingClass {
  id: number;
  name: string;
  slug: string;
  description: string;
  count: number;
}

export interface ShippingClassCreateInput {
  name: string;
  slug?: string;
  description?: string;
}

export interface ShippingClassUpdateInput extends Partial<ShippingClassCreateInput> {}

// =============================================================================
// Orders
// =============================================================================

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'on-hold'
  | 'completed'
  | 'cancelled'
  | 'refunded'
  | 'failed'
  | 'trash';

export interface Order {
  id: number;
  parentId: number;
  number: string;
  orderKey: string;
  createdVia: string;
  version: string;
  status: OrderStatus;
  currency: string;
  dateCreated: string;
  dateModified: string;
  discountTotal: string;
  discountTax: string;
  shippingTotal: string;
  shippingTax: string;
  cartTax: string;
  total: string;
  totalTax: string;
  pricesIncludeTax: boolean;
  customerId: number;
  customerIpAddress: string;
  customerUserAgent: string;
  customerNote: string;
  billing: WooAddress;
  shipping: WooAddress;
  paymentMethod: string;
  paymentMethodTitle: string;
  transactionId: string;
  datePaid: string | null;
  dateCompleted: string | null;
  cartHash: string;
  metaData: WooMeta[];
  lineItems: OrderLineItem[];
  taxLines: OrderTaxLine[];
  shippingLines: OrderShippingLine[];
  feeLines: OrderFeeLine[];
  couponLines: OrderCouponLine[];
  refunds: Array<{ id: number; reason: string; total: string }>;
}

export interface OrderLineItem {
  id: number;
  name: string;
  productId: number;
  variationId: number;
  quantity: number;
  taxClass: string;
  subtotal: string;
  subtotalTax: string;
  total: string;
  totalTax: string;
  taxes: Array<{ id: number; total: string; subtotal: string }>;
  metaData: WooMeta[];
  sku: string;
  price: number;
}

export interface OrderTaxLine {
  id: number;
  rateCode: string;
  rateId: number;
  label: string;
  compound: boolean;
  taxTotal: string;
  shippingTaxTotal: string;
  metaData: WooMeta[];
}

export interface OrderShippingLine {
  id: number;
  methodTitle: string;
  methodId: string;
  total: string;
  totalTax: string;
  taxes: Array<{ id: number; total: string }>;
  metaData: WooMeta[];
}

export interface OrderFeeLine {
  id: number;
  name: string;
  taxClass: string;
  taxStatus: string;
  total: string;
  totalTax: string;
  taxes: Array<{ id: number; total: string; subtotal: string }>;
  metaData: WooMeta[];
}

export interface OrderCouponLine {
  id: number;
  code: string;
  discount: string;
  discountTax: string;
  metaData: WooMeta[];
}

export interface OrderCreateInput {
  parentId?: number;
  status?: OrderStatus;
  currency?: string;
  customerId?: number;
  customerNote?: string;
  billing?: Partial<WooAddress>;
  shipping?: Partial<WooAddress>;
  paymentMethod?: string;
  paymentMethodTitle?: string;
  transactionId?: string;
  metaData?: Array<{ key: string; value: string }>;
  lineItems?: Array<{
    productId: number;
    variationId?: number;
    quantity: number;
    metaData?: Array<{ key: string; value: string }>;
  }>;
  shippingLines?: Array<{
    methodTitle: string;
    methodId: string;
    total: string;
  }>;
  feeLines?: Array<{
    name: string;
    taxClass?: string;
    taxStatus?: string;
    total: string;
  }>;
  couponLines?: Array<{ code: string }>;
  setPaid?: boolean;
}

export interface OrderUpdateInput extends Partial<OrderCreateInput> {}

// =============================================================================
// Order Notes
// =============================================================================

export interface OrderNote {
  id: number;
  author: string;
  dateCreated: string;
  note: string;
  customerNote: boolean;
}

export interface OrderNoteCreateInput {
  note: string;
  customerNote?: boolean;
}

// =============================================================================
// Refunds
// =============================================================================

export interface Refund {
  id: number;
  dateCreated: string;
  amount: string;
  reason: string;
  refundedBy: number;
  refundedPayment: boolean;
  metaData: WooMeta[];
  lineItems: OrderLineItem[];
}

export interface RefundCreateInput {
  amount?: string;
  reason?: string;
  refundedBy?: number;
  metaData?: Array<{ key: string; value: string }>;
  lineItems?: Array<{
    id: number;
    quantity?: number;
    refundTotal?: string;
    refundTax?: Array<{ id: number; amount: string }>;
  }>;
  apiRefund?: boolean;
}

// =============================================================================
// Customers
// =============================================================================

export interface Customer {
  id: number;
  dateCreated: string;
  dateModified: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  username: string;
  billing: WooAddress;
  shipping: WooAddress;
  isPayingCustomer: boolean;
  avatarUrl: string;
  metaData: WooMeta[];
  ordersCount: number;
  totalSpent: string;
}

export interface CustomerCreateInput {
  email: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  password?: string;
  billing?: Partial<WooAddress>;
  shipping?: Partial<WooAddress>;
  metaData?: Array<{ key: string; value: string }>;
}

export interface CustomerUpdateInput extends Partial<CustomerCreateInput> {}

// =============================================================================
// Customer Downloads
// =============================================================================

export interface CustomerDownload {
  downloadId: string;
  downloadUrl: string;
  productId: number;
  productName: string;
  downloadName: string;
  orderId: number;
  orderKey: string;
  downloadsRemaining: string;
  accessExpires: string | null;
  file: {
    name: string;
    file: string;
  };
}

// =============================================================================
// Coupons
// =============================================================================

export type DiscountType = 'percent' | 'fixed_cart' | 'fixed_product';

export interface Coupon {
  id: number;
  code: string;
  amount: string;
  dateCreated: string;
  dateModified: string;
  discountType: DiscountType;
  description: string;
  dateExpires: string | null;
  usageCount: number;
  individualUse: boolean;
  productIds: number[];
  excludedProductIds: number[];
  usageLimit: number | null;
  usageLimitPerUser: number | null;
  limitUsageToXItems: number | null;
  freeShipping: boolean;
  productCategories: number[];
  excludedProductCategories: number[];
  excludeSaleItems: boolean;
  minimumAmount: string;
  maximumAmount: string;
  emailRestrictions: string[];
  usedBy: string[];
  metaData: WooMeta[];
}

export interface CouponCreateInput {
  code: string;
  discountType?: DiscountType;
  amount?: string;
  description?: string;
  dateExpires?: string;
  individualUse?: boolean;
  productIds?: number[];
  excludedProductIds?: number[];
  usageLimit?: number;
  usageLimitPerUser?: number;
  limitUsageToXItems?: number;
  freeShipping?: boolean;
  productCategories?: number[];
  excludedProductCategories?: number[];
  excludeSaleItems?: boolean;
  minimumAmount?: string;
  maximumAmount?: string;
  emailRestrictions?: string[];
  metaData?: Array<{ key: string; value: string }>;
}

export interface CouponUpdateInput extends Partial<CouponCreateInput> {}

// =============================================================================
// Reports
// =============================================================================

export interface Report {
  slug: string;
  description: string;
}

export interface SalesReport {
  totalSales: string;
  netSales: string;
  averageSales: string;
  totalOrders: number;
  totalItems: number;
  totalTax: string;
  totalShipping: string;
  totalRefunds: number;
  totalDiscount: string;
  totalsGroupedBy: string;
  totals: Record<string, {
    sales: string;
    orders: number;
    items: number;
    tax: string;
    shipping: string;
    discount: string;
    customers: number;
  }>;
}

export interface TopSellersReport {
  title: string;
  productId: number;
  quantity: number;
}

// =============================================================================
// Tax Rates
// =============================================================================

export interface TaxRate {
  id: number;
  country: string;
  state: string;
  postcode: string;
  city: string;
  postcodes: string[];
  cities: string[];
  rate: string;
  name: string;
  priority: number;
  compound: boolean;
  shipping: boolean;
  order: number;
  class: string;
}

export interface TaxRateCreateInput {
  country?: string;
  state?: string;
  postcode?: string;
  city?: string;
  postcodes?: string[];
  cities?: string[];
  rate?: string;
  name?: string;
  priority?: number;
  compound?: boolean;
  shipping?: boolean;
  order?: number;
  class?: string;
}

export interface TaxRateUpdateInput extends Partial<TaxRateCreateInput> {}

// =============================================================================
// Tax Classes
// =============================================================================

export interface TaxClass {
  slug: string;
  name: string;
}

export interface TaxClassCreateInput {
  name: string;
}

// =============================================================================
// Shipping Zones
// =============================================================================

export interface ShippingZone {
  id: number;
  name: string;
  order: number;
}

export interface ShippingZoneCreateInput {
  name: string;
  order?: number;
}

export interface ShippingZoneUpdateInput extends Partial<ShippingZoneCreateInput> {}

// =============================================================================
// Shipping Zone Locations
// =============================================================================

export interface ShippingZoneLocation {
  code: string;
  type: 'postcode' | 'state' | 'country' | 'continent';
}

// =============================================================================
// Shipping Zone Methods
// =============================================================================

export interface ShippingZoneMethod {
  instanceId: number;
  title: string;
  order: number;
  enabled: boolean;
  methodId: string;
  methodTitle: string;
  methodDescription: string;
  settings: Record<string, {
    id: string;
    label: string;
    description: string;
    type: string;
    value: string;
    default: string;
    tip: string;
    placeholder: string;
  }>;
}

export interface ShippingZoneMethodCreateInput {
  methodId: string;
  order?: number;
  enabled?: boolean;
  settings?: Record<string, string>;
}

export interface ShippingZoneMethodUpdateInput {
  order?: number;
  enabled?: boolean;
  settings?: Record<string, string>;
}

// =============================================================================
// Shipping Methods
// =============================================================================

export interface ShippingMethod {
  id: string;
  title: string;
  description: string;
}

// =============================================================================
// Payment Gateways
// =============================================================================

export interface PaymentGateway {
  id: string;
  title: string;
  description: string;
  order: number;
  enabled: boolean;
  methodTitle: string;
  methodDescription: string;
  methodSupports: string[];
  settings: Record<string, {
    id: string;
    label: string;
    description: string;
    type: string;
    value: string;
    default: string;
    tip: string;
    placeholder: string;
  }>;
}

export interface PaymentGatewayUpdateInput {
  title?: string;
  description?: string;
  order?: number;
  enabled?: boolean;
  settings?: Record<string, string>;
}

// =============================================================================
// Settings
// =============================================================================

export interface SettingGroup {
  id: string;
  label: string;
  description: string;
  parentId: string;
  subGroups: string[];
}

export interface SettingOption {
  id: string;
  label: string;
  description: string;
  type: string;
  default: string;
  value: string;
  tip: string;
  placeholder: string;
  options?: Record<string, string>;
}

export interface SettingUpdateInput {
  value: string;
}

// =============================================================================
// Webhooks
// =============================================================================

export type WebhookStatus = 'active' | 'paused' | 'disabled';

export interface Webhook {
  id: number;
  name: string;
  status: WebhookStatus;
  topic: string;
  resource: string;
  event: string;
  hooks: string[];
  deliveryUrl: string;
  secret: string;
  dateCreated: string;
  dateModified: string;
}

export interface WebhookCreateInput {
  name?: string;
  status?: WebhookStatus;
  topic: string;
  deliveryUrl: string;
  secret?: string;
}

export interface WebhookUpdateInput extends Partial<WebhookCreateInput> {}

// =============================================================================
// System Status
// =============================================================================

export interface SystemStatus {
  environment: {
    homeUrl: string;
    siteUrl: string;
    version: string;
    logDirectory: string;
    logDirectoryWritable: boolean;
    wpVersion: string;
    wpMultisite: boolean;
    wpMemoryLimit: number;
    wpDebugMode: boolean;
    wpCron: boolean;
    language: string;
    externalObjectCache: boolean | null;
    serverInfo: string;
    phpVersion: string;
    phpPostMaxSize: number;
    phpMaxExecutionTime: number;
    phpMaxInputVars: number;
    curlVersion: string;
    suhosinInstalled: boolean;
    maxUploadSize: number;
    mysqlVersion: string;
    defaultTimezone: string;
    fsockopenOrCurlEnabled: boolean;
    soapclientEnabled: boolean;
    domdocumentEnabled: boolean;
    gzipEnabled: boolean;
    mbstringEnabled: boolean;
    remotePostSuccessful: boolean;
    remotePostResponse: string;
    remoteGetSuccessful: boolean;
    remoteGetResponse: string;
  };
  database: {
    wcDatabaseVersion: string;
    databasePrefix: string;
    maxallowedPacketSize: number;
    maxallowedPacketSizeRaw: number;
    databaseTables: Record<string, unknown>;
  };
  activePlugins: Array<{
    plugin: string;
    name: string;
    version: string;
    versionLatest: string;
    url: string;
    authorName: string;
    authorUrl: string;
    networkActivated: boolean;
  }>;
  inactivePlugins: Array<{
    plugin: string;
    name: string;
    version: string;
    versionLatest: string;
    url: string;
    authorName: string;
    authorUrl: string;
    networkActivated: boolean;
  }>;
  theme: {
    name: string;
    version: string;
    versionLatest: string;
    authorUrl: string;
    isChildTheme: boolean;
    hasWoocommerceSupport: boolean;
    hasWoocommerceFile: boolean;
    hasOutdatedTemplates: boolean;
    overrides: string[];
    parentName: string;
    parentVersion: string;
    parentVersionLatest: string;
    parentAuthorUrl: string;
  };
  settings: {
    apiEnabled: boolean;
    forceSsl: boolean;
    currency: string;
    currencySymbol: string;
    currencyPosition: string;
    thousandSeparator: string;
    decimalSeparator: string;
    numberOfDecimals: number;
    geolocationEnabled: boolean;
    taxonomies: Record<string, string>;
    productVisibilityTerms: Record<string, string>;
  };
  security: {
    secureConnection: boolean;
    hideErrors: boolean;
  };
  pages: Array<{
    pageName: string;
    pageId: string;
    pageSet: boolean;
    pageExists: boolean;
    pageVisible: boolean;
    shortcode: string;
    block: string;
    shortcodeRequired: boolean;
    shortcodePresent: boolean;
    blockPresent: boolean;
    blockRequired: boolean;
  }>;
}

export interface SystemStatusTool {
  id: string;
  name: string;
  action: string;
  description: string;
  success?: boolean;
  message?: string;
  confirmMessage?: string;
}

// =============================================================================
// Data Endpoints
// =============================================================================

export interface Continent {
  code: string;
  name: string;
  countries: Array<{
    code: string;
    name: string;
    currencyCode: string;
    currencyPos: string;
    decimalSep: string;
    dimensionUnit: string;
    numDecimals: number;
    thousandSep: string;
    weightUnit: string;
    states: Array<{ code: string; name: string }>;
  }>;
}

export interface Country {
  code: string;
  name: string;
  states: Array<{ code: string; name: string }>;
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
}
