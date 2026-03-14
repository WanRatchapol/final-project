/**
 * In-memory JWT Token Blacklist for secure logout. (Function 5.5)
 *
 * Stores invalidated JWT tokens until their natural expiry so that
 * even a stolen token cannot be reused after the user logs out.
 *
 * In production, replace with Redis for distributed deployments.
 */

const blacklist = new Map(); // token -> expiresAt (Date)

/**
 * Add a token to the blacklist.
 * @param {string} token  - Raw JWT string
 * @param {number} exp    - Token expiry Unix timestamp (from JWT payload)
 */
export const addToBlacklist = (token, exp) => {
  const expiresAt = new Date(exp * 1000);
  blacklist.set(token, expiresAt);
  // Auto-clean expired entries to prevent memory leak
  scheduleCleanup(token, expiresAt);
};

/**
 * Check if a token is blacklisted.
 * @param {string} token
 * @returns {boolean}
 */
export const isBlacklisted = (token) => {
  const expiresAt = blacklist.get(token);
  if (!expiresAt) return false;
  if (new Date() > expiresAt) {
    blacklist.delete(token);
    return false;
  }
  return true;
};

/**
 * Schedule automatic removal of the token when it expires.
 */
const scheduleCleanup = (token, expiresAt) => {
  const delay = expiresAt.getTime() - Date.now();
  if (delay > 0) {
    setTimeout(() => blacklist.delete(token), delay);
  }
};

/**
 * Expose blacklist size for system monitoring. (Function 3.2)
 */
export const getBlacklistSize = () => blacklist.size;
