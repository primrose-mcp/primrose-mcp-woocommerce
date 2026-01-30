/**
 * Settings, Payment, Shipping, Tax, Webhook, Report, System, and Data Tools
 *
 * MCP tools for WooCommerce store configuration and data operations.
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

const reportParamsSchema = z.object({
  period: z.enum(['week', 'month', 'last_month', 'year']).optional(),
  dateMin: z.string().optional().describe('Start date (ISO 8601)'),
  dateMax: z.string().optional().describe('End date (ISO 8601)'),
});

// =============================================================================
// Tool Definitions
// =============================================================================

export function getSettingsTools(client: WooCommerceClient) {
  return {
    // =========================================================================
    // Settings
    // =========================================================================
    list_setting_groups: {
      description: 'List all setting groups',
      schema: z.object({}),
      handler: async () => {
        const result = await client.listSettingGroups();
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    list_setting_options: {
      description: 'List options for a setting group',
      schema: z.object({ group: z.string().describe('Setting group ID') }),
      handler: async ({ group }: { group: string }) => {
        const result = await client.listSettingOptions(group);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_setting_option: {
      description: 'Get a single setting option',
      schema: z.object({
        group: z.string().describe('Setting group ID'),
        id: z.string().describe('Setting option ID'),
      }),
      handler: async ({ group, id }: { group: string; id: string }) => {
        const result = await client.getSettingOption(group, id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_setting_option: {
      description: 'Update a setting option',
      schema: z.object({
        group: z.string().describe('Setting group ID'),
        id: z.string().describe('Setting option ID'),
        value: z.string().describe('New value'),
      }),
      handler: async ({ group, id, value }: { group: string; id: string; value: string }) => {
        const result = await client.updateSettingOption(group, id, { value });
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Tax Rates
    // =========================================================================
    list_tax_rates: {
      description: 'List tax rates',
      schema: paginationSchema,
      handler: async (params: z.infer<typeof paginationSchema>) => {
        const result = await client.listTaxRates(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_tax_rate: {
      description: 'Get a single tax rate',
      schema: z.object({ id: z.number().describe('Tax rate ID') }),
      handler: async ({ id }: { id: number }) => {
        const result = await client.getTaxRate(id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_tax_rate: {
      description: 'Create a new tax rate',
      schema: z.object({
        country: z.string().optional().describe('Country code'),
        state: z.string().optional().describe('State code'),
        postcode: z.string().optional(),
        city: z.string().optional(),
        rate: z.string().optional().describe('Tax rate percentage'),
        name: z.string().optional().describe('Tax rate name'),
        priority: z.number().optional(),
        compound: z.boolean().optional(),
        shipping: z.boolean().optional().describe('Apply to shipping'),
        class: z.string().optional().describe('Tax class'),
      }),
      handler: async (params: Parameters<typeof client.createTaxRate>[0]) => {
        const result = await client.createTaxRate(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_tax_rate: {
      description: 'Update a tax rate',
      schema: z.object({
        id: z.number(),
        country: z.string().optional(),
        state: z.string().optional(),
        postcode: z.string().optional(),
        city: z.string().optional(),
        rate: z.string().optional(),
        name: z.string().optional(),
        priority: z.number().optional(),
        compound: z.boolean().optional(),
        shipping: z.boolean().optional(),
        class: z.string().optional(),
      }),
      handler: async ({ id, ...params }: { id: number }) => {
        const result = await client.updateTaxRate(id, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_tax_rate: {
      description: 'Delete a tax rate',
      schema: z.object({
        id: z.number(),
        force: z.boolean().optional(),
      }),
      handler: async ({ id, force }: { id: number; force?: boolean }) => {
        const result = await client.deleteTaxRate(id, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Tax Classes
    // =========================================================================
    list_tax_classes: {
      description: 'List tax classes',
      schema: z.object({}),
      handler: async () => {
        const result = await client.listTaxClasses();
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_tax_class: {
      description: 'Create a new tax class',
      schema: z.object({ name: z.string().describe('Tax class name') }),
      handler: async ({ name }: { name: string }) => {
        const result = await client.createTaxClass({ name });
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_tax_class: {
      description: 'Delete a tax class',
      schema: z.object({
        slug: z.string().describe('Tax class slug'),
        force: z.boolean().optional(),
      }),
      handler: async ({ slug, force }: { slug: string; force?: boolean }) => {
        const result = await client.deleteTaxClass(slug, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Shipping Zones
    // =========================================================================
    list_shipping_zones: {
      description: 'List shipping zones',
      schema: z.object({}),
      handler: async () => {
        const result = await client.listShippingZones();
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_shipping_zone: {
      description: 'Get a single shipping zone',
      schema: z.object({ id: z.number().describe('Shipping zone ID') }),
      handler: async ({ id }: { id: number }) => {
        const result = await client.getShippingZone(id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_shipping_zone: {
      description: 'Create a new shipping zone',
      schema: z.object({
        name: z.string().describe('Zone name'),
        order: z.number().optional(),
      }),
      handler: async (params: { name: string; order?: number }) => {
        const result = await client.createShippingZone(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_shipping_zone: {
      description: 'Update a shipping zone',
      schema: z.object({
        id: z.number(),
        name: z.string().optional(),
        order: z.number().optional(),
      }),
      handler: async ({ id, ...params }: { id: number; name?: string; order?: number }) => {
        const result = await client.updateShippingZone(id, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_shipping_zone: {
      description: 'Delete a shipping zone',
      schema: z.object({
        id: z.number(),
        force: z.boolean().optional(),
      }),
      handler: async ({ id, force }: { id: number; force?: boolean }) => {
        const result = await client.deleteShippingZone(id, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Shipping Zone Locations
    // =========================================================================
    get_shipping_zone_locations: {
      description: 'Get locations for a shipping zone',
      schema: z.object({ zoneId: z.number().describe('Shipping zone ID') }),
      handler: async ({ zoneId }: { zoneId: number }) => {
        const result = await client.getShippingZoneLocations(zoneId);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_shipping_zone_locations: {
      description: 'Update locations for a shipping zone',
      schema: z.object({
        zoneId: z.number().describe('Shipping zone ID'),
        locations: z.array(z.object({
          code: z.string().describe('Location code'),
          type: z.enum(['postcode', 'state', 'country', 'continent']),
        })),
      }),
      handler: async ({ zoneId, locations }: { zoneId: number; locations: Array<{ code: string; type: 'postcode' | 'state' | 'country' | 'continent' }> }) => {
        const result = await client.updateShippingZoneLocations(zoneId, locations);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Shipping Zone Methods
    // =========================================================================
    list_shipping_zone_methods: {
      description: 'List methods for a shipping zone',
      schema: z.object({ zoneId: z.number().describe('Shipping zone ID') }),
      handler: async ({ zoneId }: { zoneId: number }) => {
        const result = await client.listShippingZoneMethods(zoneId);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_shipping_zone_method: {
      description: 'Get a shipping zone method',
      schema: z.object({
        zoneId: z.number(),
        instanceId: z.number().describe('Method instance ID'),
      }),
      handler: async ({ zoneId, instanceId }: { zoneId: number; instanceId: number }) => {
        const result = await client.getShippingZoneMethod(zoneId, instanceId);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_shipping_zone_method: {
      description: 'Add a shipping method to a zone',
      schema: z.object({
        zoneId: z.number(),
        methodId: z.string().describe('Method ID (flat_rate, free_shipping, local_pickup)'),
        order: z.number().optional(),
        enabled: z.boolean().optional(),
      }),
      handler: async ({ zoneId, ...params }: { zoneId: number; methodId: string; order?: number; enabled?: boolean }) => {
        const result = await client.createShippingZoneMethod(zoneId, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_shipping_zone_method: {
      description: 'Update a shipping zone method',
      schema: z.object({
        zoneId: z.number(),
        instanceId: z.number(),
        order: z.number().optional(),
        enabled: z.boolean().optional(),
      }),
      handler: async ({ zoneId, instanceId, ...params }: { zoneId: number; instanceId: number; order?: number; enabled?: boolean }) => {
        const result = await client.updateShippingZoneMethod(zoneId, instanceId, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_shipping_zone_method: {
      description: 'Delete a shipping zone method',
      schema: z.object({
        zoneId: z.number(),
        instanceId: z.number(),
        force: z.boolean().optional(),
      }),
      handler: async ({ zoneId, instanceId, force }: { zoneId: number; instanceId: number; force?: boolean }) => {
        const result = await client.deleteShippingZoneMethod(zoneId, instanceId, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Shipping Methods
    // =========================================================================
    list_shipping_methods: {
      description: 'List available shipping methods',
      schema: z.object({}),
      handler: async () => {
        const result = await client.listShippingMethods();
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_shipping_method: {
      description: 'Get a shipping method',
      schema: z.object({ id: z.string().describe('Shipping method ID') }),
      handler: async ({ id }: { id: string }) => {
        const result = await client.getShippingMethod(id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Payment Gateways
    // =========================================================================
    list_payment_gateways: {
      description: 'List payment gateways',
      schema: z.object({}),
      handler: async () => {
        const result = await client.listPaymentGateways();
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_payment_gateway: {
      description: 'Get a payment gateway',
      schema: z.object({ id: z.string().describe('Payment gateway ID') }),
      handler: async ({ id }: { id: string }) => {
        const result = await client.getPaymentGateway(id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_payment_gateway: {
      description: 'Update a payment gateway',
      schema: z.object({
        id: z.string(),
        title: z.string().optional(),
        description: z.string().optional(),
        order: z.number().optional(),
        enabled: z.boolean().optional(),
      }),
      handler: async ({ id, ...params }: { id: string; title?: string; description?: string; order?: number; enabled?: boolean }) => {
        const result = await client.updatePaymentGateway(id, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Webhooks
    // =========================================================================
    list_webhooks: {
      description: 'List webhooks',
      schema: paginationSchema,
      handler: async (params: z.infer<typeof paginationSchema>) => {
        const result = await client.listWebhooks(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_webhook: {
      description: 'Get a webhook',
      schema: z.object({ id: z.number().describe('Webhook ID') }),
      handler: async ({ id }: { id: number }) => {
        const result = await client.getWebhook(id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    create_webhook: {
      description: 'Create a new webhook',
      schema: z.object({
        name: z.string().optional(),
        status: z.enum(['active', 'paused', 'disabled']).optional(),
        topic: z.string().describe('Webhook topic (e.g., order.created)'),
        deliveryUrl: z.string().describe('Webhook delivery URL'),
        secret: z.string().optional(),
      }),
      handler: async (params: Parameters<typeof client.createWebhook>[0]) => {
        const result = await client.createWebhook(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    update_webhook: {
      description: 'Update a webhook',
      schema: z.object({
        id: z.number(),
        name: z.string().optional(),
        status: z.enum(['active', 'paused', 'disabled']).optional(),
        topic: z.string().optional(),
        deliveryUrl: z.string().optional(),
        secret: z.string().optional(),
      }),
      handler: async ({ id, ...params }: { id: number }) => {
        const result = await client.updateWebhook(id, params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    delete_webhook: {
      description: 'Delete a webhook',
      schema: z.object({
        id: z.number(),
        force: z.boolean().optional(),
      }),
      handler: async ({ id, force }: { id: number; force?: boolean }) => {
        const result = await client.deleteWebhook(id, force);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Reports
    // =========================================================================
    list_reports: {
      description: 'List available reports',
      schema: z.object({}),
      handler: async () => {
        const result = await client.listReports();
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_sales_report: {
      description: 'Get sales report',
      schema: reportParamsSchema,
      handler: async (params: z.infer<typeof reportParamsSchema>) => {
        const result = await client.getSalesReport(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_top_sellers_report: {
      description: 'Get top sellers report',
      schema: reportParamsSchema,
      handler: async (params: z.infer<typeof reportParamsSchema>) => {
        const result = await client.getTopSellersReport(params);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // System Status
    // =========================================================================
    get_system_status: {
      description: 'Get system status information',
      schema: z.object({}),
      handler: async () => {
        const result = await client.getSystemStatus();
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    list_system_status_tools: {
      description: 'List available system status tools',
      schema: z.object({}),
      handler: async () => {
        const result = await client.listSystemStatusTools();
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    run_system_status_tool: {
      description: 'Run a system status tool',
      schema: z.object({ id: z.string().describe('Tool ID') }),
      handler: async ({ id }: { id: string }) => {
        const result = await client.runSystemStatusTool(id);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Data (Continents, Countries, Currencies)
    // =========================================================================
    list_continents: {
      description: 'List continents with countries',
      schema: z.object({}),
      handler: async () => {
        const result = await client.listContinents();
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_continent: {
      description: 'Get a continent by code',
      schema: z.object({ code: z.string().describe('Continent code (e.g., EU)') }),
      handler: async ({ code }: { code: string }) => {
        const result = await client.getContinent(code);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    list_countries: {
      description: 'List countries with states',
      schema: z.object({}),
      handler: async () => {
        const result = await client.listCountries();
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_country: {
      description: 'Get a country by code',
      schema: z.object({ code: z.string().describe('Country code (e.g., US)') }),
      handler: async ({ code }: { code: string }) => {
        const result = await client.getCountry(code);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    list_currencies: {
      description: 'List available currencies',
      schema: z.object({}),
      handler: async () => {
        const result = await client.listCurrencies();
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_currency: {
      description: 'Get a currency by code',
      schema: z.object({ code: z.string().describe('Currency code (e.g., USD)') }),
      handler: async ({ code }: { code: string }) => {
        const result = await client.getCurrency(code);
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    get_current_currency: {
      description: 'Get the store current currency',
      schema: z.object({}),
      handler: async () => {
        const result = await client.getCurrentCurrency();
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },

    // =========================================================================
    // Connection Test
    // =========================================================================
    test_connection: {
      description: 'Test the connection to WooCommerce',
      schema: z.object({}),
      handler: async () => {
        const result = await client.testConnection();
        return { content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }] };
      },
    },
  };
}
