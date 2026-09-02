import { randomUUID } from 'crypto';
import { RuntimeMetricsService } from '../services/runtime-metrics.service';

export function requestTrackingMiddleware(runtimeMetrics: RuntimeMetricsService) {
  return (req: any, res: any, next: any) => {
    const start = Date.now();
    const correlationId = req.headers['x-correlation-id'] || randomUUID();
    res.setHeader('x-correlation-id', correlationId);
    req.correlationId = correlationId;

    const mutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
    const timestampHeader = req.headers['x-request-timestamp'];
    if (mutation && timestampHeader) {
      const ts = Number(timestampHeader);
      const skewMs = Number(process.env.REQUEST_TIMESTAMP_SKEW_MS || 300000); // 5 mins
      if (!Number.isFinite(ts) || Math.abs(Date.now() - ts) > skewMs) {
        return res.status(400).json({
          message: 'Request timestamp outside allowed replay window',
          correlationId,
        });
      }
    }

    res.on('finish', () => {
      runtimeMetrics.recordRequest(
        req.method,
        req.route?.path || req.path || 'unknown',
        res.statusCode,
        Date.now() - start,
      );
    });
    next();
  };
}
