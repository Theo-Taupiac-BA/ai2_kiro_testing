/**
 * Unit tests for Asset Loader
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';
import { AssetLoader, AssetType } from './assetLoader.js';

describe('AssetLoader', () => {
  let loader;

  beforeEach(() => {
    loader = new AssetLoader();
  });

  test('initializes with empty state', () => {
    expect(loader.loadedCount).toBe(0);
    expect(loader.totalCount).toBe(0);
    expect(loader.useFallbackGraphics).toBe(false);
    expect(loader.failedAssets).toEqual([]);
  });

  test('tracks asset loading progress', () => {
    loader.totalCount = 4;
    loader.loadedCount = 2;
    
    expect(loader.loadedCount).toBe(2);
    expect(loader.totalCount).toBe(4);
  });

  test('stores loaded assets in map', () => {
    const mockImage = { width: 100, height: 100 };
    loader.assets.set('test', { type: AssetType.IMAGE, data: mockImage, loaded: true });
    
    expect(loader.get('test')).toBe(mockImage);
    expect(loader.isLoaded('test')).toBe(true);
  });

  test('returns null for non-existent assets', () => {
    expect(loader.get('nonexistent')).toBeNull();
    expect(loader.isLoaded('nonexistent')).toBe(false);
  });

  test('tracks failed assets', () => {
    const failedAsset = { key: 'test', path: 'test.png', type: AssetType.IMAGE };
    loader.failedAssets.push(failedAsset);
    loader.useFallbackGraphics = true;
    
    expect(loader.getFailedAssets()).toContain(failedAsset);
    expect(loader.shouldUseFallbackGraphics()).toBe(true);
  });

  test('stores null for failed asset loads', () => {
    loader.assets.set('failed', { type: AssetType.IMAGE, data: null, loaded: false });
    
    expect(loader.get('failed')).toBeNull();
    expect(loader.isLoaded('failed')).toBe(false);
  });

  test('renderFallback draws rectangle with X', () => {
    const mockCtx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
    };

    loader.renderFallback(mockCtx, 10, 20, 30, 40, '#FF00FF');

    expect(mockCtx.fillStyle).toBe('#FF00FF');
    expect(mockCtx.fillRect).toHaveBeenCalledWith(10, 20, 30, 40);
    expect(mockCtx.beginPath).toHaveBeenCalled();
    expect(mockCtx.stroke).toHaveBeenCalled();
  });

  test('handles multiple asset types', () => {
    const mockImage = { width: 100, height: 100 };
    const mockAudio = { duration: 2.5 };
    
    loader.assets.set('image', { type: AssetType.IMAGE, data: mockImage, loaded: true });
    loader.assets.set('audio', { type: AssetType.AUDIO, data: mockAudio, loaded: true });
    
    expect(loader.get('image')).toBe(mockImage);
    expect(loader.get('audio')).toBe(mockAudio);
  });
});

