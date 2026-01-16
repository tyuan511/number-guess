/**
 * Calculate the number of exact matches (digit and position must match).
 * @param {string} secret - The secret number (4 digits).
 * @param {string} guess - The guess number (4 digits).
 * @returns {number} The count of matching digits at the same position.
 */
export function calculateFeedback(secret, guess) {
  let matchCount = 0;
  for (let i = 0; i < 4; i++) {
    if (secret[i] === guess[i]) {
      matchCount++;
    }
  }
  return matchCount;
}

/**
 * Generate all possible 4-digit combinations from "0000" to "9999".
 * @returns {string[]} Array of all 10000 combinations.
 */
export function generateAllCandidates() {
  const candidates = [];
  for (let i = 0; i < 10000; i++) {
    candidates.push(i.toString().padStart(4, '0'));
  }
  return candidates;
}
