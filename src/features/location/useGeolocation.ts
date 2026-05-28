import { useCallback, useState } from "react";
import { Geolocation } from "@capacitor/geolocation";

export interface UserPosition {
  lat: number;
  lng: number;
}

/**
 * Cross-platform geolocation via the Capacitor plugin — uses the native API on
 * iOS/Android and the browser Geolocation API on the web with the same call.
 */
export function useGeolocation() {
  const [position, setPosition] = useState<UserPosition | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const locate = useCallback(async (): Promise<UserPosition | null> => {
    setLoading(true);
    setError(null);
    try {
      const perm = await Geolocation.checkPermissions().catch(() => null);
      if (perm && perm.location === "denied") {
        await Geolocation.requestPermissions().catch(() => null);
      }
      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 60000,
      });
      const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setPosition(next);
      return next;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось определить местоположение");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { position, error, loading, locate };
}
