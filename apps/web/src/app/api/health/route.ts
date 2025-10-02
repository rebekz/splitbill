import { NextResponse } from 'next/server';
import type { HealthCheckResponse } from '@split/shared';

export async function GET() {
  const health: HealthCheckResponse = {
    status: 'ok',
    version: process.env.npm_package_version || '1.0.0',
    timestamp: new Date().toISOString(),
  };

  return NextResponse.json(health, { status: 200 });
}
