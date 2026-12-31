import { api } from './api.js';

const REGION_LEVELS = new Set(['regencies', 'districts', 'villages']);
const cache = new Map();

export async function getRegions(level, parentCode = '') {
  if (level !== 'provinces' && !REGION_LEVELS.has(level)) {
    throw new Error('Tingkat wilayah tidak dikenal.');
  }
  if (level !== 'provinces' && !parentCode) {
    throw new Error('Kode wilayah induk wajib diisi.');
  }

  const cacheKey = `${level}:${parentCode}`;
  if (!cache.has(cacheKey)) {
    const request = api.getRegions(level, parentCode).then(regions => {
      if (!Array.isArray(regions)) {
        throw new Error('Format data wilayah dari API tidak valid.');
      }
      return regions
        .filter(region => typeof region.code === 'string' && typeof region.name === 'string')
        .map(region => ({ code: region.code, name: region.name.trim() }));
    });
    cache.set(cacheKey, request);
  }

  try {
    return await cache.get(cacheKey);
  } catch (error) {
    cache.delete(cacheKey);
    throw error;
  }
}
