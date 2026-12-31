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
  assert.equal(parseEmployeeAddress(address).detail, address);
  assert.equal(formatEmployeeAddress(address), address);
  assert.equal(serializeEmployeeAddress({ detail: address }), address);
});

test('structured addresses preserve selected region codes and format for display', () => {
  const address = serializeEmployeeAddress({
    detail: 'Jl. Merdeka No. 10',
    province: { code: '31', name: 'DKI Jakarta' },
    regency: { code: '31.74', name: 'Jakarta Selatan' },
    district: { code: '31.74.01', name: 'Tebet' },
    village: { code: '31.74.01.1001', name: 'Tebet Timur' }
  });

  assert.deepEqual(parseEmployeeAddress(address), {
    detail: 'Jl. Merdeka No. 10',
    province: { code: '31', name: 'DKI Jakarta' },
    regency: { code: '31.74', name: 'Jakarta Selatan' },
    district: { code: '31.74.01', name: 'Tebet' },
    village: { code: '31.74.01.1001', name: 'Tebet Timur' }
  });
  assert.equal(
    formatEmployeeAddress(address),
    'Jl. Merdeka No. 10, Tebet Timur, Tebet, Jakarta Selatan, DKI Jakarta'
  );
});

test('address display escapes user-provided HTML', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
});
