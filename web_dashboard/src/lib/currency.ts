const kesFormatter = new Intl.NumberFormat("en-KE", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const formatKes = (amount: number) => `KES ${kesFormatter.format(amount)}`;
