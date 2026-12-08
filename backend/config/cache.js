const NodeCache = require('node-cache');

/**
 * Shared in-memory cache instance for MediSlot.
 * Default TTL is 60 seconds as required by Task 5 (Part A & B).
 */
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

const CACHE_KEYS = {
  DOCTORS_ALL: 'doctors:all',
};

module.exports = { cache, CACHE_KEYS };
