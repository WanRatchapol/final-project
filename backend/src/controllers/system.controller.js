import os from 'os';
import catchAsync from '../utils/catchAsync.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { getBlacklistSize } from '../utils/tokenBlacklist.js';
import { getCircuitStats } from '../middleware/circuitBreaker.middleware.js';

/**
 * Function 3.2: System Information Endpoint
 * GET /api/system/info
 *
 * Collects real system metrics from Node.js process and OS module.
 * Used as a basic API monitoring dashboard (admin only).
 * Demonstrates I/O-free, streaming-style data access. (Function 3.4)
 */
export const getSystemInfo = catchAsync(async (req, res, next) => {
  const memUsage = process.memoryUsage();
  const cpus = os.cpus();

  // Calculate average CPU usage across all cores
  const cpuUsagePercent = cpus.reduce((acc, cpu) => {
    const total = Object.values(cpu.times).reduce((a, b) => a + b, 0);
    const idle = cpu.times.idle;
    return acc + ((total - idle) / total) * 100;
  }, 0) / cpus.length;

  const systemInfo = {
    server: {
      nodeVersion: process.version,
      platform: os.platform(),
      arch: os.arch(),
      hostname: os.hostname(),
      uptime: {
        process: Math.floor(process.uptime()),
        system: Math.floor(os.uptime()),
      },
    },
    cpu: {
      model: cpus[0]?.model || 'Unknown',
      cores: cpus.length,
      usagePercent: parseFloat(cpuUsagePercent.toFixed(2)),
    },
    memory: {
      // OS-level memory
      totalMB: Math.round(os.totalmem() / 1024 / 1024),
      freeMB: Math.round(os.freemem() / 1024 / 1024),
      usedMB: Math.round((os.totalmem() - os.freemem()) / 1024 / 1024),
      // Node.js process memory
      heapUsedMB: Math.round(memUsage.heapUsed / 1024 / 1024),
      heapTotalMB: Math.round(memUsage.heapTotal / 1024 / 1024),
      rssMB: Math.round(memUsage.rss / 1024 / 1024),
      externalMB: Math.round(memUsage.external / 1024 / 1024),
    },
    security: {
      blacklistedTokens: getBlacklistSize(),
    },
    circuitBreakers: getCircuitStats(),
    timestamp: new Date().toISOString(),
  };

  return sendSuccess(res, 200, { systemInfo });
});

/**
 * GET /api/system/health — Lightweight health check (no auth required)
 */
export const healthCheck = (req, res) => {
  // Function 3.2 C3: Convert process.memoryUsage() from Bytes to Megabytes
  const mem = process.memoryUsage();

  res.status(200).json({
    status: 'success',
    message: 'FairShare API is running',
    uptime: Math.floor(process.uptime()),
    memory: {
      rssBytes: mem.rss,
      rssMB: (mem.rss / 1024 / 1024).toFixed(2),
      heapUsedBytes: mem.heapUsed,
      heapUsedMB: (mem.heapUsed / 1024 / 1024).toFixed(2),
      heapTotalBytes: mem.heapTotal,
      heapTotalMB: (mem.heapTotal / 1024 / 1024).toFixed(2),
    },
    timestamp: new Date().toISOString(),
  });
};
