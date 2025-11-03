// Helper function to generate a random alphanumeric string
export function generateRandomAlphanumeric(prefix: string, length: number): string {
  const chars = '0123456789';
  let result = prefix;
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
//Generate a random number function
export function generateRandomNumber(): string {
  const chars = '0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}/**
 * Test data for Container Management tests
 * @module tests/testdata/container.testdata
 */
/**
 * Generates a random alphanumeric container number
 * Format: 4 letters followed by 7 digits (standard container number format)
 */
export function generateRandomAlphanumericWithFourLetterAndSevenDigit(): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = '';
  // Generate 4 random uppercase letters
  for (let i = 0; i < 4; i++) {
    result += letters.charAt(Math.floor(Math.random() * letters.length));
  }
  // Add 7 random digits
  result += Math.floor(1000000 + Math.random() * 9000000);
  return result;
}
/**
 * Returns today's day of the month as a string
 */
export function getTodaysDay(): string {
  return new Date().getDate().toString();
}

/**
 * Returns tomorrow's day of the month as a string
 * Handles month and year boundaries automatically
 */
export function getTomorrowsDay(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.getDate().toString();
}


