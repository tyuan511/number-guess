/* eslint-disable no-restricted-globals */
import { calculateFeedback, generateAllCandidates } from '../utils/gameLogic';

self.onmessage = (e) => {
  const { type, payload } = e.data;

  switch (type) {
    case 'INIT':
      initGame();
      break;
    case 'GUESS':
      const { lastGuess, feedback } = payload;
      const nextGuess = calculateNextGuess(lastGuess, feedback);
      self.postMessage({ type: 'GUESS_RESULT', payload: nextGuess });
      break;
    case 'RESET':
      initGame();
      break;
    default:
      console.error('Unknown message type:', type);
  }
};

let candidates = [];

function initGame() {
  candidates = generateAllCandidates();
  // Optimal first guess for 4-digit (0-9) position-match only.
  // "0123" provides good initial entropy by testing 4 distinct digits.
  self.postMessage({ type: 'INIT_COMPLETE', payload: { firstGuess: "0123" } });
}

function calculateNextGuess(lastGuess, feedback) {
  // 1. Filter candidates based on the feedback received
  candidates = candidates.filter(cand => {
    return calculateFeedback(cand, lastGuess) === feedback;
  });

  if (candidates.length === 0) {
    return null;
  }

  if (candidates.length === 1) {
    return candidates[0];
  }

  // 2. Adaptive Strategy: Entropy Maximization with Sampling
  // We want to find a guess that gives the most information (highest entropy).
  
  // If we have too many candidates, checking all of them as potential guesses is O(N^2).
  // Instead, we sample a subset of candidates to evaluate as potential guesses,
  // but we test them against the FULL set of candidates to get accurate entropy.
  
  let sampleSize = candidates.length;
  // If > 500 candidates, only evaluate 50 random candidates as potential guesses.
  // 50 * N (where N < 10000) is at most ~500,000 operations, which is instant.
  if (candidates.length > 500) {
      sampleSize = 50; 
  }

  return findBestGuessWithEntropy(candidates, sampleSize);
}

function findBestGuessWithEntropy(candidates, sampleSize) {
    let bestGuess = candidates[0];
    let maxEntropy = -1;

    // Determine the pool of guesses to evaluate
    // We use "Consistent Guessing" (guess must be a valid candidate) 
    // because it's generally efficient enough and feels more natural to the user.
    let guessPool = candidates;
    
    if (candidates.length > sampleSize) {
        guessPool = [];
        // Randomly sample candidates to evaluate
        // Using a Set to avoid duplicates if we wanted to be strict, 
        // but for simple random sampling from array, a loop is fine.
        for(let i = 0; i < sampleSize; i++) {
            const randomIndex = Math.floor(Math.random() * candidates.length);
            guessPool.push(candidates[randomIndex]);
        }
    }

    // Evaluate entropy for each guess in the pool
    for (const guess of guessPool) {
        // Buckets for feedback outcomes: 0, 1, 2, 3, 4
        const buckets = [0, 0, 0, 0, 0];
        
        // Calculate distribution of feedback for this guess against ALL candidates
        for (const secret of candidates) {
            const fb = calculateFeedback(secret, guess);
            buckets[fb]++;
        }

        // Calculate Entropy: Sum(-p * log2(p))
        let entropy = 0;
        const total = candidates.length;
        
        for (let i = 0; i <= 4; i++) {
            const count = buckets[i];
            if (count > 0) {
                const p = count / total;
                entropy -= p * Math.log2(p);
            }
        }

        // Maximize Entropy
        // Or if entropy is equal, pick the first one (or random)
        if (entropy > maxEntropy) {
            maxEntropy = entropy;
            bestGuess = guess;
        }
    }

    return bestGuess;
}
