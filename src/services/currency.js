// Currency conversion utilities
// Default USD -> LKR rate. Update this value to match live rates.
export const USD_TO_LKR = 300 // change as needed

export function usdToLkr(amount) {
  return Number(amount || 0) * Number(USD_TO_LKR)
}

export function formatLkr(amount) {
  try {
    return new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 2 }).format(Number(amount || 0))
  } catch (e) {
    return 'Rs ' + Number(amount || 0).toFixed(2)
  }
}

export function usdToFormattedLkr(usdAmount) {
  // The API already returns amounts in LKR. Format the provided amount
  // as LKR without applying the USD->LKR multiplier.
  return formatLkr(usdAmount)
}

export default {
  USD_TO_LKR,
  usdToLkr,
  formatLkr,
  usdToFormattedLkr
}
