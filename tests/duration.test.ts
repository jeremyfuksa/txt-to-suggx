import { describe, it, expect, vi } from 'vitest';
import { calculateDuration } from '../src/duration.js';

describe('calculateDuration', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  describe('4/4 time signature', () => {
    it('should map 0.25 bars to QuarterNote', () => {
      const result = calculateDuration(0.25, '4/4');
      expect(result).toBe('QuarterNote');
    });

    it('should map 0.5 bars to HalfNote', () => {
      const result = calculateDuration(0.5, '4/4');
      expect(result).toBe('HalfNote');
    });

    it('should map 1 bar to WholeNote', () => {
      const result = calculateDuration(1, '4/4');
      expect(result).toBe('WholeNote');
    });

    it('should map 2 bars to DoubleWholeNote', () => {
      const result = calculateDuration(2, '4/4');
      expect(result).toBe('DoubleWholeNote');
    });
  });

  describe('3/4 time signature', () => {
    it('should map 1 bar to DottedWholeNote', () => {
      const result = calculateDuration(1, '3/4');
      expect(result).toBe('DottedWholeNote');
    });
  });

  describe('6/8 time signature', () => {
    it('should map 1 bar to DottedWholeNote', () => {
      const result = calculateDuration(1, '6/8');
      expect(result).toBe('DottedWholeNote');
    });
  });

  describe('non-standard durations', () => {
    it('should round non-standard durations with warning', () => {
      const result = calculateDuration(0.6, '4/4');
      expect(result).toBe('HalfNote');
      expect(console.warn).toHaveBeenCalled();
    });
  });
});
