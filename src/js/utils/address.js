const ADDRESS_PREFIX = 'HRMS-ADDRESS-V2:';
const LEGACY_ADDRESS_PREFIX = 'HRMS-ADDRESS-V1:';
const REGION_KEYS = ['province', 'regency', 'district', 'village'];

function normalizeRegion(region) {
  if (!region || typeof region.code !== 'string' || typeof region.name !== 'string') return null;
  return { code: region.code, name: region.name };
}

export function parseEmployeeAddress(value) {
  const address = typeof value === 'string' ? value : '';
  const emptyAddress = {
    street: address,
    houseNumber: '',
    rt: '',
    rw: '',
    additionalDetail: '',
    province: null,
    regency: null,
    district: null,
    village: null
  };
  const prefix = address.startsWith(ADDRESS_PREFIX)
    ? ADDRESS_PREFIX
    : address.startsWith(LEGACY_ADDRESS_PREFIX) ? LEGACY_ADDRESS_PREFIX : null;
  if (!prefix) return emptyAddress;

  try {
    const parsed = JSON.parse(address.slice(prefix.length));
    if (!parsed || ![1, 2].includes(parsed.version)) return emptyAddress;
    return {
      street: typeof parsed.street === 'string'
        ? parsed.street
        : typeof parsed.detail === 'string' ? parsed.detail : '',
      houseNumber: typeof parsed.houseNumber === 'string' ? parsed.houseNumber : '',
      rt: typeof parsed.rt === 'string' ? parsed.rt : '',
      rw: typeof parsed.rw === 'string' ? parsed.rw : '',
      additionalDetail: typeof parsed.additionalDetail === 'string' ? parsed.additionalDetail : '',
      province: normalizeRegion(parsed.province),
      regency: normalizeRegion(parsed.regency),
      district: normalizeRegion(parsed.district),
      village: normalizeRegion(parsed.village)
    };
  } catch {
    return emptyAddress;
  }
}

export function serializeEmployeeAddress({
  street = '',
  houseNumber = '',
  rt = '',
  rw = '',
  additionalDetail = '',
  ...regions
}) {
  const normalizedRegions = Object.fromEntries(
    REGION_KEYS.map(key => [key, normalizeRegion(regions[key])])
  );
  const addressFields = {
    street: String(street).trim(),
    houseNumber: String(houseNumber).trim(),
    rt: String(rt).trim(),
    rw: String(rw).trim(),
    additionalDetail: String(additionalDetail).trim()
  };
  if (
    !REGION_KEYS.some(key => normalizedRegions[key]) &&
    !Object.values(addressFields).some(Boolean)
  ) return '';

  return `${ADDRESS_PREFIX}${JSON.stringify({
    version: 2,
    ...addressFields,
    ...normalizedRegions
  })}`;
}

export function formatEmployeeAddress(value) {
  const address = parseEmployeeAddress(value);
  return [
    address.street,
    address.houseNumber && `No. ${address.houseNumber}`,
    address.rt && `RT ${address.rt}`,
    address.rw && `RW ${address.rw}`,
    address.additionalDetail,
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
