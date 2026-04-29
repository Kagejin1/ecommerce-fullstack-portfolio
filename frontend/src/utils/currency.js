const clpCurrencyFormatter = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
});

const clpNumberFormatter = new Intl.NumberFormat("es-CL", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
});

export function parseClpInput(rawValue) {
  const digits = String(rawValue || "").replace(/\D/g, "");
  if (!digits) {
    return 0;
  }
  return Number(digits);
}

export function formatClpInput(rawValue) {
  const numericValue = parseClpInput(rawValue);
  if (!numericValue) {
    return "";
  }
  return clpNumberFormatter.format(numericValue);
}

export function formatClpCurrency(value) {
  const numericValue = Number(value || 0);
  return clpCurrencyFormatter.format(Math.round(numericValue));
}
