// Engineering notation parser and formatter

const SI_PREFIXES: Record<string, number> = {
  'f': 1e-15,
  'p': 1e-12,
  'n': 1e-9,
  'u': 1e-6,
  'µ': 1e-6,
  'm': 1e-3,
  '': 1,
  'k': 1e3,
  'K': 1e3,
  'M': 1e6,
  'G': 1e9,
  'T': 1e12,
};

const PREFIX_ORDER = ['f', 'p', 'n', 'u', 'm', '', 'k', 'M', 'G', 'T'];

/**
 * Parse engineering notation string to number.
 * Examples: "10k" -> 10000, "4.7u" -> 4.7e-6, "100" -> 100, "2.2M" -> 2200000
 */
export function parseEngineering(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === '') return null;

  // Try direct number parse first
  const direct = Number(trimmed);
  if (!isNaN(direct)) return direct;

  // Try engineering notation: number followed by SI prefix
  const match = trimmed.match(/^([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)\s*([fpnuµmkKMGT])?(.*)$/);
  if (!match) return null;

  const num = parseFloat(match[1]);
  if (isNaN(num)) return null;

  const prefix = match[2] || '';
  const multiplier = SI_PREFIXES[prefix];
  if (multiplier === undefined) return null;

  return num * multiplier;
}

/**
 * Parse a simple math expression string to a number.
 * Supports: +, -, *, /, parentheses, and decimal numbers.
 * Examples: "1/3" -> 0.333..., "10*2+5" -> 25, "(1+2)/3" -> 1
 * Returns null if the expression is invalid.
 */
export function parseExpression(input: string): number | null {
  const trimmed = input.trim();
  if (trimmed === '') return null;

  let pos = 0;

  function skipWhitespace() {
    while (pos < trimmed.length && trimmed[pos] === ' ') pos++;
  }

  function parseNumber(): number | null {
    skipWhitespace();
    let start = pos;
    if (pos < trimmed.length && (trimmed[pos] === '+' || trimmed[pos] === '-')) pos++;
    if (pos >= trimmed.length || (trimmed[pos] < '0' || trimmed[pos] > '9') && trimmed[pos] !== '.') {
      pos = start;
      return null;
    }
    while (pos < trimmed.length && trimmed[pos] >= '0' && trimmed[pos] <= '9') pos++;
    if (pos < trimmed.length && trimmed[pos] === '.') {
      pos++;
      while (pos < trimmed.length && trimmed[pos] >= '0' && trimmed[pos] <= '9') pos++;
    }
    if (pos < trimmed.length && (trimmed[pos] === 'e' || trimmed[pos] === 'E')) {
      pos++;
      if (pos < trimmed.length && (trimmed[pos] === '+' || trimmed[pos] === '-')) pos++;
      while (pos < trimmed.length && trimmed[pos] >= '0' && trimmed[pos] <= '9') pos++;
    }
    const num = parseFloat(trimmed.slice(start, pos));
    return isNaN(num) ? null : num;
  }

  function parseAtom(): number | null {
    skipWhitespace();
    if (pos < trimmed.length && trimmed[pos] === '(') {
      pos++; // skip '('
      const val = parseAddSub();
      skipWhitespace();
      if (pos >= trimmed.length || trimmed[pos] !== ')') return null;
      pos++; // skip ')'
      return val;
    }
    return parseNumber();
  }

  // Handle unary +/- before atoms (e.g. "-5", "-(1+2)")
  function parseUnary(): number | null {
    skipWhitespace();
    if (pos < trimmed.length && trimmed[pos] === '-') {
      // Only treat as unary if next non-space is '(' or digit
      const next = pos + 1 < trimmed.length ? trimmed[pos + 1] : '';
      if (next === '(' || (next >= '0' && next <= '9') || next === '.') {
        pos++;
        const val = parseAtom();
        return val === null ? null : -val;
      }
    }
    if (pos < trimmed.length && trimmed[pos] === '+') {
      const next = pos + 1 < trimmed.length ? trimmed[pos + 1] : '';
      if (next === '(' || (next >= '0' && next <= '9') || next === '.') {
        pos++;
        return parseAtom();
      }
    }
    return parseAtom();
  }

  function parseMulDiv(): number | null {
    let left = parseUnary();
    if (left === null) return null;
    while (true) {
      skipWhitespace();
      if (pos >= trimmed.length) break;
      const op = trimmed[pos];
      if (op !== '*' && op !== '/') break;
      pos++;
      const right = parseUnary();
      if (right === null) return null;
      if (op === '*') left = left! * right;
      else left = left! / right;
    }
    return left;
  }

  function parseAddSub(): number | null {
    let left = parseMulDiv();
    if (left === null) return null;
    while (true) {
      skipWhitespace();
      if (pos >= trimmed.length) break;
      const op = trimmed[pos];
      if (op !== '+' && op !== '-') break;
      pos++;
      const right = parseMulDiv();
      if (right === null) return null;
      if (op === '+') left = left! + right;
      else left = left! - right;
    }
    return left;
  }

  const result = parseAddSub();
  skipWhitespace();
  // If we didn't consume the whole input, it's invalid
  if (pos !== trimmed.length) return null;
  return result;
}

