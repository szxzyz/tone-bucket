export interface WithdrawalCurrencyAmounts {
  currency: string;
  isAxn: boolean;
  transactionAmount: number;
  payoutAmount: number;
}

function firstFiniteAmount(...values: unknown[]): number {
  for (const value of values) {
    if (value === null || value === undefined || String(value).trim() === "") continue;
    const amount = Number(value);
    if (Number.isFinite(amount)) return amount;
  }
  return 0;
}

export function getWithdrawalCurrencyAmounts(withdrawal: unknown): WithdrawalCurrencyAmounts {
  const row = (withdrawal ?? {}) as Record<string, any>;
  const details = (row.details ?? {}) as Record<string, any>;
  const payoutCurrency = String(row.payoutCurrency ?? "").trim().toUpperCase();
  const method = String(row.method ?? "").trim().toUpperCase();
  const declaredCurrency = payoutCurrency || method;
  const explicitlyNonAxn = ["USD", "USDT", "GRAM"].includes(payoutCurrency) ||
    Boolean(details.manualUsdWithdrawal || details.manualGramWithdrawal);
  const hasAxnAmount = [details.axnAmount, details.goldAmount, row.goldAmount]
    .some((value) => value !== null && value !== undefined && Number.isFinite(Number(value)) && Number(value) > 0);
  const isAxn = !explicitlyNonAxn && (
    payoutCurrency === "AXN" ||
    Boolean(details.manualAxnWithdrawal || details.manualTonWithdrawal) ||
    hasAxnAmount
  );

  if (isAxn) {
    return {
      currency: "AXN",
      isAxn: true,
      transactionAmount: firstFiniteAmount(details.axnAmount, details.goldAmount, row.goldAmount, row.amount),
      payoutAmount: firstFiniteAmount(details.netAxn, details.axnAmount, row.goldAmount, details.goldAmount, row.amount),
    };
  }

  const currency = declaredCurrency || "USD";
  if (currency === "TON") {
    return {
      currency,
      isAxn: false,
      transactionAmount: firstFiniteAmount(details.tonAmount, row.cryptoAmount, details.cryptoAmount, row.amount),
      payoutAmount: firstFiniteAmount(details.netTon, details.tonAmount, row.cryptoAmount, details.cryptoAmount, row.amount),
    };
  }

  return {
    currency,
    isAxn: false,
    transactionAmount: firstFiniteAmount(details.usdAmount, details.netAmount, row.usdValue, row.amount),
    payoutAmount: firstFiniteAmount(details.netAmount, details.usdAmount, row.usdValue, row.amount),
  };
}
