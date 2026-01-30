/**
 * Customer Tools
 *
 * MCP tools for WooCommerce customer operations.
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

const customerFilterSchema = paginationSchema.extend({
  search: z.string().optional().describe('Search by name or email'),
  email: z.string().optional().describe('Filter by email'),
  role: z.string().optional().describe('Filter by role'),
  orderby: z.enum(['id', 'include', 'name', 'registered_date']).optional(),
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

const customerCreateSchema = z.object({
  email: z.string().describe('Customer email'),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  username: z.string().optional(),
  password: z.string().optional().describe('Customer password'),
  billing: addressSchema.describe('Billing address'),
  shipping: addressSchema.describe('Shipping address'),
});

const customerUpdateSchema = customerCreateSchema.partial();

// =============================================================================
// Tool Definitions
// =============================================================================

export function getCustomerTools(client: WooCommerceClient) {
  return {
    list_customers: {
      description: 'List customers with optional filtering and pagination',
      schema: customerFilterSchema,
      handler: async (params: z.infer<typeof customerFilterSchema>) => {
        const result = await client.listCustomers(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_customer: {
      description: 'Get a single customer by ID',
      schema: z.object({ id: z.number().describe('Customer ID') }),
      handler: async ({ id }: { id: number }) => {
        const result = await client.getCustomer(id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_customer: {
      description: 'Create a new customer',
      schema: customerCreateSchema,
      handler: async (params: z.infer<typeof customerCreateSchema>) => {
        const result = await client.createCustomer(params as Parameters<typeof client.createCustomer>[0]);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_customer: {
      description: 'Update an existing customer',
      schema: z.object({ id: z.number() }).merge(customerUpdateSchema),
      handler: async ({ id, ...params }: { id: number } & z.infer<typeof customerUpdateSchema>) => {
        const result = await client.updateCustomer(id, params as Parameters<typeof client.updateCustomer>[1]);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_customer: {
      description: 'Delete a customer',
      schema: z.object({
        id: z.number().describe('Customer ID'),
        force: z.boolean().optional().describe('Permanently delete'),
      }),
      handler: async ({ id, force }: { id: number; force?: boolean }) => {
        const result = await client.deleteCustomer(id, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_customer_downloads: {
      description: 'Get downloads for a customer',
      schema: z.object({ id: z.number().describe('Customer ID') }),
      handler: async ({ id }: { id: number }) => {
        const result = await client.getCustomerDownloads(id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },
  };
}
