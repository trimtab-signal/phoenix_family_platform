import { useEffect, useState } from 'react';

interface PWAInstallPrompt {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface PWAState {
  isInstallable: boolean;
  isInstalled: boolean;
  isOnline: boolean;
  installPrompt: PWAInstallPrompt | null;
  serviceWorkerRegistration: ServiceWorkerRegistration | null;
}

export const usePWA = () => {
  const [pwaState, setPWAState] = useState<PWAState>({
    isInstallable: false,
    isInstalled: false,
    isOnline: navigator.onLine,
    installPrompt: null,
    serviceWorkerRegistration: null,
  });

  // Check if app is installed
  const checkIfInstalled = () => {
    const isInstalled =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone ||
      document.referrer.includes('android-app://');

    setPWAState((prev) => ({ ...prev, isInstalled }));
    return isInstalled;
  };

  // Register service worker
  const registerServiceWorker = async () => {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('✅ Service Worker registered:', registration);

        setPWAState((prev) => ({
          ...prev,
          serviceWorkerRegistration: registration,
        }));

        // Handle updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (
                newWorker.state === 'installed' &&
                navigator.serviceWorker.controller
              ) {
                console.log('🔄 New service worker available');
                // Notify user about update
                if (
                  window.confirm('New version available! Reload to update?')
                ) {
                  window.location.reload();
                }
              }
            });
          }
        });

        return registration;
      } catch (error) {
        console.error('❌ Service Worker registration failed:', error);
        return null;
      }
    }
    return null;
  };

  // Install PWA
  const installPWA = async () => {
    if (pwaState.installPrompt) {
      try {
        await pwaState.installPrompt.prompt();
        const choiceResult = await pwaState.installPrompt.userChoice;

        if (choiceResult.outcome === 'accepted') {
          console.log('✅ PWA installation accepted');
          setPWAState((prev) => ({
            ...prev,
            isInstalled: true,
            installPrompt: null,
          }));
        } else {
          console.log('❌ PWA installation dismissed');
        }
      } catch (error) {
        console.error('❌ PWA installation failed:', error);
      }
    }
  };

  // Request notification permission
  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      console.log('📢 Notification permission:', permission);
      return permission === 'granted';
    }
    return false;
  };

  // Subscribe to push notifications
  const subscribeToPushNotifications = async () => {
    if (pwaState.serviceWorkerRegistration && 'PushManager' in window) {
      try {
        const subscription =
          await pwaState.serviceWorkerRegistration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(
              'BEl62iUYgUivxIkv69yViEuiBIa40HI4Y1-rsVm2-aO_Q2nUTBKM9EaQQVpEJ_g9hbz8G-Y5z7-xaOr6B8-0Eg' // Replace with your VAPID public key
            ),
          });

        console.log('📱 Push subscription:', subscription);
        return subscription;
      } catch (error) {
        console.error('❌ Push subscription failed:', error);
        return null;
      }
    }
    return null;
  };

  // Enable background sync
  const enableBackgroundSync = async (tag: string) => {
    if (
      pwaState.serviceWorkerRegistration &&
      'sync' in window.ServiceWorkerRegistration.prototype
    ) {
      try {
        const registration = pwaState.serviceWorkerRegistration as any;
        await registration.sync.register(tag);
        console.log(`🔄 Background sync registered: ${tag}`);
        return true;
      } catch (error) {
        console.error(`❌ Background sync failed: ${tag}`, error);
        return false;
      }
    }
    return false;
  };

  // Share content using Web Share API
  const shareContent = async (data: {
    title?: string;
    text?: string;
    url?: string;
  }) => {
    if (navigator.share) {
      try {
        await navigator.share(data);
        console.log('📤 Content shared successfully');
        return true;
      } catch (error) {
        console.error('❌ Sharing failed:', error);
        return false;
      }
    } else {
      // Fallback: copy to clipboard
      try {
        const text =
          `${data.title || ''}\n${data.text || ''}\n${data.url || ''}`.trim();
        await navigator.clipboard.writeText(text);
        console.log('📋 Content copied to clipboard');
        return true;
      } catch (error) {
        console.error('❌ Clipboard copy failed:', error);
        return false;
      }
    }
  };

  // Check device capabilities
  const getDeviceCapabilities = () => {
    return {
      hasServiceWorker: 'serviceWorker' in navigator,
      hasPushManager: 'PushManager' in window,
      hasNotifications: 'Notification' in window,
      hasBackgroundSync:
        'serviceWorker' in navigator &&
        'sync' in window.ServiceWorkerRegistration.prototype,
      hasWebShare: 'share' in navigator,
      hasClipboard: 'clipboard' in navigator,
      isStandalone: window.matchMedia('(display-mode: standalone)').matches,
      isMobile:
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        ),
    };
  };

  useEffect(() => {
    // Register service worker on mount
    registerServiceWorker();

    // Check if already installed
    checkIfInstalled();

    // Listen for install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      console.log('💾 PWA install prompt available');
      setPWAState((prev) => ({
        ...prev,
        isInstallable: true,
        installPrompt: e as any,
      }));
    };

    // Listen for app installed
    const handleAppInstalled = () => {
      console.log('✅ PWA installed successfully');
      setPWAState((prev) => ({
        ...prev,
        isInstalled: true,
        isInstallable: false,
        installPrompt: null,
      }));
    };

    // Listen for online/offline status
    const handleOnline = () => {
      console.log('🟢 App is online');
      setPWAState((prev) => ({ ...prev, isOnline: true }));
    };

    const handleOffline = () => {
      console.log('🔴 App is offline');
      setPWAState((prev) => ({ ...prev, isOnline: false }));
    };

    // Add event listeners
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Cleanup
    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      );
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return {
    ...pwaState,
    installPWA,
    requestNotificationPermission,
    subscribeToPushNotifications,
    enableBackgroundSync,
    shareContent,
    getDeviceCapabilities,
  };
};

// Helper function for VAPID key conversion
function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export default usePWA;
