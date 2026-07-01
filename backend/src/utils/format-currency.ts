// Convert dollars to cents when saving 
export function convertToCents(amount: number): number {
  // Multiply by 100 and round to avoid floating-point errors
  return Math.round(amount * 100);
}

// Convert cents to dollars when retrieving
export function convertToDollarUnit(amount: number): number {
  return amount / 100;
}

// Format number as USD currency
export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
