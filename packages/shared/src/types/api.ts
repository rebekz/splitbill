export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
    timestamp: string;
    requestId: string;
  };
}

export interface SessionTokenClaims {
  sessionId: string;
  createdBy: string;
  exp: number;
  iat: number;
}

export interface HealthCheckResponse {
  status: 'ok' | 'degraded' | 'error';
  version: string;
  timestamp: string;
  services?: {
    database?: 'up' | 'down';
    redis?: 'up' | 'down';
    storage?: 'up' | 'down';
  };
}
