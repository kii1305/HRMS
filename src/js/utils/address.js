const ADDRESS_PREFIX = 'HRMS-ADDRESS-V1:';
const REGION_KEYS = ['province', 'regency', 'district', 'village'];

function normalizeRegion(region) {
  if (!region || typeof region.code !== 'string' || typeof region.name !== 'string') return null;
  return { code: region.code, name: region.name };
}

export function parseEmployeeAddress(value) {
  const address = typeof value === 'string' ? value : '';
  const emptyAddress = {
    detail: address,
    province: null,
    regency: null,
    district: null,
    village: null
  };
  if (!address.startsWith(ADDRESS_PREFIX)) return emptyAddress;

  try {
    const parsed = JSON.parse(address.slice(ADDRESS_PREFIX.length));
    if (!parsed || parsed.version !== 1) return emptyAddress;
    return {
      detail: typeof parsed.detail === 'string' ? parsed.detail : '',
      province: normalizeRegion(parsed.province),
      regency: normalizeRegion(parsed.regency),
      district: normalizeRegion(parsed.district),
      village: normalizeRegion(parsed.village)
    };
  } catch {
    return emptyAddress;
  }
}

export function serializeEmployeeAddress({ detail = '', ...regions }) {
  const normalizedRegions = Object.fromEntries(
    REGION_KEYS.map(key => [key, normalizeRegion(regions[key])])
  );
  const addressDetail = String(detail).trim();
  if (!REGION_KEYS.some(key => normalizedRegions[key])) return addressDetail;

  return `${ADDRESS_PREFIX}${JSON.stringify({
    version: 1,
    detail: addressDetail,
    ...normalizedRegions
  })}`;
}

export function formatEmployeeAddress(value) {
  const address = parseEmployeeAddress(value);
  return [
    address.detail,
    address.village?.name,
    address.district?.name,
    address.regency?.name,
    address.province?.name
  ].filter(Boolean).join(', ');
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}
