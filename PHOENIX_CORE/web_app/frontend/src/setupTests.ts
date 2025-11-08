import '@testing-library/jest-dom';
// jest-dom adds custom jest matchers for asserting on DOM nodes.
import '@testing-library/jest-dom';

// Simple mock implementations for testing
const mockPerformance = {
  now: () => Date.now(),
  getEntriesByType: () => [],
  getEntriesByName: () => [],
};

const MockPerformanceObserver = class {
  observe() {}
  disconnect() {}
};

// Setup global mocks
Object.defineProperty(window, 'performance', {
  value: mockPerformance,
  writable: true,
});

Object.defineProperty(global, 'PerformanceObserver', {
  value: MockPerformanceObserver,
  writable: true,
});

// Mock IntersectionObserver (often needed for MUI components)
const MockIntersectionObserver = class {
  observe() {}
  disconnect() {}
  unobserve() {}
};

Object.defineProperty(global, 'IntersectionObserver', {
  value: MockIntersectionObserver,
  writable: true,
});

// Mock ResizeObserver (needed for some MUI components)
const MockResizeObserver = class {
  observe() {}
  disconnect() {}
  unobserve() {}
};

Object.defineProperty(global, 'ResizeObserver', {
  value: MockResizeObserver,
  writable: true,
});

// Setup fetch mock
Object.defineProperty(global, 'fetch', {
  value: () =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve({}),
    }),
  writable: true,
});

// Mock BroadcastChannel for tests (JSDOM does not implement it)
// BroadcastChannel mock that delivers messages to other channel instances with the same name
const __BC_REGISTRY: Record<string, Set<any>> = {};
class MockBroadcastChannel {
  name: string;
  onmessage: ((ev: any) => void) | null = null;
  constructor(name: string) {
    this.name = name;
    __BC_REGISTRY[name] = __BC_REGISTRY[name] || new Set();
    __BC_REGISTRY[name].add(this);
  }
  postMessage(msg: any) {
    const set = __BC_REGISTRY[this.name] || new Set();
    for (const ch of Array.from(set)) {
      if (ch.onmessage && ch !== this) {
        ch.onmessage({ data: msg });
      }
    }
  }
  close() {
    const set = __BC_REGISTRY[this.name];
    if (set) set.delete(this);
  }
}

Object.defineProperty(global, 'BroadcastChannel', {
  value: MockBroadcastChannel,
  writable: true,
});
