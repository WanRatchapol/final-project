/**
 * Circuit Breaker Middleware (Function 3.3)
 *
 * Tracks consecutive 5xx errors per IP address.
 * When an IP exceeds the failure threshold, the circuit "opens"
 * and further requests are rejected for a cooldown period.
 *
 * States: CLOSED (normal) → OPEN (blocking) → HALF_OPEN (testing recovery)
 */

const FAILURE_THRESHOLD = 5;      // consecutive 5xx errors before opening
const COOLDOWN_MS = 60 * 1000;    // 60 seconds in OPEN state
const HALF_OPEN_MAX = 1;          // requests allowed in HALF_OPEN to test recovery

// Per-IP circuit state store
const circuits = new Map();

const getCircuit = (ip) => {
  if (!circuits.has(ip)) {
    circuits.set(ip, {
      state: 'CLOSED',
      failures: 0,
      openedAt: null,
      halfOpenRequests: 0,
    });
  }
  return circuits.get(ip);
};

/**
 * Express middleware that intercepts responses to track failure patterns.
 */
export const circuitBreaker = (req, res, next) => {
  const ip = req.ip;
  const circuit = getCircuit(ip);
  const now = Date.now();

  // --- OPEN STATE: reject requests during cooldown ---
  if (circuit.state === 'OPEN') {
    const elapsed = now - circuit.openedAt;
    if (elapsed < COOLDOWN_MS) {
      const retryAfter = Math.ceil((COOLDOWN_MS - elapsed) / 1000);
      res.setHeader('Retry-After', retryAfter);
      return res.status(503).json({
        status: 'error',
        message: `Service temporarily unavailable due to repeated errors. Retry after ${retryAfter}s.`,
        circuit: 'OPEN',
      });
    }
    // Transition to HALF_OPEN to allow recovery testing
    circuit.state = 'HALF_OPEN';
    circuit.halfOpenRequests = 0;
    console.log(`[CircuitBreaker] IP ${ip}: OPEN → HALF_OPEN`);
  }

  // --- HALF_OPEN STATE: allow limited requests to probe backend ---
  if (circuit.state === 'HALF_OPEN') {
    if (circuit.halfOpenRequests >= HALF_OPEN_MAX) {
      return res.status(503).json({
        status: 'error',
        message: 'Circuit half-open: testing recovery, please wait.',
        circuit: 'HALF_OPEN',
      });
    }
    circuit.halfOpenRequests += 1;
  }

  // --- Intercept response to update circuit state ---
  const originalEnd = res.end.bind(res);
  res.end = function (...args) {
    const statusCode = res.statusCode;

    if (statusCode >= 500) {
      circuit.failures += 1;
      if (circuit.state === 'HALF_OPEN') {
        // Recovery test failed → back to OPEN
        circuit.state = 'OPEN';
        circuit.openedAt = Date.now();
        console.warn(`[CircuitBreaker] IP ${ip}: HALF_OPEN → OPEN (probe failed)`);
      } else if (circuit.state === 'CLOSED' && circuit.failures >= FAILURE_THRESHOLD) {
        circuit.state = 'OPEN';
        circuit.openedAt = Date.now();
        console.warn(`[CircuitBreaker] IP ${ip}: CLOSED → OPEN (${circuit.failures} failures)`);
      }
    } else if (circuit.state === 'HALF_OPEN') {
      // Successful response in HALF_OPEN → close circuit
      circuit.state = 'CLOSED';
      circuit.failures = 0;
      circuit.openedAt = null;
      console.log(`[CircuitBreaker] IP ${ip}: HALF_OPEN → CLOSED (recovered)`);
    } else if (statusCode < 500) {
      // Reset failure count on successful response
      circuit.failures = 0;
    }

    return originalEnd(...args);
  };

  next();
};

/**
 * Get all circuit states — used for system monitoring. (Function 3.2)
 */
export const getCircuitStats = () => {
  const stats = {};
  circuits.forEach((circuit, ip) => {
    stats[ip] = { ...circuit };
  });
  return stats;
};
