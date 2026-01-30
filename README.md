# WooCommerce MCP Server

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-blue)](https://primrose.dev/mcp/woocommerce)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A Model Context Protocol (MCP) server for WooCommerce, enabling AI assistants to manage products, orders, customers, and store settings for WordPress e-commerce sites.

## Features

- **Products** - Create and manage products, variations, and inventory
- **Orders** - Process and manage customer orders
- **Customers** - Manage customer accounts and information
- **Coupons** - Create and manage discount coupons
- **Settings** - Configure store settings

## Quick Start

### Recommended: Use Primrose SDK

The easiest way to use this MCP server is with the Primrose SDK:

```bash
npm install primrose-mcp
```

```typescript
import { PrimroseMCP } from 'primrose-mcp';

const primrose = new PrimroseMCP({
  apiKey: process.env.PRIMROSE_API_KEY,
});

const wooClient = primrose.getClient('woocommerce', {
  siteUrl: process.env.WOOCOMMERCE_SITE_URL,
  consumerKey: process.env.WOOCOMMERCE_CONSUMER_KEY,
  consumerSecret: process.env.WOOCOMMERCE_CONSUMER_SECRET,
});
```

## Manual Installation

### Prerequisites

- Node.js 18+
- Wrangler CLI (`npm install -g wrangler`)
- WooCommerce store with REST API enabled

### Setup

1. Clone and install dependencies:

```bash
git clone <repository-url>
cd primrose-mcp-woocommerce
npm install
```

2. Deploy to Cloudflare Workers:

```bash
npx wrangler deploy
```

## Configuration

### Required Headers

| Header | Description |
|--------|-------------|
| `X-WooCommerce-Site-URL` | Your WooCommerce store URL (e.g., https://mystore.com) |
| `X-WooCommerce-Consumer-Key` | WooCommerce REST API Consumer Key |
| `X-WooCommerce-Consumer-Secret` | WooCommerce REST API Consumer Secret |

### Example Request

```bash
curl -X POST https://your-worker.workers.dev/mcp \
  -H "Content-Type: application/json" \
  -H "X-WooCommerce-Site-URL: https://mystore.com" \
  -H "X-WooCommerce-Consumer-Key: ck_xxxxx" \
  -H "X-WooCommerce-Consumer-Secret: cs_xxxxx" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}'
```

## Available Tools

### Product Tools
- `woocommerce_list_products` - List all products
- `woocommerce_get_product` - Get product details
- `woocommerce_create_product` - Create a new product
- `woocommerce_update_product` - Update a product
- `woocommerce_delete_product` - Delete a product
- `woocommerce_list_product_variations` - List product variations
- `woocommerce_create_product_variation` - Create a variation
- `woocommerce_update_product_variation` - Update a variation
- `woocommerce_list_product_categories` - List product categories
- `woocommerce_list_product_tags` - List product tags

### Order Tools
- `woocommerce_list_orders` - List all orders
- `woocommerce_get_order` - Get order details
- `woocommerce_create_order` - Create a new order
- `woocommerce_update_order` - Update an order
- `woocommerce_delete_order` - Delete an order
- `woocommerce_list_order_notes` - List order notes
- `woocommerce_create_order_note` - Add a note to an order
- `woocommerce_list_refunds` - List order refunds
- `woocommerce_create_refund` - Process a refund

### Customer Tools
- `woocommerce_list_customers` - List all customers
- `woocommerce_get_customer` - Get customer details
- `woocommerce_create_customer` - Create a new customer
- `woocommerce_update_customer` - Update a customer
- `woocommerce_delete_customer` - Delete a customer

### Coupon Tools
- `woocommerce_list_coupons` - List all coupons
- `woocommerce_get_coupon` - Get coupon details
- `woocommerce_create_coupon` - Create a new coupon
- `woocommerce_update_coupon` - Update a coupon
- `woocommerce_delete_coupon` - Delete a coupon

### Settings Tools
- `woocommerce_list_settings` - List all settings groups
- `woocommerce_get_settings` - Get settings for a group
- `woocommerce_update_setting` - Update a setting
- `woocommerce_list_payment_gateways` - List payment gateways
- `woocommerce_list_shipping_zones` - List shipping zones
- `woocommerce_list_tax_classes` - List tax classes

## Development

```bash
# Install dependencies
npm install

# Run locally
npm run dev

# Type check
npm run typecheck

# Deploy
npm run deploy
```

## Related Resources

- [Primrose SDK Documentation](https://primrose.dev/docs)
- [WooCommerce REST API Documentation](https://woocommerce.github.io/woocommerce-rest-api-docs/)
- [WooCommerce Developer Resources](https://developer.woocommerce.com)
- [Model Context Protocol](https://modelcontextprotocol.io)
