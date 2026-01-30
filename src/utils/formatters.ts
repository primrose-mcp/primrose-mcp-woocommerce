/**
 * Response Formatting Utilities
 *
 * Helpers for formatting tool responses in JSON or Markdown.
 */

import type {
  PaginatedResponse,
  ResponseFormat,
  Product,
  Order,
  Customer,
  Coupon,
} from '../types/entities.js';
import { ApiError, formatErrorForLogging } from './errors.js';

/**
 * MCP tool response type
 * Note: Index signature required for MCP SDK 1.25+ compatibility
 */
export interface ToolResponse {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

/**
 * Format a successful response
 */
export function formatResponse(
  data: unknown,
  format: ResponseFormat,
  entityType: string
): ToolResponse {
  if (format === 'markdown') {
    return {
      content: [{ type: 'text', text: formatAsMarkdown(data, entityType) }],
    };
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

/**
 * Format an error response
 */
export function formatError(error: unknown): ToolResponse {
  const errorInfo = formatErrorForLogging(error);

  let message: string;
  if (error instanceof ApiError) {
    message = `Error: ${error.message}`;
    if (error.retryable) {
      message += ' (retryable)';
    }
  } else if (error instanceof Error) {
    message = `Error: ${error.message}`;
  } else {
    message = `Error: ${String(error)}`;
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({ error: message, details: errorInfo }, null, 2),
      },
    ],
    isError: true,
  };
}

/**
 * Format data as Markdown
 */
function formatAsMarkdown(data: unknown, entityType: string): string {
  if (isPaginatedResponse(data)) {
    return formatPaginatedAsMarkdown(data, entityType);
  }

  if (Array.isArray(data)) {
    return formatArrayAsMarkdown(data, entityType);
  }

  if (typeof data === 'object' && data !== null) {
    return formatObjectAsMarkdown(data as Record<string, unknown>, entityType);
  }

  return String(data);
}

/**
 * Type guard for paginated response
 */
function isPaginatedResponse(data: unknown): data is PaginatedResponse<unknown> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'items' in data &&
    Array.isArray((data as PaginatedResponse<unknown>).items)
  );
}

/**
 * Format paginated response as Markdown
 */
function formatPaginatedAsMarkdown(data: PaginatedResponse<unknown>, entityType: string): string {
  const lines: string[] = [];

  lines.push(`## ${capitalize(entityType)}`);
  lines.push('');

  if (data.total !== undefined) {
    lines.push(`**Total:** ${data.total} | **Showing:** ${data.count}`);
  } else {
    lines.push(`**Showing:** ${data.count}`);
  }

  if (data.hasMore && data.totalPages) {
    lines.push(`**More available:** Yes (${data.totalPages} pages total)`);
  }
  lines.push('');

  if (data.items.length === 0) {
    lines.push('_No items found._');
    return lines.join('\n');
  }

  // Format items based on entity type
  switch (entityType) {
    case 'products':
      lines.push(formatProductsTable(data.items as Product[]));
      break;
    case 'orders':
      lines.push(formatOrdersTable(data.items as Order[]));
      break;
    case 'customers':
      lines.push(formatCustomersTable(data.items as Customer[]));
      break;
    case 'coupons':
      lines.push(formatCouponsTable(data.items as Coupon[]));
      break;
    default:
      lines.push(formatGenericTable(data.items));
  }

  return lines.join('\n');
}

/**
 * Format products as Markdown table
 */
function formatProductsTable(products: Product[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | SKU | Price | Stock | Status |');
  lines.push('|---|---|---|---|---|---|');

  for (const product of products) {
    lines.push(
      `| ${product.id} | ${product.name} | ${product.sku || '-'} | ${product.price || '-'} | ${product.stockStatus} | ${product.status} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format orders as Markdown table
 */
function formatOrdersTable(orders: Order[]): string {
  const lines: string[] = [];
  lines.push('| ID | Number | Status | Total | Customer | Date |');
  lines.push('|---|---|---|---|---|---|');

  for (const order of orders) {
    const customer = order.billing.firstName
      ? `${order.billing.firstName} ${order.billing.lastName || ''}`
      : `#${order.customerId}`;
    lines.push(
      `| ${order.id} | ${order.number} | ${order.status} | ${order.currency} ${order.total} | ${customer} | ${order.dateCreated} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format customers as Markdown table
 */
function formatCustomersTable(customers: Customer[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Email | Orders | Total Spent |');
  lines.push('|---|---|---|---|---|');

  for (const customer of customers) {
    const name = `${customer.firstName || ''} ${customer.lastName || ''}`.trim() || '-';
    lines.push(
      `| ${customer.id} | ${name} | ${customer.email} | ${customer.ordersCount} | ${customer.totalSpent} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format coupons as Markdown table
 */
function formatCouponsTable(coupons: Coupon[]): string {
  const lines: string[] = [];
  lines.push('| ID | Code | Type | Amount | Usage | Expires |');
  lines.push('|---|---|---|---|---|---|');

  for (const coupon of coupons) {
    const usage = coupon.usageLimit
      ? `${coupon.usageCount}/${coupon.usageLimit}`
      : String(coupon.usageCount);
    lines.push(
      `| ${coupon.id} | ${coupon.code} | ${coupon.discountType} | ${coupon.amount} | ${usage} | ${coupon.dateExpires || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format a generic array as Markdown table
 */
function formatGenericTable(items: unknown[]): string {
  if (items.length === 0) return '_No items_';

  const first = items[0] as Record<string, unknown>;
  const keys = Object.keys(first).slice(0, 5); // Limit columns

  const lines: string[] = [];
  lines.push(`| ${keys.join(' | ')} |`);
  lines.push(`|${keys.map(() => '---').join('|')}|`);

  for (const item of items) {
    const record = item as Record<string, unknown>;
    const values = keys.map((k) => String(record[k] ?? '-'));
    lines.push(`| ${values.join(' | ')} |`);
  }

  return lines.join('\n');
}

/**
 * Format an array as Markdown
 */
function formatArrayAsMarkdown(data: unknown[], entityType: string): string {
  if (entityType === 'products') {
    return formatProductsTable(data as Product[]);
  }
  if (entityType === 'orders') {
    return formatOrdersTable(data as Order[]);
  }
  return formatGenericTable(data);
}

/**
 * Format a single object as Markdown
 */
function formatObjectAsMarkdown(data: Record<string, unknown>, entityType: string): string {
  const lines: string[] = [];
  lines.push(`## ${capitalize(entityType.replace(/s$/, ''))}`);
  lines.push('');

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;

    if (typeof value === 'object') {
      lines.push(`**${formatKey(key)}:**`);
      lines.push('```json');
      lines.push(JSON.stringify(value, null, 2));
      lines.push('```');
    } else {
      lines.push(`**${formatKey(key)}:** ${value}`);
    }
  }

  return lines.join('\n');
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a key for display (camelCase to Title Case)
 */
function formatKey(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}
