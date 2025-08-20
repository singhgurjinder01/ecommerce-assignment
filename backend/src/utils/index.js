// Utility functions for JavaScript fundamentals

// Debounce function
const debounce = (func, delay) => {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
};

// Deep clone function
const deepClone = (obj) => {
  if (obj === null || typeof obj !== "object") {
    return obj;
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime());
  }

  if (obj instanceof Array) {
    return obj.map((item) => deepClone(item));
  }

  if (typeof obj === "object") {
    const clonedObj = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
};

// Group by function
const groupBy = (array, key) => {
  return array.reduce((result, item) => {
    const group = typeof key === "function" ? key(item) : item[key];
    if (!result[group]) {
      result[group] = [];
    }
    result[group].push(item);
    return result;
  }, {});
};

// Compose function
const compose = (...functions) => {
  return (arg) => {
    return functions.reduceRight((acc, fn) => fn(acc), arg);
  };
};

// Retry function
const retry = async (fn, maxAttempts = 3, delay = 1000) => {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxAttempts) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};

// Unique by function
const uniqueBy = (array, key) => {
  const seen = new Set();
  return array.filter((item) => {
    const keyValue = typeof key === "function" ? key(item) : item[key];
    if (seen.has(keyValue)) {
      return false;
    }
    seen.add(keyValue);
    return true;
  });
};

// Array processing exercises

// Calculate total revenue from orders
const calculateTotalRevenue = (orders) => {
  return orders.reduce((total, order) => {
    return (
      total +
      order.items.reduce((orderTotal, item) => {
        return orderTotal + item.quantity * item.unitPrice;
      }, 0)
    );
  }, 0);
};

// Get top customers by spend
const getTopCustomersBySpend = (orders, limit = 10) => {
  const customerSpending = groupBy(orders, "user");

  const customerTotals = Object.entries(customerSpending).map(
    ([userId, userOrders]) => ({
      userId,
      totalSpent: calculateTotalRevenue(userOrders),
      orderCount: userOrders.length,
    })
  );

  return customerTotals
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, limit);
};

// Get frequently sold products
const getFrequentlySoldProducts = (orders, limit = 10) => {
  const productSales = {};

  orders.forEach((order) => {
    order.items.forEach((item) => {
      if (!productSales[item.product]) {
        productSales[item.product] = {
          productId: item.product,
          totalQuantity: 0,
          totalRevenue: 0,
          orderCount: 0,
        };
      }

      productSales[item.product].totalQuantity += item.quantity;
      productSales[item.product].totalRevenue += item.quantity * item.unitPrice;
      productSales[item.product].orderCount += 1;
    });
  });

  return Object.values(productSales)
    .sort((a, b) => b.totalQuantity - a.totalQuantity)
    .slice(0, limit);
};

module.exports = {
  debounce,
  deepClone,
  groupBy,
  compose,
  retry,
  uniqueBy,
  calculateTotalRevenue,
  getTopCustomersBySpend,
  getFrequentlySoldProducts,
};
