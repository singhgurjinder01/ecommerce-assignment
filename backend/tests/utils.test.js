const {
  debounce,
  deepClone,
  groupBy,
  compose,
  retry,
  uniqueBy,
  calculateTotalRevenue,
  getTopCustomersBySpend,
  getFrequentlySoldProducts,
} = require('../src/utils/index');

describe('JavaScript Utility Functions', () => {
  describe('debounce', () => {
    jest.useFakeTimers();

    test('should delay function execution', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 100);

      debouncedFn();
      expect(mockFn).not.toHaveBeenCalled();

      jest.advanceTimersByTime(100);
      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    test('should cancel previous calls', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 100);

      debouncedFn();
      debouncedFn();
      debouncedFn();

      jest.advanceTimersByTime(100);
      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    test('should pass arguments correctly', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 100);

      debouncedFn('arg1', 'arg2');
      jest.advanceTimersByTime(100);

      expect(mockFn).toHaveBeenCalledWith('arg1', 'arg2');
    });
  });

  describe('deepClone', () => {
    test('should clone primitive values', () => {
      expect(deepClone(42)).toBe(42);
      expect(deepClone('hello')).toBe('hello');
      expect(deepClone(true)).toBe(true);
      expect(deepClone(null)).toBe(null);
      expect(deepClone(undefined)).toBe(undefined);
    });

    test('should clone arrays', () => {
      const original = [1, 2, [3, 4]];
      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned[2]).not.toBe(original[2]);
    });

    test('should clone objects', () => {
      const original = {
        name: 'John',
        age: 30,
        address: {
          city: 'New York',
          zip: '10001'
        }
      };
      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned.address).not.toBe(original.address);
    });

    test('should clone dates', () => {
      const original = new Date('2023-01-01');
      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned instanceof Date).toBe(true);
    });
  });

  describe('groupBy', () => {
    const data = [
      { name: 'John', category: 'A', age: 25 },
      { name: 'Jane', category: 'B', age: 30 },
      { name: 'Bob', category: 'A', age: 35 },
      { name: 'Alice', category: 'B', age: 28 }
    ];

    test('should group by string key', () => {
      const result = groupBy(data, 'category');

      expect(result).toEqual({
        A: [
          { name: 'John', category: 'A', age: 25 },
          { name: 'Bob', category: 'A', age: 35 }
        ],
        B: [
          { name: 'Jane', category: 'B', age: 30 },
          { name: 'Alice', category: 'B', age: 28 }
        ]
      });
    });

    test('should group by function', () => {
      const result = groupBy(data, (item) => item.age >= 30 ? 'senior' : 'junior');

      expect(result.junior).toHaveLength(2);
      expect(result.senior).toHaveLength(2);
    });
  });

  describe('compose', () => {
    test('should compose functions correctly', () => {
      const add1 = (x) => x + 1;
      const multiply2 = (x) => x * 2;
      const subtract3 = (x) => x - 3;

      const composed = compose(subtract3, multiply2, add1);
      const result = composed(5); // ((5 + 1) * 2) - 3 = 9

      expect(result).toBe(9);
    });

    test('should work with single function', () => {
      const double = (x) => x * 2;
      const composed = compose(double);

      expect(composed(5)).toBe(10);
    });
  });

  describe('retry', () => {
    test('should succeed on first attempt', async () => {
      const successFn = jest.fn().mockResolvedValue('success');
      const result = await retry(successFn, 3, 1);

      expect(result).toBe('success');
      expect(successFn).toHaveBeenCalledTimes(1);
    });

    test.skip('should retry on failure and eventually succeed', async () => {
      const mockFn = jest.fn()
        .mockRejectedValueOnce(new Error('fail1'))
        .mockRejectedValueOnce(new Error('fail2'))
        .mockResolvedValue('success');

      const result = await retry(mockFn, 3, 1);

      expect(result).toBe('success');
      expect(mockFn).toHaveBeenCalledTimes(3);
    });

    test.skip('should throw error after max attempts', async () => {
      const failFn = jest.fn().mockRejectedValue(new Error('always fails'));

      await expect(retry(failFn, 2, 1)).rejects.toThrow('always fails');
      expect(failFn).toHaveBeenCalledTimes(2);
    });
  });

  describe('uniqueBy', () => {
    const data = [
      { id: 1, name: 'John' },
      { id: 2, name: 'Jane' },
      { id: 1, name: 'John Doe' },
      { id: 3, name: 'Bob' }
    ];

    test('should remove duplicates by key', () => {
      const result = uniqueBy(data, 'id');

      expect(result).toHaveLength(3);
      expect(result.map(item => item.id)).toEqual([1, 2, 3]);
      expect(result[0].name).toBe('John'); // First occurrence kept
    });

    test('should work with function key', () => {
      const result = uniqueBy(data, (item) => item.name.split(' ')[0]);

      expect(result).toHaveLength(3);
      expect(result.map(item => item.name.split(' ')[0])).toEqual(['John', 'Jane', 'Bob']);
    });
  });

  describe('calculateTotalRevenue', () => {
    const orders = [
      {
        items: [
          { quantity: 2, unitPrice: 10.00 },
          { quantity: 1, unitPrice: 15.00 }
        ]
      },
      {
        items: [
          { quantity: 3, unitPrice: 5.00 }
        ]
      }
    ];

    test('should calculate total revenue correctly', () => {
      const result = calculateTotalRevenue(orders);
      // (2 * 10) + (1 * 15) + (3 * 5) = 20 + 15 + 15 = 50
      expect(result).toBe(50);
    });

    test('should handle empty orders', () => {
      expect(calculateTotalRevenue([])).toBe(0);
    });
  });

  describe('getTopCustomersBySpend', () => {
    const orders = [
      {
        user: 'user1',
        items: [{ quantity: 2, unitPrice: 10.00 }]
      },
      {
        user: 'user2',
        items: [{ quantity: 1, unitPrice: 30.00 }]
      },
      {
        user: 'user1',
        items: [{ quantity: 1, unitPrice: 5.00 }]
      }
    ];

    test('should return top customers by spend', () => {
      const result = getTopCustomersBySpend(orders, 2);

      expect(result).toHaveLength(2);
      expect(result[0].userId).toBe('user2');
      expect(result[0].totalSpent).toBe(30);
      expect(result[1].userId).toBe('user1');
      expect(result[1].totalSpent).toBe(25);
    });
  });

  describe('getFrequentlySoldProducts', () => {
    const orders = [
      {
        items: [
          { product: 'prod1', quantity: 2, unitPrice: 10.00 },
          { product: 'prod2', quantity: 1, unitPrice: 15.00 }
        ]
      },
      {
        items: [
          { product: 'prod1', quantity: 3, unitPrice: 10.00 }
        ]
      }
    ];

    test('should return frequently sold products', () => {
      const result = getFrequentlySoldProducts(orders, 2);

      expect(result).toHaveLength(2);
      expect(result[0].productId).toBe('prod1');
      expect(result[0].totalQuantity).toBe(5);
      expect(result[1].productId).toBe('prod2');
      expect(result[1].totalQuantity).toBe(1);
    });
  });
});