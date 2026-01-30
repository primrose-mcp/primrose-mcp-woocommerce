/**
 * Environment Bindings
 *
 * Type definitions for Cloudflare Worker environment variables and bindings.
 *
 * MULTI-TENANT ARCHITECTURE:
 * This server supports multiple WooCommerce stores. Tenant-specific credentials
 * are passed via request headers, NOT stored in wrangler secrets.
 *
 * Required Request Headers:
 * - X-WooCommerce-Site-URL: The WooCommerce store URL
 * - X-WooCommerce-Consumer-Key: REST API Consumer Key
 * - X-WooCommerce-Consumer-Secret: REST API Consumer Secret
 */

// =============================================================================
// Tenant Credentials (parsed from request headers)
// =============================================================================

export interface TenantCredentials {
  /** WooCommerce store URL (from X-WooCommerce-Site-URL header) */
  siteUrl?: string;

  /** WooCommerce REST API Consumer Key (from X-WooCommerce-Consumer-Key header) */
  consumerKey?: string;

  /** WooCommerce REST API Consumer Secret (from X-WooCommerce-Consumer-Secret header) */
  consumerSecret?: string;
}

/**
 * Parse tenant credentials from request headers
 */
export function parseTenantCredentials(request: Request): TenantCredentials {
  const headers = request.headers;

  return {
    siteUrl: headers.get('X-WooCommerce-Site-URL') || undefined,
    consumerKey: headers.get('X-WooCommerce-Consumer-Key') || undefined,
    consumerSecret: headers.get('X-WooCommerce-Consumer-Secret') || undefined,
  };
}

/**
 * Validate that required credentials are present
 */
export function validateCredentials(credentials: TenantCredentials): void {
  if (!credentials.siteUrl) {
    throw new Error('Missing X-WooCommerce-Site-URL header.');
  }
  if (!credentials.consumerKey) {
    throw new Error('Missing X-WooCommerce-Consumer-Key header.');
  }
  if (!credentials.consumerSecret) {
    throw new Error('Missing X-WooCommerce-Consumer-Secret header.');
  }
}

// =============================================================================
// Environment Configuration (from wrangler.jsonc vars and bindings)
// =============================================================================

export interface Env {
  // ===========================================================================
  // Environment Variables (from wrangler.jsonc vars)
  // ===========================================================================

  /** Maximum character limit for responses */
  CHARACTER_LIMIT: string;

  /** Default page size for list operations */
  DEFAULT_PAGE_SIZE: string;

  /** Maximum page size allowed */
  MAX_PAGE_SIZE: string;

  // ===========================================================================
  // Bindings
  // ===========================================================================

  /** KV namespace for caching (optional) */
  CACHE_KV?: KVNamespace;

  /** Durable Object namespace for MCP sessions */
  MCP_SESSIONS?: DurableObjectNamespace;

  /** Cloudflare AI binding (optional) */
  AI?: Ai;
}

// ===========================================================================
// Helper Functions
// ===========================================================================

/**
 * Get a numeric environment value with a default
 */
export function getEnvNumber(env: Env, key: keyof Env, defaultValue: number): number {
  const value = env[key];
  if (typeof value === 'string') {
    const parsed = parseInt(value, 10);
    return Number.isNaN(parsed) ? defaultValue : parsed;
  }
  return defaultValue;
}

/**
 * Get the character limit from environment
 */
export function getCharacterLimit(env: Env): number {
  return getEnvNumber(env, 'CHARACTER_LIMIT', 50000);
}

/**
 * Get the default page size from environment
 */
export function getDefaultPageSize(env: Env): number {
  return getEnvNumber(env, 'DEFAULT_PAGE_SIZE', 20);
}

/**
 * Get the maximum page size from environment
 */
export function getMaxPageSize(env: Env): number {
  return getEnvNumber(env, 'MAX_PAGE_SIZE', 100);
}
