/**
 * StorageManager - Handles localStorage operations for game data persistence
 * Provides graceful error handling for localStorage failures
 */

export class StorageManager {
  constructor() {
    this.storageKey = 'flappyKiroHighScore';
    this.storageAvailable = this.checkStorageAvailability();
    
    if (!this.storageAvailable) {
      console.warn('localStorage is not available. High scores will not persist between sessions.');
    }
  }

  /**
   * Check if localStorage is available
   * @returns {boolean} True if localStorage is available and working
   */
  checkStorageAvailability() {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch (error) {
      console.error('localStorage availability check failed:', error);
      return false;
    }
  }

  /**
   * Get the high score from localStorage
   * @returns {number} The stored high score, or 0 if not found or error occurs
   */
  getHighScore() {
    if (!this.storageAvailable) {
      return 0;
    }

    try {
      const storedValue = localStorage.getItem(this.storageKey);
      
      if (storedValue === null) {
        return 0;
      }

      const highScore = parseInt(storedValue, 10);
      
      // Validate that we got a valid number
      if (isNaN(highScore) || highScore < 0) {
        console.warn('Invalid high score in storage, resetting to 0');
        return 0;
      }

      return highScore;
    } catch (error) {
      console.error('Error reading high score from localStorage:', error);
      return 0;
    }
  }

  /**
   * Save the high score to localStorage
   * Only saves if the new score is higher than the current high score
   * @param {number} score - The score to potentially save as high score
   * @returns {boolean} True if high score was updated, false otherwise
   */
  setHighScore(score) {
    if (!this.storageAvailable) {
      return false;
    }

    // Validate input
    if (typeof score !== 'number' || isNaN(score) || score < 0) {
      console.warn('Invalid score provided to setHighScore:', score);
      return false;
    }

    try {
      const currentHighScore = this.getHighScore();
      
      // Only update if new score is higher
      if (score > currentHighScore) {
        localStorage.setItem(this.storageKey, score.toString());
        console.log(`New high score saved: ${score}`);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Error saving high score to localStorage:', error);
      return false;
    }
  }

  /**
   * Clear all stored data
   * Useful for testing or reset functionality
   */
  clear() {
    if (!this.storageAvailable) {
      return;
    }

    try {
      localStorage.removeItem(this.storageKey);
      console.log('Storage cleared');
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }
}

