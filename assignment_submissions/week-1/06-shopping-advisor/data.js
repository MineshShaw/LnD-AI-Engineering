export const products = [
  {
    id: 1,
    name: 'Lenovo IdeaPad',
    category: 'laptop',
    price: 45000,
    stock: 8,
    ram: '8GB',
  },
  {
    id: 2,
    name: 'ASUS Vivobook',
    category: 'laptop',
    price: 55000,
    stock: 5,
    ram: '16GB',
  },
  {
    id: 3,
    name: 'MacBook Air',
    category: 'laptop',
    price: 90000,
    stock: 3,
    ram: '16GB',
  },
  {
    id: 4,
    name: 'Dell Inspiron',
    category: 'laptop',
    price: 60000,
    stock: 0,
    ram: '16GB',
  },
  {
    id: 5,
    name: 'Logitech Mouse',
    category: 'accessories',
    price: 1500,
    stock: 20,
  },
  {
    id: 6,
    name: 'Mechanical Keyboard',
    category: 'accessories',
    price: 3500,
    stock: 12,
  },
];

function parseRamGB(ram) {
  if (typeof ram !== 'string') {
    return null;
  }

  const match = ram.match(/(\d+(?:\.\d+)?)\s*GB\b/i);
  if (!match) {
    return null;
  }

  const ramGB = Number(match[1]);
  return Number.isFinite(ramGB) ? ramGB : null;
}

export function searchProduct(productName) {
  const normalizedName =
    typeof productName === 'string' ? productName.trim().toLowerCase() : '';

  const exactMatch = products.find(
    (product) => product.name.toLowerCase() === normalizedName,
  );
  const substringMatches = exactMatch
    ? [exactMatch]
    : normalizedName
      ? products.filter((product) =>
          product.name.toLowerCase().includes(normalizedName),
        )
      : [];
  const match =
    exactMatch ?? (substringMatches.length === 1 ? substringMatches[0] : null);

  if (!match) {
    return {
      found: false,
      requestedName: productName,
      message: 'Product not found in store catalogue.',
    };
  }

  return {
    found: true,
    currency: 'INR',
    product: { ...match, inStock: match.stock > 0 },
  };
}

export function filterProducts({ category, maxPrice, minRamGB }) {
  const normalizedCategory =
    typeof category === 'string' ? category.trim().toLowerCase() : '';
  const matches = products.filter((product) => {
    if (product.category.trim().toLowerCase() !== normalizedCategory) {
      return false;
    }

    if (maxPrice !== undefined && product.price > maxPrice) {
      return false;
    }

    if (minRamGB !== undefined) {
      const ramGB = parseRamGB(product.ram);
      if (ramGB === null || ramGB < minRamGB) {
        return false;
      }
    }

    return true;
  });

  return matches.map((product) => ({
    ...product,
    inStock: product.stock > 0,
    stock: product.stock,
  }));
}

export function checkStock(productName) {
  const result = searchProduct(productName);
  if (!result.found) {
    return result;
  }

  const { name, stock } = result.product;
  return {
    found: true,
    productName: name,
    stock,
    inStock: stock > 0,
    status: stock > 0 ? 'in_stock' : 'out_of_stock',
  };
}

export function calculateBundleCost({ items, budget }) {
  if (
    budget !== undefined &&
    (typeof budget !== 'number' || !Number.isFinite(budget) || budget < 0)
  ) {
    throw new Error('budget must be a finite non-negative number.');
  }

  let allItemsAvailable = true;
  const lineItems = items.map(({ productName, quantity }) => {
    const result = searchProduct(productName);
    if (!result.found) {
      allItemsAvailable = false;
      return {
        found: false,
        productName,
        quantity,
        warning: 'Product not found in store catalogue.',
      };
    }

    const product = result.product;
    const stockSufficient = product.stock >= quantity;
    if (!stockSufficient) {
      allItemsAvailable = false;
    }

    return {
      found: true,
      productName: product.name,
      quantity,
      unitPrice: product.price,
      lineTotal: product.price * quantity,
      stock: product.stock,
      inStock: product.inStock,
      stockSufficient,
      ...(stockSufficient
        ? {}
        : {
            stockWarning: `Requested quantity ${quantity} exceeds available stock of ${product.stock}.`,
          }),
    };
  });
  const totalCost = lineItems.reduce(
    (total, item) => total + (item.lineTotal ?? 0),
    0,
  );

  const result = {
    lineItems,
    allItemsAvailable,
    totalCost,
    currency: 'INR',
  };

  if (budget !== undefined) {
    Object.assign(result, {
      withinBudget: totalCost <= budget,
      remainingBudget: budget - totalCost,
      exceedsBudgetBy: totalCost > budget ? totalCost - budget : 0,
    });
  }

  return result;
}
