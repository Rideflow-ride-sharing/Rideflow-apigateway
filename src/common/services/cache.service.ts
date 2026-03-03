import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class CacheService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  // Cache keys
  private static readonly DRIVER_STATUS_KEY = (driverId: string) => `driver:status:${driverId}`;
  private static readonly CITY_PRICING_KEY = (cityCode: string) => `city:pricing:${cityCode}`;
  private static readonly NEARBY_DRIVERS_KEY = (lat: number, lng: number, radius: number) =>
    `nearby:drivers:${lat.toFixed(4)}:${lng.toFixed(4)}:${radius}`;

  // Driver status caching (TTL: 5 minutes)
  async getDriverStatus(driverId: string): Promise<any> {
    return this.cacheManager.get(CacheService.DRIVER_STATUS_KEY(driverId));
  }

  async setDriverStatus(driverId: string, status: any, ttl: number = 300000): Promise<void> {
    await this.cacheManager.set(CacheService.DRIVER_STATUS_KEY(driverId), status, ttl);
  }

  async invalidateDriverStatus(driverId: string): Promise<void> {
    await this.cacheManager.del(CacheService.DRIVER_STATUS_KEY(driverId));
  }

  // City pricing caching (TTL: 1 hour)
  async getCityPricing(cityCode: string): Promise<any> {
    return this.cacheManager.get(CacheService.CITY_PRICING_KEY(cityCode));
  }

  async setCityPricing(cityCode: string, pricing: any, ttl: number = 3600000): Promise<void> {
    await this.cacheManager.set(CacheService.CITY_PRICING_KEY(cityCode), pricing, ttl);
  }

  async invalidateCityPricing(cityCode: string): Promise<void> {
    await this.cacheManager.del(CacheService.CITY_PRICING_KEY(cityCode));
  }

  // Nearby drivers caching (TTL: 30 seconds)
  async getNearbyDrivers(lat: number, lng: number, radius: number): Promise<any> {
    return this.cacheManager.get(CacheService.NEARBY_DRIVERS_KEY(lat, lng, radius));
  }

  async setNearbyDrivers(lat: number, lng: number, radius: number, drivers: any, ttl: number = 30000): Promise<void> {
    await this.cacheManager.set(CacheService.NEARBY_DRIVERS_KEY(lat, lng, radius), drivers, ttl);
  }

  async invalidateNearbyDrivers(lat: number, lng: number, radius: number): Promise<void> {
    await this.cacheManager.del(CacheService.NEARBY_DRIVERS_KEY(lat, lng, radius));
  }

  // Invalidate all nearby drivers (when driver goes online/offline)
  async invalidateAllNearbyDrivers(): Promise<void> {
    // Note: This is a simplified version. In production, you might want to track keys
    // or use Redis pattern matching to invalidate all nearby driver caches
    // For now, we rely on TTL expiration
  }
}

