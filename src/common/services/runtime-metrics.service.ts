import { Injectable } from '@nestjs/common';

@Injectable()
export class RuntimeMetricsService {
  private readonly counters: Record<string, number> = {};
  private readonly latencyBuckets: Record<string, { count: number; totalMs: number; maxMs: number }> = {};
  private readonly startedAt = Date.now();

  recordRequest(method: string, path: string, statusCode: number, durationMs: number): void {
    const methodKey = `http_requests_total{method="${method}"}`;
    const statusKey = `http_responses_total{status="${statusCode}"}`;
    const routeKey = `http_route_requests_total{method="${method}",path="${path}"}`;
    this.counters[methodKey] = (this.counters[methodKey] || 0) + 1;
    this.counters[statusKey] = (this.counters[statusKey] || 0) + 1;
    this.counters[routeKey] = (this.counters[routeKey] || 0) + 1;

    const latencyKey = `http_latency_ms{method="${method}",path="${path}"}`;
    const bucket = this.latencyBuckets[latencyKey] || { count: 0, totalMs: 0, maxMs: 0 };
    bucket.count += 1;
    bucket.totalMs += durationMs;
    bucket.maxMs = Math.max(bucket.maxMs, durationMs);
    this.latencyBuckets[latencyKey] = bucket;
  }

  snapshot() {
    const avgLatency: Record<string, number> = {};
    Object.entries(this.latencyBuckets).forEach(([k, v]) => {
      avgLatency[k] = Math.round((v.totalMs / Math.max(v.count, 1)) * 100) / 100;
    });
    return {
      uptimeSeconds: Math.round((Date.now() - this.startedAt) / 1000),
      counters: this.counters,
      avgLatencyMs: avgLatency,
      maxLatencyMs: Object.fromEntries(
        Object.entries(this.latencyBuckets).map(([k, v]) => [k, v.maxMs]),
      ),
    };
  }
}