/**
 * Format a number in engineering notation.
 * Examples: 10000 -> "10k", 4.7e-6 -> "4.7µ", 0.001 -> "1m"
 */
export function formatEngineering(value: number, precision: number = 3): string {
  if (value === 0) return '0';
  if (!isFinite(value)) return String(value);

  const absVal = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  for (let i = PREFIX_ORDER.length - 1; i >= 0; i--) {
    const prefix = PREFIX_ORDER[i];
    const mult = SI_PREFIXES[prefix === 'u' ? 'u' : prefix];
    if (absVal >= mult * 0.999) {
      const scaled = absVal / mult;
      const display = prefix === 'u' ? 'µ' : prefix;
      const formatted = scaled.toPrecision(precision).replace(/\.?0+$/, '');
      return `${sign}${formatted}${display}`;
    }
  }

  // Smaller than femto
  return value.toExponential(precision - 1);
}

/**
 * Format a value with its unit in engineering notation.
 */
export function formatWithUnit(value: number, unit: string, precision: number = 3): string {
  return `${formatEngineering(value, precision)}${unit}`;
}

/**
 * Format a value for display in educational contexts (practice problems, solutions).
 * Prefers decimal for values in readable ranges (0.001 to 999999),
 * uses engineering notation with proper unit for very small/large values.
 */
export function formatForDisplay(value: number, unit: string, precision: number = 4): string {
  if (value === 0) return `0 ${unit}`;
  if (!isFinite(value)) return `${value} ${unit}`;
  const abs = Math.abs(value);
  if (abs >= 0.01 && abs < 100000) {
    // Display as plain decimal — more readable for students
    const formatted = parseFloat(value.toPrecision(precision));
    return `${formatted} ${unit}`;
  }
  // For very small/large values, use engineering notation with unit attached
  return `${formatEngineering(value, precision - 1)}${unit}`;
}

/**
 * Format voltage with unit
 */
export function formatVoltage(v: number): string {
  return formatWithUnit(v, 'V');
}

/**
 * Format current with unit
 */
export function formatCurrent(i: number): string {
  return formatWithUnit(i, 'A');
}

/**
 * Format resistance with unit
 */
export function formatResistance(r: number): string {
  return formatWithUnit(r, 'Ω');
}

/**
 * Format frequency with unit
 */
export function formatFrequency(f: number): string {
  return formatWithUnit(f, 'Hz');
}

/**
 * Convert degrees to radians
 */
export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Convert radians to degrees
 */
export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Magnitude in dB: 20*log10(|value|)
 */
export function toDecibels(value: number): number {
  return 20 * Math.log10(Math.abs(value));
}
