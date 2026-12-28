
// imports
import '@testing-library/jest-dom/vitest';
import { vi, afterEach } from 'vitest';

// reset all mocks after each test
afterEach(() => {
   vi.resetAllMocks();
});