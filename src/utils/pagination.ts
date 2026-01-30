/**
 * Pagination Utilities
 *
 * Helpers for handling pagination for WooCommerce API.
 */

import type { PaginatedResponse, PaginationParams } from '../types/entities.js';

/**
 * Default pagination settings
 */
export const PAGINATION_DEFAULTS = {
  perPage: 20,
  maxPerPage: 100,
} as const;

/**
 * Normalize pagination parameters
 */
export function normalizePaginationParams(
  params?: PaginationParams,
  maxPerPage = PAGINATION_DEFAULTS.maxPerPage
): Required<Pick<PaginationParams, 'perPage'>> & Omit<PaginationParams, 'perPage'> {
  return {
    perPage: Math.min(params?.perPage || PAGINATION_DEFAULTS.perPage, maxPerPage),
    page: params?.page,
  };
}

/**
 * Create an empty paginated response
 */
export function emptyPaginatedResponse<T>(): PaginatedResponse<T> {
  return {
    items: [],
    count: 0,
    hasMore: false,
  };
}

/**
 * Create a paginated response from an array
 */
export function createPaginatedResponse<T>(
  items: T[],
  options: {
    total?: number;
    totalPages?: number;
    hasMore?: boolean;
  } = {}
): PaginatedResponse<T> {
  return {
    items,
    count: items.length,
    total: options.total,
    totalPages: options.totalPages,
    hasMore: options.hasMore ?? false,
  };
}

/**
 * Calculate if there are more items based on page pagination
 */
export function hasMoreItems(page: number, totalPages: number): boolean {
  return page < totalPages;
}

/**
 * Calculate next page for page-based pagination
 */
export function getNextPage(
  currentPage: number,
  totalPages: number
): number | undefined {
  const next = currentPage + 1;
  return next <= totalPages ? next : undefined;
}
