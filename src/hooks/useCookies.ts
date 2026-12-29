import { useState, useEffect, useCallback } from 'react';
import Cookies from 'js-cookie';
import { useConsentCategory } from '@cookieyes/react';
import { UserPreferences, CartItem, AnalyticsData, PerformanceMetrics, AdInteraction } from '../types';

export const cookieUtils = {
  set: (key: string, value: any, options?: Cookies.CookieAttributes) => {
    Cookies.set(key, JSON.stringify(value), { expires: 365, ...options });
  },

  get: <T>(key: string, defaultValue?: T): T | undefined => {
    const value = Cookies.get(key);
    if (!value) return defaultValue;
    try {
      return JSON.parse(value);
    } catch {
      return defaultValue;
    }
  },

  remove: (key: string) => {
    Cookies.remove(key);
  }
};

export const useEssentialCookies = () => {
  const allowed = useConsentCategory('necessary');

  const [cart, setCart] = useState<CartItem[]>(() => {
    return cookieUtils.get<CartItem[]>('shoppingCart', []) || [];
  });

  const [userId, setUserId] = useState<string>(() => {
    return cookieUtils.get<string>('userId', '') || '';
  });

  const updateCart = useCallback((newCart: CartItem[]) => {
    setCart(newCart);
    if (allowed) cookieUtils.set('shoppingCart', newCart, { expires: 30 });
  }, [allowed]);

  const updateUserId = useCallback((id: string) => {
    setUserId(id);
    if (allowed) cookieUtils.set('userId', id, { expires: 365 });
  }, [allowed]);

  return { cart, userId, updateCart, updateUserId };
};

export const usePreferenceCookies = () => {
  const allowed = useConsentCategory('functional');

  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    return cookieUtils.get<UserPreferences>('userPreferences', {
      theme: 'light',
      layout: 'grid',
      currency: 'USD',
      language: 'en'
    }) || { theme: 'light', layout: 'grid', currency: 'USD', language: 'en' };
  });

  const updatePreferences = useCallback((newPrefs: Partial<UserPreferences>) => {
    const updated = { ...preferences, ...newPrefs };
    setPreferences(updated);
    if (allowed) cookieUtils.set('userPreferences', updated, { expires: 365 });
  }, [preferences, allowed]);

  return { preferences, updatePreferences };
};

export const useAnalyticsCookies = () => {
  const allowed = useConsentCategory('analytics');

  const [analytics, setAnalytics] = useState<AnalyticsData>(() => ({
    pageViews: 0,
    popularCategories: {},
    popularProducts: {},
    userJourney: [],
    sessionStart: Date.now()
  }));

  useEffect(() => {
    if (allowed) {
      const savedData = cookieUtils.get<AnalyticsData>('analyticsData');
      if (savedData) setAnalytics(savedData);
    }
  }, [allowed]);

  const trackPageView = useCallback((page: string) => {
    if (!allowed) return;
    setAnalytics(prev => {
      const updated = { ...prev, pageViews: prev.pageViews + 1, userJourney: [...prev.userJourney, page] };
      cookieUtils.set('analyticsData', updated, { expires: 365 });
      return updated;
    });
  }, [allowed]);

  const trackCategoryView = useCallback((category: string) => {
    if (!allowed) return;
    setAnalytics(prev => {
      const updated = { ...prev, popularCategories: { ...prev.popularCategories, [category]: (prev.popularCategories[category] || 0) + 1 } };
      cookieUtils.set('analyticsData', updated, { expires: 365 });
      return updated;
    });
  }, [allowed]);

  const trackProductView = useCallback((productId: string) => {
    if (!allowed) return;
    setAnalytics(prev => {
      const updated = { ...prev, popularProducts: { ...prev.popularProducts, [productId]: (prev.popularProducts[productId] || 0) + 1 } };
      cookieUtils.set('analyticsData', updated, { expires: 365 });
      return updated;
    });
  }, [allowed]);

  return { analytics, trackPageView, trackCategoryView, trackProductView };
};

export const useAdvertisingCookies = () => {
  const allowed = useConsentCategory('advertisement');

  const [adPreferences, setAdPreferences] = useState(() => ({
    personalizedAds: true,
    retargeting: true,
    frequencyCap: 5,
    interests: [] as string[]
  }));

  useEffect(() => {
    if (allowed) {
      const savedData = cookieUtils.get<typeof adPreferences>('adPreferences');
      if (savedData) setAdPreferences(savedData);
    }
  }, [allowed]);

  const updateAdPreferences = useCallback((prefs: any) => {
    if (!allowed) return;
    const updated = { ...adPreferences, ...prefs };
    setAdPreferences(updated);
    cookieUtils.set('adPreferences', updated, { expires: 90 });
  }, [adPreferences, allowed]);

  const trackAdInteraction = useCallback((adId: string, action: string) => {
    if (!allowed) return;
    const interactions: AdInteraction[] = cookieUtils.get('adInteractions', []) || [];
    interactions.push({ adId, action, timestamp: Date.now() });
    cookieUtils.set('adInteractions', interactions, { expires: 90 });
  }, [allowed]);

  return { adPreferences, updateAdPreferences, trackAdInteraction };
};

export const usePerformanceCookies = () => {
  const allowed = useConsentCategory('performance');

  const [performance, setPerformance] = useState<PerformanceMetrics>(() => ({
    pageLoadTime: 0,
    errors: [],
    featuresUsed: [],
    sessionDuration: 0
  }));

  useEffect(() => {
    if (allowed) {
      const savedData = cookieUtils.get<PerformanceMetrics>('performanceMetrics');
      if (savedData) setPerformance(savedData);
    }
  }, [allowed]);

  const trackPageLoad = useCallback((loadTime: number) => {
    if (!allowed) return;
    setPerformance(prev => {
      const updated = { ...prev, pageLoadTime: loadTime };
      cookieUtils.set('performanceMetrics', updated, { expires: 730 });
      return updated;
    });
  }, [allowed]);

  const trackError = useCallback((error: string) => {
    if (!allowed) return;
    setPerformance(prev => {
      const updated = { ...prev, errors: [...prev.errors, error] };
      cookieUtils.set('performanceMetrics', updated, { expires: 730 });
      return updated;
    });
  }, [allowed]);

  const trackFeatureUsage = useCallback((feature: string) => {
    if (!allowed) return;
    setPerformance(prev => {
      const updated = { ...prev, featuresUsed: [...prev.featuresUsed, feature] };
      cookieUtils.set('performanceMetrics', updated, { expires: 730 });
      return updated;
    });
  }, [allowed]);

  return { performance, trackPageLoad, trackError, trackFeatureUsage };
};
