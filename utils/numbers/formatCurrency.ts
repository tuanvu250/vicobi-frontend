interface TransactionTypeEnum {
  FOR_RENT: 'FOR_RENT'
  FOR_SALE: 'FOR_SALE'
}

export const TransactionType: TransactionTypeEnum = {
  FOR_RENT: 'FOR_RENT',
  FOR_SALE: 'FOR_SALE',
}

enum Currency {
  VND = 'VND',
  USD = 'USD',
}

/**
 * Format a number as currency
 * @param amount The amount to format
 * @param currency The currency code
 * @returns The formatted currency string
 */
export function formatCurrency(
  amount: number | string | null | undefined,
  currency: Currency | string = Currency.VND,
): string {
  if (
    amount === null ||
    amount === undefined ||
    amount === '' ||
    isNaN(Number(amount))
  )
    return '0 đ' // FIXED: always return valid string

  const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount

  const currencyCode = currency || Currency.VND

  try {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numericAmount)
  } catch (error) {
    console.error('Error formatting currency:', error)
    return `${numericAmount.toLocaleString()} ${currencyCode}`
  }
}

/**
 * Format a number into a readable price string for rent or sale.
 * @param price The numeric price value
 * @param transactionType FOR_RENT or FOR_SALE
 * @returns Formatted price string
 */
/**
 * Format a number into a short readable format (for display purposes)
 * @param price The numeric price value
 * @returns Formatted price string without transaction type suffix
 */
export function formatPriceShort(
  price: number | string | null | undefined,
): string {
  if (price === null || price === undefined || price === '') return '-'

  const numericPrice = typeof price === 'string' ? parseFloat(price) : price
  if (isNaN(numericPrice)) return '-'

  const formatNumber = (num: number) => {
    // Use 2 decimal places for better precision, then remove trailing zeros
    return num.toFixed(2).replace(/\.?0+$/, '')
  }

  if (numericPrice >= 1_000_000_000) {
    return `${formatNumber(numericPrice / 1_000_000_000)} tỷ`
  } else if (numericPrice >= 1_000_000) {
    return `${formatNumber(numericPrice / 1_000_000)} triệu`
  } else {
    return `${formatNumber(numericPrice / 1_000)} nghìn`
  }
}

export function formatPrice(
  price: number | string | null | undefined,
  transactionType: TransactionTypeEnum[keyof TransactionTypeEnum],
): string {
  if (price === null || price === undefined || price === '') return '-'

  const numericPrice = typeof price === 'string' ? parseFloat(price) : price
  if (isNaN(numericPrice)) return '-'

  const suffixRent = ' /tháng'

  const formatNumber = (num: number) => {
    // Use 2 decimal places for better precision, then remove trailing zeros
    return num.toFixed(2).replace(/\.?0+$/, '')
  }

  if (transactionType === TransactionType.FOR_RENT) {
    if (numericPrice >= 1_000_000) {
      return `${formatNumber(numericPrice / 1_000_000)} triệu${suffixRent}`
    } else {
      return `${formatNumber(numericPrice / 1_000)} nghìn${suffixRent}`
    }
  } else {
    if (numericPrice >= 1_000_000_000) {
      return `${formatNumber(numericPrice / 1_000_000_000)} tỷ`
    } else if (numericPrice >= 1_000_000) {
      return `${formatNumber(numericPrice / 1_000_000)} triệu`
    } else {
      return `${formatNumber(numericPrice / 1_000)} nghìn`
    }
  }
}
