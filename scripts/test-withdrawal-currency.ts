import assert from 'node:assert/strict';
import { getWithdrawalCurrencyAmounts } from '../shared/withdrawalCurrency';

const axnWithdrawal = getWithdrawalCurrencyAmounts({
  amount: '0.95',
  goldAmount: '1',
  usdValue: '0.00001',
  payoutCurrency: 'AXN',
  details: { axnAmount: '1', netAxn: '0.95' },
});
assert.deepEqual(axnWithdrawal, {
  currency: 'AXN',
  isAxn: true,
  transactionAmount: 1,
  payoutAmount: 0.95,
});

const legacyAxnWithdrawal = getWithdrawalCurrencyAmounts({
  amount: '3.125',
  goldAmount: '3.25',
  method: 'AXN',
  details: { manualAxnWithdrawal: true, netAxn: '3.125' },
});
assert.equal(legacyAxnWithdrawal.currency, 'AXN');
assert.equal(legacyAxnWithdrawal.transactionAmount, 3.25);
assert.equal(legacyAxnWithdrawal.payoutAmount, 3.125);

const usdWithdrawal = getWithdrawalCurrencyAmounts({
  amount: '25',
  usdValue: '25',
  payoutCurrency: 'USD',
  details: { usdAmount: '25', netAmount: '24.5', manualUsdWithdrawal: true },
});
assert.deepEqual(usdWithdrawal, {
  currency: 'USD',
  isAxn: false,
  transactionAmount: 25,
  payoutAmount: 24.5,
});

const tonWithdrawal = getWithdrawalCurrencyAmounts({
  amount: '0.19',
  goldAmount: '0',
  payoutCurrency: 'TON',
  cryptoAmount: '0.19',
  details: { tonAmount: '0.2', netTon: '0.19' },
});
assert.equal(tonWithdrawal.currency, 'TON');
assert.equal(tonWithdrawal.isAxn, false);
assert.equal(tonWithdrawal.transactionAmount, 0.2);
assert.equal(tonWithdrawal.payoutAmount, 0.19);

console.log('withdrawal currency tests passed: AXN fields preferred for AXN transactions; USD/TON retain native currency');
