/**
 * Product Tools
 *
 * MCP tools for WooCommerce product operations including variations, categories,
 * tags, attributes, reviews, and shipping classes.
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

const productFilterSchema = paginationSchema.extend({
  search: z.string().optional().describe('Search term'),
  status: z.enum(['draft', 'pending', 'private', 'publish', 'any']).optional(),
  type: z.enum(['simple', 'grouped', 'external', 'variable']).optional(),
  sku: z.string().optional().describe('Filter by SKU'),
  featured: z.boolean().optional().describe('Filter featured products'),
  category: z.number().optional().describe('Filter by category ID'),
  tag: z.number().optional().describe('Filter by tag ID'),
  onSale: z.boolean().optional().describe('Filter on-sale products'),
  minPrice: z.string().optional().describe('Minimum price'),
  maxPrice: z.string().optional().describe('Maximum price'),
  stockStatus: z.enum(['instock', 'outofstock', 'onbackorder']).optional(),
  orderby: z.enum(['date', 'id', 'include', 'title', 'slug', 'price', 'popularity', 'rating']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
});

const productCreateSchema = z.object({
  name: z.string().describe('Product name'),
  type: z.enum(['simple', 'grouped', 'external', 'variable']).optional(),
  status: z.enum(['draft', 'pending', 'private', 'publish']).optional(),
  featured: z.boolean().optional(),
  description: z.string().optional(),
  shortDescription: z.string().optional(),
  sku: z.string().optional(),
  regularPrice: z.string().optional(),
  salePrice: z.string().optional(),
  virtual: z.boolean().optional(),
  downloadable: z.boolean().optional(),
  manageStock: z.boolean().optional(),
  stockQuantity: z.number().optional(),
  stockStatus: z.enum(['instock', 'outofstock', 'onbackorder']).optional(),
  weight: z.string().optional(),
  categories: z.array(z.object({ id: z.number() })).optional(),
  tags: z.array(z.object({ id: z.number() })).optional(),
  images: z.array(z.object({
    src: z.string(),
    name: z.string().optional(),
    alt: z.string().optional(),
  })).optional(),
});

const productUpdateSchema = productCreateSchema.partial();

const variationCreateSchema = z.object({
  productId: z.number().describe('Parent product ID'),
  description: z.string().optional(),
  sku: z.string().optional(),
  regularPrice: z.string().optional(),
  salePrice: z.string().optional(),
  status: z.enum(['draft', 'pending', 'private', 'publish']).optional(),
  manageStock: z.boolean().optional(),
  stockQuantity: z.number().optional(),
  stockStatus: z.enum(['instock', 'outofstock', 'onbackorder']).optional(),
  weight: z.string().optional(),
  attributes: z.array(z.object({
    name: z.string(),
    option: z.string(),
  })).describe('Variation attributes'),
});

const categoryCreateSchema = z.object({
  name: z.string().describe('Category name'),
  slug: z.string().optional(),
  parent: z.number().optional().describe('Parent category ID'),
  description: z.string().optional(),
  display: z.string().optional(),
  menuOrder: z.number().optional(),
});

const tagCreateSchema = z.object({
  name: z.string().describe('Tag name'),
  slug: z.string().optional(),
  description: z.string().optional(),
});

const attributeCreateSchema = z.object({
  name: z.string().describe('Attribute name'),
  slug: z.string().optional(),
  type: z.string().optional(),
  orderBy: z.string().optional(),
  hasArchives: z.boolean().optional(),
});

const attributeTermCreateSchema = z.object({
  attributeId: z.number().describe('Attribute ID'),
  name: z.string().describe('Term name'),
  slug: z.string().optional(),
  description: z.string().optional(),
  menuOrder: z.number().optional(),
});

const reviewCreateSchema = z.object({
  productId: z.number().describe('Product ID'),
  reviewer: z.string().describe('Reviewer name'),
  reviewerEmail: z.string().describe('Reviewer email'),
  review: z.string().describe('Review content'),
  rating: z.number().min(1).max(5).describe('Rating (1-5)'),
  status: z.string().optional(),
});

const shippingClassCreateSchema = z.object({
  name: z.string().describe('Shipping class name'),
  slug: z.string().optional(),
  description: z.string().optional(),
});

// =============================================================================
// Tool Definitions
// =============================================================================

export function getProductTools(client: WooCommerceClient) {
  return {
    // =========================================================================
    // Products
    // =========================================================================
    list_products: {
      description: 'List products with optional filtering and pagination',
      schema: productFilterSchema,
      handler: async (params: z.infer<typeof productFilterSchema>) => {
        const result = await client.listProducts(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_product: {
      description: 'Get a single product by ID',
      schema: z.object({ id: z.number().describe('Product ID') }),
      handler: async ({ id }: { id: number }) => {
        const result = await client.getProduct(id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_product: {
      description: 'Create a new product',
      schema: productCreateSchema,
      handler: async (params: z.infer<typeof productCreateSchema>) => {
        const result = await client.createProduct(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_product: {
      description: 'Update an existing product',
      schema: z.object({ id: z.number() }).merge(productUpdateSchema),
      handler: async ({ id, ...params }: { id: number } & z.infer<typeof productUpdateSchema>) => {
        const result = await client.updateProduct(id, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_product: {
      description: 'Delete a product',
      schema: z.object({
        id: z.number().describe('Product ID'),
        force: z.boolean().optional().describe('Permanently delete (bypass trash)'),
      }),
      handler: async ({ id, force }: { id: number; force?: boolean }) => {
        const result = await client.deleteProduct(id, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Product Variations
    // =========================================================================
    list_variations: {
      description: 'List variations for a variable product',
      schema: z.object({ productId: z.number() }).merge(paginationSchema),
      handler: async ({ productId, ...params }: { productId: number } & z.infer<typeof paginationSchema>) => {
        const result = await client.listVariations(productId, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_variation: {
      description: 'Get a single product variation',
      schema: z.object({
        productId: z.number().describe('Parent product ID'),
        variationId: z.number().describe('Variation ID'),
      }),
      handler: async ({ productId, variationId }: { productId: number; variationId: number }) => {
        const result = await client.getVariation(productId, variationId);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_variation: {
      description: 'Create a new product variation',
      schema: variationCreateSchema,
      handler: async ({ productId, ...params }: z.infer<typeof variationCreateSchema>) => {
        const result = await client.createVariation(productId, params as Parameters<typeof client.createVariation>[1]);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_variation: {
      description: 'Update a product variation',
      schema: z.object({
        productId: z.number(),
        variationId: z.number(),
      }).merge(variationCreateSchema.partial().omit({ productId: true })),
      handler: async ({ productId, variationId, ...params }: { productId: number; variationId: number }) => {
        const result = await client.updateVariation(productId, variationId, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_variation: {
      description: 'Delete a product variation',
      schema: z.object({
        productId: z.number(),
        variationId: z.number(),
        force: z.boolean().optional(),
      }),
      handler: async ({ productId, variationId, force }: { productId: number; variationId: number; force?: boolean }) => {
        const result = await client.deleteVariation(productId, variationId, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Product Categories
    // =========================================================================
    list_categories: {
      description: 'List product categories',
      schema: paginationSchema,
      handler: async (params: z.infer<typeof paginationSchema>) => {
        const result = await client.listCategories(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_category: {
      description: 'Get a single product category',
      schema: z.object({ id: z.number().describe('Category ID') }),
      handler: async ({ id }: { id: number }) => {
        const result = await client.getCategory(id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_category: {
      description: 'Create a new product category',
      schema: categoryCreateSchema,
      handler: async (params: z.infer<typeof categoryCreateSchema>) => {
        const result = await client.createCategory(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_category: {
      description: 'Update a product category',
      schema: z.object({ id: z.number() }).merge(categoryCreateSchema.partial()),
      handler: async ({ id, ...params }: { id: number } & Partial<z.infer<typeof categoryCreateSchema>>) => {
        const result = await client.updateCategory(id, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_category: {
      description: 'Delete a product category',
      schema: z.object({
        id: z.number(),
        force: z.boolean().optional(),
      }),
      handler: async ({ id, force }: { id: number; force?: boolean }) => {
        const result = await client.deleteCategory(id, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Product Tags
    // =========================================================================
    list_tags: {
      description: 'List product tags',
      schema: paginationSchema,
      handler: async (params: z.infer<typeof paginationSchema>) => {
        const result = await client.listTags(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_tag: {
      description: 'Get a single product tag',
      schema: z.object({ id: z.number().describe('Tag ID') }),
      handler: async ({ id }: { id: number }) => {
        const result = await client.getTag(id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_tag: {
      description: 'Create a new product tag',
      schema: tagCreateSchema,
      handler: async (params: z.infer<typeof tagCreateSchema>) => {
        const result = await client.createTag(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_tag: {
      description: 'Update a product tag',
      schema: z.object({ id: z.number() }).merge(tagCreateSchema.partial()),
      handler: async ({ id, ...params }: { id: number } & Partial<z.infer<typeof tagCreateSchema>>) => {
        const result = await client.updateTag(id, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_tag: {
      description: 'Delete a product tag',
      schema: z.object({
        id: z.number(),
        force: z.boolean().optional(),
      }),
      handler: async ({ id, force }: { id: number; force?: boolean }) => {
        const result = await client.deleteTag(id, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Product Attributes
    // =========================================================================
    list_attributes: {
      description: 'List product attributes',
      schema: z.object({}),
      handler: async () => {
        const result = await client.listAttributes();
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_attribute: {
      description: 'Get a single product attribute',
      schema: z.object({ id: z.number().describe('Attribute ID') }),
      handler: async ({ id }: { id: number }) => {
        const result = await client.getAttribute(id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_attribute: {
      description: 'Create a new product attribute',
      schema: attributeCreateSchema,
      handler: async (params: z.infer<typeof attributeCreateSchema>) => {
        const result = await client.createAttribute(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_attribute: {
      description: 'Update a product attribute',
      schema: z.object({ id: z.number() }).merge(attributeCreateSchema.partial()),
      handler: async ({ id, ...params }: { id: number } & Partial<z.infer<typeof attributeCreateSchema>>) => {
        const result = await client.updateAttribute(id, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_attribute: {
      description: 'Delete a product attribute',
      schema: z.object({
        id: z.number(),
        force: z.boolean().optional(),
      }),
      handler: async ({ id, force }: { id: number; force?: boolean }) => {
        const result = await client.deleteAttribute(id, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Attribute Terms
    // =========================================================================
    list_attribute_terms: {
      description: 'List terms for a product attribute',
      schema: z.object({ attributeId: z.number() }).merge(paginationSchema),
      handler: async ({ attributeId, ...params }: { attributeId: number } & z.infer<typeof paginationSchema>) => {
        const result = await client.listAttributeTerms(attributeId, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_attribute_term: {
      description: 'Get a single attribute term',
      schema: z.object({
        attributeId: z.number(),
        termId: z.number(),
      }),
      handler: async ({ attributeId, termId }: { attributeId: number; termId: number }) => {
        const result = await client.getAttributeTerm(attributeId, termId);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_attribute_term: {
      description: 'Create a new attribute term',
      schema: attributeTermCreateSchema,
      handler: async ({ attributeId, ...params }: z.infer<typeof attributeTermCreateSchema>) => {
        const result = await client.createAttributeTerm(attributeId, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_attribute_term: {
      description: 'Update an attribute term',
      schema: z.object({
        attributeId: z.number(),
        termId: z.number(),
      }).merge(attributeTermCreateSchema.partial().omit({ attributeId: true })),
      handler: async ({ attributeId, termId, ...params }: { attributeId: number; termId: number }) => {
        const result = await client.updateAttributeTerm(attributeId, termId, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_attribute_term: {
      description: 'Delete an attribute term',
      schema: z.object({
        attributeId: z.number(),
        termId: z.number(),
        force: z.boolean().optional(),
      }),
      handler: async ({ attributeId, termId, force }: { attributeId: number; termId: number; force?: boolean }) => {
        const result = await client.deleteAttributeTerm(attributeId, termId, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Product Reviews
    // =========================================================================
    list_reviews: {
      description: 'List product reviews',
      schema: paginationSchema.extend({
        search: z.string().optional(),
        product: z.number().optional().describe('Filter by product ID'),
        status: z.enum(['all', 'hold', 'approved', 'spam', 'trash']).optional(),
      }),
      handler: async (params: z.infer<typeof paginationSchema> & { search?: string; product?: number; status?: string }) => {
        const result = await client.listReviews(params as Parameters<typeof client.listReviews>[0]);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_review: {
      description: 'Get a single product review',
      schema: z.object({ id: z.number().describe('Review ID') }),
      handler: async ({ id }: { id: number }) => {
        const result = await client.getReview(id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_review: {
      description: 'Create a new product review',
      schema: reviewCreateSchema,
      handler: async (params: z.infer<typeof reviewCreateSchema>) => {
        const result = await client.createReview(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_review: {
      description: 'Update a product review',
      schema: z.object({ id: z.number() }).merge(reviewCreateSchema.partial()),
      handler: async ({ id, ...params }: { id: number } & Partial<z.infer<typeof reviewCreateSchema>>) => {
        const result = await client.updateReview(id, params as Parameters<typeof client.updateReview>[1]);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_review: {
      description: 'Delete a product review',
      schema: z.object({
        id: z.number(),
        force: z.boolean().optional(),
      }),
      handler: async ({ id, force }: { id: number; force?: boolean }) => {
        const result = await client.deleteReview(id, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Shipping Classes
    // =========================================================================
    list_shipping_classes: {
      description: 'List product shipping classes',
      schema: paginationSchema,
      handler: async (params: z.infer<typeof paginationSchema>) => {
        const result = await client.listShippingClasses(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_shipping_class: {
      description: 'Get a single shipping class',
      schema: z.object({ id: z.number().describe('Shipping class ID') }),
      handler: async ({ id }: { id: number }) => {
        const result = await client.getShippingClass(id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_shipping_class: {
      description: 'Create a new shipping class',
      schema: shippingClassCreateSchema,
      handler: async (params: z.infer<typeof shippingClassCreateSchema>) => {
        const result = await client.createShippingClass(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_shipping_class: {
      description: 'Update a shipping class',
      schema: z.object({ id: z.number() }).merge(shippingClassCreateSchema.partial()),
      handler: async ({ id, ...params }: { id: number } & Partial<z.infer<typeof shippingClassCreateSchema>>) => {
        const result = await client.updateShippingClass(id, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_shipping_class: {
      description: 'Delete a shipping class',
      schema: z.object({
        id: z.number(),
        force: z.boolean().optional(),
      }),
      handler: async ({ id, force }: { id: number; force?: boolean }) => {
        const result = await client.deleteShippingClass(id, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },
  };
}
