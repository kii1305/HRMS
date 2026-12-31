import assert from 'node:assert/strict';
import test from 'node:test';
import {
  escapeHtml,
  formatEmployeeAddress,
  parseEmployeeAddress,
  serializeEmployeeAddress
} from './address.js';

test('legacy free-text addresses remain editable and display unchanged', () => {
  const address = 'Jl. Merdeka No. 10, RT 01/RW 02';
  assert.equal(parseEmployeeAddress(address).street, address);
  assert.equal(formatEmployeeAddress(address), address);
});

test('structured addresses preserve selected region codes and format for display', () => {
  const address = serializeEmployeeAddress({
    street: 'Jl. Merdeka',
    houseNumber: '10A',
    rt: '001',
    rw: '002',
    additionalDetail: 'Dekat pasar',
    province: { code: '31', name: 'DKI Jakarta' },
    regency: { code: '31.74', name: 'Jakarta Selatan' },
    district: { code: '31.74.01', name: 'Tebet' },
    village: { code: '31.74.01.1001', name: 'Tebet Timur' }
  });

  assert.deepEqual(parseEmployeeAddress(address), {
    street: 'Jl. Merdeka',
    houseNumber: '10A',
    rt: '001',
    rw: '002',
    additionalDetail: 'Dekat pasar',
    province: { code: '31', name: 'DKI Jakarta' },
    regency: { code: '31.74', name: 'Jakarta Selatan' },
    district: { code: '31.74.01', name: 'Tebet' },
    village: { code: '31.74.01.1001', name: 'Tebet Timur' }
  });
  assert.equal(
    formatEmployeeAddress(address),
    'Jl. Merdeka, No. 10A, RT 001, RW 002, Dekat pasar, Tebet Timur, Tebet, Jakarta Selatan, DKI Jakarta'
  );
});

test('previous structured address records remain readable', () => {
  const oldAddress = `HRMS-ADDRESS-V1:${JSON.stringify({
    version: 1,
    detail: 'Jl. Merdeka No. 10, RT 01/RW 02',
    province: { code: '31', name: 'DKI Jakarta' }
  })}`;
  const parsed = parseEmployeeAddress(oldAddress);

  assert.equal(parsed.street, 'Jl. Merdeka No. 10, RT 01/RW 02');
  assert.equal(parsed.province.name, 'DKI Jakarta');
  assert.equal(
    formatEmployeeAddress(oldAddress),
    'Jl. Merdeka No. 10, RT 01/RW 02, DKI Jakarta'
  );
});

test('address display escapes user-provided HTML', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
});
