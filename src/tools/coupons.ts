/**
 * Coupon Tools
 *
 * MCP tools for WooCommerce coupon operations.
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

const couponFilterSchema = paginationSchema.extend({
  search: z.string().optional().describe('Search by code'),
  code: z.string().optional().describe('Filter by exact code'),
  after: z.string().optional().describe('Show coupons created after date (ISO 8601)'),
  before: z.string().optional().describe('Show coupons created before date (ISO 8601)'),
  orderby: z.enum(['date', 'id', 'include', 'title', 'slug']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
});

const couponCreateSchema = z.object({
  code: z.string().describe('Coupon code'),
  discountType: z.enum(['percent', 'fixed_cart', 'fixed_product']).optional(),
  amount: z.string().optional().describe('Discount amount'),
  description: z.string().optional(),
  dateExpires: z.string().optional().describe('Expiration date (ISO 8601)'),
  individualUse: z.boolean().optional().describe('Cannot be used with other coupons'),
  productIds: z.array(z.number()).optional().describe('Applicable product IDs'),
  excludedProductIds: z.array(z.number()).optional().describe('Excluded product IDs'),
  usageLimit: z.number().optional().describe('Total usage limit'),
  usageLimitPerUser: z.number().optional().describe('Usage limit per customer'),
  limitUsageToXItems: z.number().optional().describe('Max items coupon applies to'),
  freeShipping: z.boolean().optional().describe('Enable free shipping'),
  productCategories: z.array(z.number()).optional().describe('Applicable category IDs'),
  excludedProductCategories: z.array(z.number()).optional().describe('Excluded category IDs'),
  excludeSaleItems: z.boolean().optional().describe('Exclude sale items'),
  minimumAmount: z.string().optional().describe('Minimum cart total'),
  maximumAmount: z.string().optional().describe('Maximum cart total'),
  emailRestrictions: z.array(z.string()).optional().describe('Allowed customer emails'),
});

const couponUpdateSchema = couponCreateSchema.partial();

// =============================================================================
// Tool Definitions
// =============================================================================

export function getCouponTools(client: WooCommerceClient) {
  return {
    list_coupons: {
      description: 'List coupons with optional filtering and pagination',
      schema: couponFilterSchema,
      handler: async (params: z.infer<typeof couponFilterSchema>) => {
        const result = await client.listCoupons(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_coupon: {
      description: 'Get a single coupon by ID',
      schema: z.object({ id: z.number().describe('Coupon ID') }),
      handler: async ({ id }: { id: number }) => {
        const result = await client.getCoupon(id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_coupon: {
      description: 'Create a new coupon',
      schema: couponCreateSchema,
      handler: async (params: z.infer<typeof couponCreateSchema>) => {
        const result = await client.createCoupon(params as Parameters<typeof client.createCoupon>[0]);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_coupon: {
      description: 'Update an existing coupon',
      schema: z.object({ id: z.number() }).merge(couponUpdateSchema),
      handler: async ({ id, ...params }: { id: number } & z.infer<typeof couponUpdateSchema>) => {
        const result = await client.updateCoupon(id, params as Parameters<typeof client.updateCoupon>[1]);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_coupon: {
      description: 'Delete a coupon',
      schema: z.object({
        id: z.number().describe('Coupon ID'),
        force: z.boolean().optional().describe('Permanently delete (bypass trash)'),
      }),
      handler: async ({ id, force }: { id: number; force?: boolean }) => {
        const result = await client.deleteCoupon(id, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },
  };
}
