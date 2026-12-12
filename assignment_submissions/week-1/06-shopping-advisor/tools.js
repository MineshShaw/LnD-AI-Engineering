import 'dotenv/config';
import { tool } from 'langchain';
import { TavilySearch } from '@langchain/tavily';
import { z } from 'zod';
import {
  calculateBundleCost,
  checkStock,
  filterProducts,
  searchProduct,
} from './data.js';

if (!process.env.TAVILY_API_KEY) {
  throw new Error('Missing required environment variable: TAVILY_API_KEY');
}

function logToolCall(name, args) {
  console.log(`[${name}] Arguments: ${JSON.stringify(args)}`);
}

export const searchProductTool = tool(
  async ({ productName }) => {
    logToolCall('search_product', { productName });
    return JSON.stringify(searchProduct(productName));
  },
  {
    name: 'search_product',
    description: 'Looks up an exact or unambiguous product name in the store catalogue.',
    schema: z.object({
      productName: z
        .string()
        .trim()
        .min(1)
        .describe('Name of the product to look up in the store catalogue.'),
    }),
  },
);

export const filterProductsTool = tool(
  async ({ category, maxPrice, minRamGB }) => {
    logToolCall('filter_products', { category, maxPrice, minRamGB });
    return JSON.stringify(filterProducts({ category, maxPrice, minRamGB }));
  },
  {
    name: 'filter_products',
    description:
      'Filters internal catalogue products by category and optional inclusive maximum INR price and minimum RAM.',
    schema: z.object({
      category: z
        .string()
        .trim()
        .min(1)
        .describe('Product category, e.g., laptop or accessories.'),
      maxPrice: z
        .number()
        .min(0)
        .optional()
        .describe('Optional inclusive maximum price in INR.'),
      minRamGB: z
        .number()
        .int()
        .min(1)
        .optional()
        .describe('Optional minimum RAM in GB.'),
    }),
  },
);

export const checkStockTool = tool(
  async ({ productName }) => {
    logToolCall('check_stock', { productName });
    return JSON.stringify(checkStock(productName));
  },
  {
    name: 'check_stock',
    description: 'Checks availability and stock count for a catalogue product.',
    schema: z.object({
      productName: z
        .string()
        .trim()
        .min(1)
        .describe('Name of the product to check availability and stock count for.'),
    }),
  },
);

export const calculateBundleCostTool = tool(
  async ({ items, budget }) => {
    logToolCall('calculate_bundle_cost', { items, budget });
    return JSON.stringify(calculateBundleCost({ items, budget }));
  },
  {
    name: 'calculate_bundle_cost',
    description:
      'Calculates deterministic INR bundle totals, checks requested quantities against stock, and optionally compares the total with a budget.',
    schema: z.object({
      items: z
        .array(
          z.object({
            productName: z.string().trim().min(1),
            quantity: z.number().int().min(1),
          }),
        )
        .min(1)
        .describe('Selected store products and positive integer quantities.'),
      budget: z
        .number()
        .min(0)
        .optional()
        .describe('Optional total budget in INR.'),
    }),
  },
);

export const tavilySearchTool = new TavilySearch({
  maxResults: 5,
  topic: 'general',
  searchDepth: 'basic',
});

export const shoppingTools = [
  searchProductTool,
  filterProductsTool,
  checkStockTool,
  calculateBundleCostTool,
  tavilySearchTool,
];
