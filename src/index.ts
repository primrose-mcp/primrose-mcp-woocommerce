/**
 * WooCommerce MCP Server - Main Entry Point
 *
 * This file sets up the MCP server using Cloudflare's Agents SDK.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials (site URL, consumer key, consumer secret) are parsed from
 * request headers, allowing a single server deployment to serve multiple stores.
 *
 * Required Headers:
 * - X-WooCommerce-Site-URL: WooCommerce store URL
 * - X-WooCommerce-Consumer-Key: REST API Consumer Key
 * - X-WooCommerce-Consumer-Secret: REST API Consumer Secret
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createWooCommerceClient } from './client.js';
import { getProductTools } from './tools/products.js';
import { getOrderTools } from './tools/orders.js';
import { getCustomerTools } from './tools/customers.js';
import { getCouponTools } from './tools/coupons.js';
import { getSettingsTools } from './tools/settings.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'primrose-mcp-woocommerce';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

export class WooCommerceMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with WooCommerce headers instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server (Recommended - no Durable Objects needed)
// =============================================================================

/**
 * Creates a stateless MCP server instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides credentials via headers, allowing
 * a single server deployment to serve multiple WooCommerce stores.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Create client with tenant-specific credentials
  const client = createWooCommerceClient(credentials);

  // Get all tool definitions
  const productTools = getProductTools(client);
  const orderTools = getOrderTools(client);
  const customerTools = getCustomerTools(client);
  const couponTools = getCouponTools(client);
  const settingsTools = getSettingsTools(client);

  // Register all tools
  const allTools = {
    ...productTools,
    ...orderTools,
    ...customerTools,
    ...couponTools,
    ...settingsTools,
  };

  for (const [name, tool] of Object.entries(allTools)) {
    // MCP SDK expects the raw Zod shape, not the ZodObject wrapper
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const schema = (tool.schema as any).shape ?? tool.schema;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    server.tool(name, tool.description, schema, tool.handler as any);
  }

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  /**
   * Main fetch handler for the Worker
   */
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // ==========================================================================
    // Stateless MCP with Streamable HTTP (Recommended for multi-tenant)
    // ==========================================================================
    if (url.pathname === '/mcp' && request.method === 'POST') {
      // Parse tenant credentials from request headers
      const credentials = parseTenantCredentials(request);

      // Validate credentials are present
      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: [
              'X-WooCommerce-Site-URL',
              'X-WooCommerce-Consumer-Key',
              'X-WooCommerce-Consumer-Secret',
            ],
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      // Create server with tenant-specific credentials
      const server = createStatelessServer(credentials);

      // Import and use createMcpHandler for streamable HTTP
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint for legacy clients
    if (url.pathname === '/sse') {
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Multi-tenant WooCommerce MCP Server',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass tenant credentials via request headers',
          required_headers: {
            'X-WooCommerce-Site-URL': 'WooCommerce store URL (e.g., https://mystore.com)',
            'X-WooCommerce-Consumer-Key': 'REST API Consumer Key',
            'X-WooCommerce-Consumer-Secret': 'REST API Consumer Secret',
          },
        },
        tools: {
          products: [
            'list_products', 'get_product', 'create_product', 'update_product', 'delete_product',
            'list_variations', 'get_variation', 'create_variation', 'update_variation', 'delete_variation',
            'list_categories', 'get_category', 'create_category', 'update_category', 'delete_category',
            'list_tags', 'get_tag', 'create_tag', 'update_tag', 'delete_tag',
            'list_attributes', 'get_attribute', 'create_attribute', 'update_attribute', 'delete_attribute',
            'list_attribute_terms', 'get_attribute_term', 'create_attribute_term', 'update_attribute_term', 'delete_attribute_term',
            'list_reviews', 'get_review', 'create_review', 'update_review', 'delete_review',
            'list_shipping_classes', 'get_shipping_class', 'create_shipping_class', 'update_shipping_class', 'delete_shipping_class',
          ],
          orders: [
            'list_orders', 'get_order', 'create_order', 'update_order', 'delete_order',
            'list_order_notes', 'get_order_note', 'create_order_note', 'delete_order_note',
            'list_refunds', 'get_refund', 'create_refund', 'delete_refund',
          ],
          customers: [
            'list_customers', 'get_customer', 'create_customer', 'update_customer', 'delete_customer',
            'get_customer_downloads',
          ],
          coupons: [
            'list_coupons', 'get_coupon', 'create_coupon', 'update_coupon', 'delete_coupon',
          ],
          settings: [
            'list_setting_groups', 'list_setting_options', 'get_setting_option', 'update_setting_option',
          ],
          taxes: [
            'list_tax_rates', 'get_tax_rate', 'create_tax_rate', 'update_tax_rate', 'delete_tax_rate',
            'list_tax_classes', 'create_tax_class', 'delete_tax_class',
          ],
          shipping: [
            'list_shipping_zones', 'get_shipping_zone', 'create_shipping_zone', 'update_shipping_zone', 'delete_shipping_zone',
            'get_shipping_zone_locations', 'update_shipping_zone_locations',
            'list_shipping_zone_methods', 'get_shipping_zone_method', 'create_shipping_zone_method', 'update_shipping_zone_method', 'delete_shipping_zone_method',
            'list_shipping_methods', 'get_shipping_method',
          ],
          payments: [
            'list_payment_gateways', 'get_payment_gateway', 'update_payment_gateway',
          ],
          webhooks: [
            'list_webhooks', 'get_webhook', 'create_webhook', 'update_webhook', 'delete_webhook',
          ],
          reports: [
            'list_reports', 'get_sales_report', 'get_top_sellers_report',
          ],
          system: [
            'get_system_status', 'list_system_status_tools', 'run_system_status_tool',
            'test_connection',
          ],
          data: [
            'list_continents', 'get_continent', 'list_countries', 'get_country',
            'list_currencies', 'get_currency', 'get_current_currency',
          ],
        },
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};
