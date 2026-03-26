"use client";

import { useState, useEffect } from "react";

interface UseLoadingOptions {
  delay?: number;
  minDuration?: number;
}

export function useLoading(options: UseLoadingOptions = {}) {
  const { delay = 0, minDuration = 1000 } = options;
  const [isLoading, setIsLoading] = useState(true);
  const [startTime] = useState(Date.now());

  useEffect(() => {
    const loadData = async () => {
      // Simulate API delay
      if (delay > 0) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }

      // Ensure minimum loading duration for better UX
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, minDuration - elapsed);
      
      if (remaining > 0) {
        await new Promise(resolve => setTimeout(resolve, remaining));
      }

      setIsLoading(false);
    };

    loadData();
  }, [delay, minDuration, startTime]);

  return isLoading;
}

export function useSimulatedLoading(duration: number = 2000) {
  return useLoading({ delay: 0, minDuration: duration });
}
