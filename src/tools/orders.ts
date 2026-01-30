/**
 * Order Tools
 *
 * MCP tools for WooCommerce order operations including notes and refunds.
 */

import { z } from 'zod';
import type { WooCommerceClient } from '../client.js';

// =============================================================================
// Schema Definitions
// =============================================================================

const paginationSchema = z.object({
  page: z.number().optional().describe('Page number (1-indexed)'),
  perPage: z.number().optional().describe('Items per page (default 20, max 100)'),
});

const orderFilterSchema = paginationSchema.extend({
  status: z.enum(['any', 'pending', 'processing', 'on-hold', 'completed', 'cancelled', 'refunded', 'failed', 'trash']).optional(),
  customer: z.number().optional().describe('Filter by customer ID'),
  product: z.number().optional().describe('Filter by product ID'),
  after: z.string().optional().describe('Show orders after date (ISO 8601)'),
  before: z.string().optional().describe('Show orders before date (ISO 8601)'),
  orderby: z.enum(['date', 'id', 'include', 'title', 'slug']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
});

const addressSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  company: z.string().optional(),
  address1: z.string().optional(),
  address2: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postcode: z.string().optional(),
  country: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
}).optional();

const orderCreateSchema = z.object({
  status: z.enum(['pending', 'processing', 'on-hold', 'completed', 'cancelled', 'refunded', 'failed']).optional(),
  currency: z.string().optional().describe('Currency code (e.g., USD)'),
  customerId: z.number().optional().describe('Customer ID'),
  customerNote: z.string().optional(),
  billing: addressSchema.describe('Billing address'),
  shipping: addressSchema.describe('Shipping address'),
  paymentMethod: z.string().optional(),
  paymentMethodTitle: z.string().optional(),
  transactionId: z.string().optional(),
  lineItems: z.array(z.object({
    productId: z.number().describe('Product ID'),
    variationId: z.number().optional().describe('Variation ID'),
    quantity: z.number().describe('Quantity'),
  })).optional().describe('Order line items'),
  shippingLines: z.array(z.object({
    methodTitle: z.string(),
    methodId: z.string(),
    total: z.string(),
  })).optional(),
  feeLines: z.array(z.object({
    name: z.string(),
    total: z.string(),
  })).optional(),
  couponLines: z.array(z.object({
    code: z.string(),
  })).optional(),
  setPaid: z.boolean().optional().describe('Set order as paid'),
});

const orderUpdateSchema = orderCreateSchema.partial();

const orderNoteCreateSchema = z.object({
  orderId: z.number().describe('Order ID'),
  note: z.string().describe('Note content'),
  customerNote: z.boolean().optional().describe('Send note to customer'),
});

const refundCreateSchema = z.object({
  orderId: z.number().describe('Order ID'),
  amount: z.string().optional().describe('Refund amount'),
  reason: z.string().optional().describe('Refund reason'),
  lineItems: z.array(z.object({
    id: z.number().describe('Line item ID'),
    quantity: z.number().optional(),
    refundTotal: z.string().optional(),
  })).optional().describe('Line items to refund'),
  apiRefund: z.boolean().optional().describe('Process refund via payment gateway'),
});

// =============================================================================
// Tool Definitions
// =============================================================================

export function getOrderTools(client: WooCommerceClient) {
  return {
    // =========================================================================
    // Orders
    // =========================================================================
    list_orders: {
      description: 'List orders with optional filtering and pagination',
      schema: orderFilterSchema,
      handler: async (params: z.infer<typeof orderFilterSchema>) => {
        const result = await client.listOrders(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_order: {
      description: 'Get a single order by ID',
      schema: z.object({ id: z.number().describe('Order ID') }),
      handler: async ({ id }: { id: number }) => {
        const result = await client.getOrder(id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_order: {
      description: 'Create a new order',
      schema: orderCreateSchema,
      handler: async (params: z.infer<typeof orderCreateSchema>) => {
        const result = await client.createOrder(params as Parameters<typeof client.createOrder>[0]);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_order: {
      description: 'Update an existing order',
      schema: z.object({ id: z.number() }).merge(orderUpdateSchema),
      handler: async ({ id, ...params }: { id: number } & z.infer<typeof orderUpdateSchema>) => {
        const result = await client.updateOrder(id, params as Parameters<typeof client.updateOrder>[1]);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_order: {
      description: 'Delete an order',
      schema: z.object({
        id: z.number().describe('Order ID'),
        force: z.boolean().optional().describe('Permanently delete (bypass trash)'),
      }),
      handler: async ({ id, force }: { id: number; force?: boolean }) => {
        const result = await client.deleteOrder(id, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Order Notes
    // =========================================================================
    list_order_notes: {
      description: 'List notes for an order',
      schema: z.object({ orderId: z.number().describe('Order ID') }),
      handler: async ({ orderId }: { orderId: number }) => {
        const result = await client.listOrderNotes(orderId);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_order_note: {
      description: 'Get a single order note',
      schema: z.object({
        orderId: z.number().describe('Order ID'),
        noteId: z.number().describe('Note ID'),
      }),
      handler: async ({ orderId, noteId }: { orderId: number; noteId: number }) => {
        const result = await client.getOrderNote(orderId, noteId);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_order_note: {
      description: 'Add a note to an order',
      schema: orderNoteCreateSchema,
      handler: async ({ orderId, ...params }: z.infer<typeof orderNoteCreateSchema>) => {
        const result = await client.createOrderNote(orderId, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_order_note: {
      description: 'Delete an order note',
      schema: z.object({
        orderId: z.number(),
        noteId: z.number(),
        force: z.boolean().optional(),
      }),
      handler: async ({ orderId, noteId, force }: { orderId: number; noteId: number; force?: boolean }) => {
        const result = await client.deleteOrderNote(orderId, noteId, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Refunds
    // =========================================================================
    list_refunds: {
      description: 'List refunds for an order',
      schema: z.object({ orderId: z.number() }).merge(paginationSchema),
      handler: async ({ orderId, ...params }: { orderId: number } & z.infer<typeof paginationSchema>) => {
        const result = await client.listRefunds(orderId, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_refund: {
      description: 'Get a single refund',
      schema: z.object({
        orderId: z.number().describe('Order ID'),
        refundId: z.number().describe('Refund ID'),
      }),
      handler: async ({ orderId, refundId }: { orderId: number; refundId: number }) => {
        const result = await client.getRefund(orderId, refundId);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_refund: {
      description: 'Create a refund for an order',
      schema: refundCreateSchema,
      handler: async ({ orderId, ...params }: z.infer<typeof refundCreateSchema>) => {
        const result = await client.createRefund(orderId, params as Parameters<typeof client.createRefund>[1]);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_refund: {
      description: 'Delete a refund',
      schema: z.object({
        orderId: z.number(),
        refundId: z.number(),
        force: z.boolean().optional(),
      }),
      handler: async ({ orderId, refundId, force }: { orderId: number; refundId: number; force?: boolean }) => {
        const result = await client.deleteRefund(orderId, refundId, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },
  };
}
