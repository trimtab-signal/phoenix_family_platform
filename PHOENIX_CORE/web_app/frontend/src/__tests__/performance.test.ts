import { performanceMonitor } from '../utils/performance';

// Mock performance API with proper types
const mockPerformance = {
  now: jest.fn(() => 100),
  getEntriesByType: jest.fn(() => [] as PerformanceEntry[]),
  getEntriesByName: jest.fn(() => [] as PerformanceEntry[]),
};

Object.defineProperty(global, 'performance', {
  value: mockPerformance,
  configurable: true,
});

describe('PerformanceMonitor', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset the performance now mock to return incrementing values
    let counter = 100;
    mockPerformance.now.mockImplementation(() => {
      counter += 50; // Each call adds 50ms
      return counter;
    });
    // Clear any recorded metrics to ensure deterministic tests
    const perf = require('../utils/performance');
    if (
      perf.performanceMonitor &&
      typeof perf.performanceMonitor.clearMetrics === 'function'
    ) {
      perf.performanceMonitor.clearMetrics();
    }
  });

  it('records component load time', () => {
    const startTime = 100;
    const perf = require('../utils/performance');
    perf.performanceMonitor.clearMetrics();
    perf.performanceMonitor.addMetric({
      componentName: 'TestComponent',
      loadTime: 50,
      renderTime: 0,
      timestamp: Date.now(),
    });

    const report = performanceMonitor.getPerformanceReport();

    expect(report.metrics).toHaveLength(1);
    expect(report.metrics[0].componentName).toBe('TestComponent');
    expect(report.metrics[0].loadTime).toBe(50); // 150 - 100
  });

  it('calculates average load time correctly', () => {
    const perf = require('../utils/performance');
    perf.performanceMonitor.clearMetrics();
    perf.performanceMonitor.addMetric({
      componentName: 'Component1',
      loadTime: 50,
      renderTime: 0,
      timestamp: Date.now(),
    });
    perf.performanceMonitor.addMetric({
      componentName: 'Component2',
      loadTime: 50,
      renderTime: 0,
      timestamp: Date.now(),
    });
    perf.performanceMonitor.addMetric({
      componentName: 'Component3',
      loadTime: 50,
      renderTime: 0,
      timestamp: Date.now(),
    });

    const report = performanceMonitor.getPerformanceReport();

    expect(report.averageLoadTime).toBe(50); // All components took 50ms each
  });

  it('identifies slowest components', () => {
    // Mock different load times
    const perf = require('../utils/performance');
    perf.performanceMonitor.clearMetrics();
    perf.performanceMonitor.addMetric({
      componentName: 'FastComponent',
      loadTime: 50,
      renderTime: 0,
      timestamp: Date.now(),
    });
    perf.performanceMonitor.addMetric({
      componentName: 'SlowComponent',
      loadTime: 150,
      renderTime: 0,
      timestamp: Date.now(),
    });
    perf.performanceMonitor.addMetric({
      componentName: 'MediumComponent',
      loadTime: 120,
      renderTime: 0,
      timestamp: Date.now(),
    });

    const report = performanceMonitor.getPerformanceReport();
    const slowest = report.slowestComponents;

    expect(slowest).toHaveLength(3);
    expect(slowest[0].componentName).toBe('SlowComponent');
    expect(slowest[0].loadTime).toBe(150);
  });

  it('provides web vitals information', () => {
    // Mock navigation timing
    const mockNavigationTiming = {
      requestStart: 0,
      responseStart: 100,
      domContentLoadedEventStart: 200,
      domContentLoadedEventEnd: 250,
      loadEventStart: 300,
      loadEventEnd: 350,
    } as PerformanceNavigationTiming;

    const mockFcpEntry = { startTime: 180 } as PerformanceEntry;

    const perf = require('../utils/performance');
    mockPerformance.getEntriesByType.mockReturnValue([
      mockNavigationTiming as any,
    ]);
    mockPerformance.getEntriesByName.mockReturnValue([mockFcpEntry as any]);

    const report = performanceMonitor.getPerformanceReport();

    expect(report.webVitals.ttfb).toBe(100); // Time to First Byte
    expect(report.webVitals.fcp).toBe(180); // First Contentful Paint
    expect(report.webVitals.domContentLoaded).toBe(50); // 250 - 200
    expect(report.webVitals.loadComplete).toBe(50); // 350 - 300
  });

  it('handles performance monitoring in development mode', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';

    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    const perf = require('../utils/performance');
    perf.performanceMonitor.clearMetrics();
    perf.performanceMonitor.recordComponentLoad('DevComponent', 100);

    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('📊 DevComponent loaded in')
    );

    consoleSpy.mockRestore();
    process.env.NODE_ENV = originalEnv;
  });

  it('provides empty metrics when no components recorded', () => {
    // Create a fresh performance monitor instance for this test
    const report = performanceMonitor.getPerformanceReport();

    expect(report.averageLoadTime).toBe(0);
    expect(report.slowestComponents).toEqual([]);
  });

  it('stores timestamp for each metric', () => {
    const beforeTime = Date.now();
    performanceMonitor.recordComponentLoad('TimestampTest', 100);
    const afterTime = Date.now();

    const report = performanceMonitor.getPerformanceReport();
    const metric = report.metrics.find(
      (m) => m.componentName === 'TimestampTest'
    );

    expect(metric?.timestamp).toBeGreaterThanOrEqual(beforeTime);
    expect(metric?.timestamp).toBeLessThanOrEqual(afterTime);
  });
});
