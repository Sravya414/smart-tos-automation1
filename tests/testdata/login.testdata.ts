/**
 * Test data for login functionality
 * 
 * @file Contains test data for login tests
 * @module tests/testdata/login.testdata
 * 
 * @description
 * This file contains test data for login functionality including:
 * - Valid and invalid credentials
 * - Different user roles
 * - Test cases for various scenarios
 * 
 * @version 1.0.0
 * @lastModified 2025-08-07
 */

/**
 * Test user credentials interface
 */
export interface TestUser {
  username: string;
  password: string;
  role: string;
  description: string;
}

/**
 * Test data for valid login credentials
 */
export const validUsers: Record<string, TestUser> = {
  admin: {
    username: 'bottester',
    password: 'Pinki@123',
    role: 'Administrator',
    description: 'Admin user with full access'
  },
  manager: {
    username: 'manager@example.com',
    password: 'Manager@123',
    role: 'Manager',
    description: 'Manager with limited admin access'
  },
  standard: {
    username: 'user@example.com',
    password: 'User@123',
    role: 'Standard User',
    description: 'Standard user with basic access'
  }
};

/**
 * Test data for invalid login scenarios
 */
export const invalidCredentials = {
  invalidUsername: {
    username: 'nonexistent@example.com',
    password: 'Password123',
    error: 'Invalid username or password'
  },
  invalidPassword: {
    username: 'user@example.com',
    password: 'WrongPassword123',
    error: 'Invalid username or password'
  },
  emptyUsername: {
    username: '',
    password: 'Password123',
    error: 'Username is required'
  },
  emptyPassword: {
    username: 'user@example.com',
    password: '',
    error: 'Password is required'
  }
};

/**
 * Locked out user test data
 */
export const lockedOutUser = {
  username: 'locked@example.com',
  password: 'Locked@123',
  error: 'Your account has been locked out'
};

/**
 * URL for the login page
 */
export const loginUrl = 'https://smarttos-qa.cnbtek.com/login';

/**
 * Dashboard URL to verify successful login
 */
export const dashboardUrl = 'admin/manage-users';
