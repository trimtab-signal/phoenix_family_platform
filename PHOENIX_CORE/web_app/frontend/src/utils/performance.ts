import React from 'react';

// Performance monitoring utilities for the Family Platform
interface PerformanceMetrics {
  loadTime: number;
  renderTime: number;
  componentName: string;
  timestamp: number;
}

// Extended performance entry interfaces
interface PerformanceEventTiming extends PerformanceEntry {
  processingStart: number;
}

interface LayoutShiftEntry extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics[] = [];
  private observers: PerformanceObserver[] = [];

  constructor() {
    this.initPerformanceObserver();
  }

  private initPerformanceObserver() {
    if ('PerformanceObserver' in window) {
      // Monitor largest contentful paint (LCP)
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        console.log('LCP:', lastEntry.startTime);
      });
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      this.observers.push(lcpObserver);

      // Monitor first input delay (FID)
      const fidObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const eventEntry = entry as PerformanceEventTiming;
          if (eventEntry.processingStart) {
            console.log(
              'FID:',
              eventEntry.processingStart - eventEntry.startTime
            );
          }
        }
      });
      fidObserver.observe({ entryTypes: ['first-input'] });
      this.observers.push(fidObserver);

      // Monitor cumulative layout shift (CLS)
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const layoutEntry = entry as LayoutShiftEntry;
          if (!layoutEntry.hadRecentInput) {
            clsValue += layoutEntry.value;
            console.log('CLS:', clsValue);
          }
        }
      });
      clsObserver.observe({ entryTypes: ['layout-shift'] });
      this.observers.push(clsObserver);
    }
  }

  // Record component load time
  recordComponentLoad(componentName: string, startTime: number) {
    const endTime = performance.now();
    const loadTime = endTime - startTime;

    const metric: PerformanceMetrics = {
      loadTime,
      renderTime: 0,
      componentName,
      timestamp: Date.now(),
    };

    this.metrics.push(metric);

    if (process.env.NODE_ENV === 'development') {
      console.log(`📊 ${componentName} loaded in ${loadTime.toFixed(2)}ms`);
    }
  }

  // Get performance report
  getPerformanceReport() {
    return {
      metrics: this.metrics,
      averageLoadTime: this.getAverageLoadTime(),
      slowestComponents: this.getSlowestComponents(),
      webVitals: this.getWebVitals(),
    };
  }

  // Clear recorded metrics - useful for tests
  clearMetrics() {
    this.metrics = [];
  }

  // Add a metric directly (useful for tests)
  addMetric(metric: PerformanceMetrics) {
    this.metrics.push(metric);
  }

  private getAverageLoadTime() {
    if (this.metrics.length === 0) return 0;
    const total = this.metrics.reduce(
      (sum, metric) => sum + metric.loadTime,
      0
    );
    return total / this.metrics.length;
  }

  private getSlowestComponents() {
    return this.metrics.sort((a, b) => b.loadTime - a.loadTime).slice(0, 5);
  }

  private getWebVitals() {
    const navigationEntries = performance.getEntriesByType('navigation');
    const navigation = navigationEntries[0] as PerformanceNavigationTiming;

    // Handle case where navigation timing is not available (e.g., in tests)
    if (!navigation) {
      return {
        ttfb: 0,
        fcp: this.getFirstContentfulPaint(),
        domContentLoaded: 0,
        loadComplete: 0,
      };
    }

    return {
      ttfb: navigation.responseStart - navigation.requestStart, // Time to First Byte
      fcp: this.getFirstContentfulPaint(), // First Contentful Paint
      domContentLoaded:
        navigation.domContentLoadedEventEnd -
        navigation.domContentLoadedEventStart,
      loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
    };
  }

  private getFirstContentfulPaint() {
    const fcpEntry = performance.getEntriesByName('first-contentful-paint')[0];
    return fcpEntry ? fcpEntry.startTime : 0;
  }

  // Clean up observers
  disconnect() {
    this.observers.forEach((observer) => observer.disconnect());
    this.observers = [];
  }
}

// Create singleton instance
export const performanceMonitor = new PerformanceMonitor();

// React Hook for component performance tracking
export const usePerformanceTracking = (componentName: string) => {
  const startTime = performance.now();

  React.useEffect(() => {
    performanceMonitor.recordComponentLoad(componentName, startTime);
  }, [componentName, startTime]);
};

// Higher-order component for performance tracking
export const withPerformanceTracking = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  componentName?: string
) => {
  const WithPerformanceTracking: React.FC<P> = (props) => {
    const displayName =
      componentName || WrappedComponent.displayName || WrappedComponent.name;
    usePerformanceTracking(displayName);

    return React.createElement(WrappedComponent, props);
  };

  WithPerformanceTracking.displayName = `withPerformanceTracking(${WrappedComponent.displayName || WrappedComponent.name})`;

  return WithPerformanceTracking;
};

// Export for global access in development
if (process.env.NODE_ENV === 'development') {
  (window as any).performanceMonitor = performanceMonitor;
}
