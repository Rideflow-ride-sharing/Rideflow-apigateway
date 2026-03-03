import { ThrottlerModuleOptions } from '@nestjs/throttler';

export const getThrottlerConfig = (): ThrottlerModuleOptions => {
  return {
    throttlers: [
      {
        name: 'default',
        ttl: parseInt(process.env.RATE_LIMIT_TTL || '60000'), // Default: 60 seconds
        limit: parseInt(process.env.RATE_LIMIT_MAX || '100'), // Default: 100 requests
      },
      {
        name: 'strict',
        ttl: parseInt(process.env.RATE_LIMIT_STRICT_TTL || '60000'), // Default: 60 seconds
        limit: parseInt(process.env.RATE_LIMIT_STRICT_MAX || '10'), // Default: 10 requests
      },
    ],
  };
};


