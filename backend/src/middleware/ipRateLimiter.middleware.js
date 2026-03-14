/**
 * Function 3.3: Custom IP Rate Limiter Middleware (Circuit Breaker Pattern)
 *
 * Demonstrates:
 *  - C1: IP Identification via req.ip, stored as key in ipTracker object
 *  - C2: Returns Status 429 (Too Many Requests) with JSON response
 *  - C3: Window-based auto-reset — entries cleared after WINDOW_TIME expires
 *  - C4: Memory-based log — uses plain JavaScript object (no external DB)
 *  - C5: Remaining time calculation via Math.ceil()
 *
 * Hard Constraints:
 *  - Window Time: 10 seconds
 *  - Limit: 5 requests per IP per window
 *  - Response: 429 + JSON message
 *  - No External DB: JavaScript Object in Memory (State)
 *  - Auto Reset: entries cleared after window time expires
 */

const WINDOW_TIME = 10 * 1000; // 10 seconds (in milliseconds)
const MAX_REQUESTS = 5;        // max 5 requests per window per IP

// Function 3.3 C4: In-memory IP tracker — plain JavaScript Object (no DB)
const ipTracker = {};

/**
 * Function 3.3: ipRateLimiter middleware
 *
 * Checks if the requesting IP has exceeded MAX_REQUESTS within WINDOW_TIME.
 * If exceeded, responds with 429 and the remaining cooldown time.
 * If the window has expired, auto-resets the counter (C3).
 */
export const ipRateLimiter = (req, res, next) => {
  // C1: Identify client by IP address
  const ip = req.ip;
  const now = Date.now();

  // Check if IP exists in tracker
  if (ipTracker[ip]) {
    const entry = ipTracker[ip];
    const elapsed = now - entry.firstRequestTime;

    // C3: Window expired → auto-reset
    if (elapsed > WINDOW_TIME) {
      ipTracker[ip] = { count: 1, firstRequestTime: now };
      return next();
    }

    // Still within window — increment count
    entry.count += 1;

    // Check if limit exceeded
    if (entry.count > MAX_REQUESTS) {
      // C5 (Bonus): Calculate remaining time until window resets
      const remainingMs = WINDOW_TIME - elapsed;
      const remainingSec = Math.ceil(remainingMs / 1000);

      // C2: Return 429 Too Many Requests with JSON body
      return res.status(429).json({
        status: 'error',
        message: `Too many requests. Try again in ${remainingSec} second${remainingSec !== 1 ? 's' : ''}.`,
        retryAfter: remainingSec,
        ip,
      });
    }

    // Under limit — proceed
    return next();
  }

  // First request from this IP — create entry in tracker
  ipTracker[ip] = { count: 1, firstRequestTime: now };
  next();
};

/**
 * Get current ipTracker state — for monitoring/debugging.
 */
export const getIpTrackerStats = () => ({ ...ipTracker });
