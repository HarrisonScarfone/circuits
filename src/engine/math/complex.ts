/**
 * Complex number arithmetic and a ComplexMatrix with LU decomposition.
 *
 * Used by the AC (frequency-domain) solver which works entirely with
 * complex admittance matrices and phasor voltages / currents.
 */

// ────────────────────────────────────────────────────────────────
// Complex number
// ────────────────────────────────────────────────────────────────

export class Complex {
  readonly real: number;
  readonly imag: number;
  constructor(real: number, imag: number) {
    this.real = real;
    this.imag = imag;
  }

  add(other: Complex): Complex {
    return new Complex(this.real + other.real, this.imag + other.imag);
  }

  sub(other: Complex): Complex {
    return new Complex(this.real - other.real, this.imag - other.imag);
  }

  mul(other: Complex): Complex {
    return new Complex(
      this.real * other.real - this.imag * other.imag,
      this.real * other.imag + this.imag * other.real,
    );
  }

  div(other: Complex): Complex {
    const denom = other.real * other.real + other.imag * other.imag;
    if (denom === 0) throw new Error('Complex division by zero');
    return new Complex(
      (this.real * other.real + this.imag * other.imag) / denom,
      (this.imag * other.real - this.real * other.imag) / denom,
    );
  }

  magnitude(): number {
    return Math.sqrt(this.real * this.real + this.imag * this.imag);
  }

  phase(): number {
    return Math.atan2(this.imag, this.real);
  }

  conjugate(): Complex {
    return new Complex(this.real, -this.imag);
  }

  scale(s: number): Complex {
    return new Complex(this.real * s, this.imag * s);
  }

  static fromPolar(mag: number, phase: number): Complex {
    return new Complex(mag * Math.cos(phase), mag * Math.sin(phase));
  }

  static readonly zero = new Complex(0, 0);
  static readonly one = new Complex(1, 0);
  static readonly j = new Complex(0, 1);
}

// ────────────────────────────────────────────────────────────────
// ComplexMatrix — dense matrix of Complex entries with LU solver
// ────────────────────────────────────────────────────────────────

export class ComplexMatrix {
  readonly rows: number;
  readonly cols: number;
  /** Stored as flat array: real and imaginary parts interleaved per cell. */
  private re: Float64Array;
  private im: Float64Array;

  constructor(rows: number, cols: number) {
    this.rows = rows;
    this.cols = cols;
    const len = rows * cols;
    this.re = new Float64Array(len);
    this.im = new Float64Array(len);
  }

  get(i: number, j: number): Complex {
    const idx = i * this.cols + j;
    return new Complex(this.re[idx], this.im[idx]);
  }

  set(i: number, j: number, v: Complex): void {
    const idx = i * this.cols + j;
    this.re[idx] = v.real;
    this.im[idx] = v.imag;
  }

  addTo(i: number, j: number, v: Complex): void {
    const idx = i * this.cols + j;
    this.re[idx] += v.real;
    this.im[idx] += v.imag;
  }

  addRealTo(i: number, j: number, v: number): void {
    this.re[i * this.cols + j] += v;
  }

  clone(): ComplexMatrix {
    const m = new ComplexMatrix(this.rows, this.cols);
    m.re.set(this.re);
    m.im.set(this.im);
    return m;
  }

  /**
   * Solve  A * x = b  using LU decomposition with partial pivoting.
   *
   * Works on a copy — does not modify the matrix.
   */
  solve(b: Complex[]): Complex[] {
    const n = this.rows;
    if (n !== this.cols) throw new Error('ComplexMatrix must be square to solve');
    if (b.length !== n) throw new Error('RHS length must match matrix dimension');

    // Working copy as 2-D Complex arrays (small n, so fine)
    const Are: number[][] = [];
    const Aim: number[][] = [];
    for (let i = 0; i < n; i++) {
      Are[i] = new Array<number>(n);
      Aim[i] = new Array<number>(n);
      for (let j = 0; j < n; j++) {
        const idx = i * n + j;
        Are[i][j] = this.re[idx];
        Aim[i][j] = this.im[idx];
      }
    }

    const bRe = b.map((c) => c.real);
    const bIm = b.map((c) => c.imag);

    // --- LU factorisation with partial pivoting ---
    for (let k = 0; k < n; k++) {
      // Find pivot (largest magnitude in column k, rows k..n-1)
      let maxMag = Are[k][k] * Are[k][k] + Aim[k][k] * Aim[k][k];
      let maxRow = k;
      for (let i = k + 1; i < n; i++) {
        const mag = Are[i][k] * Are[i][k] + Aim[i][k] * Aim[i][k];
        if (mag > maxMag) {
          maxMag = mag;
          maxRow = i;
        }
      }

      if (maxMag < 1e-36) {
        throw new Error(`Singular complex matrix at column ${k}`);
      }

      // Swap rows
      if (maxRow !== k) {
        let tmp: number[];
        tmp = Are[k]; Are[k] = Are[maxRow]; Are[maxRow] = tmp;
        tmp = Aim[k]; Aim[k] = Aim[maxRow]; Aim[maxRow] = tmp;
        let t: number;
        t = bRe[k]; bRe[k] = bRe[maxRow]; bRe[maxRow] = t;
        t = bIm[k]; bIm[k] = bIm[maxRow]; bIm[maxRow] = t;
      }

      // Pivot element
      const pkr = Are[k][k];
      const pki = Aim[k][k];
      const pmag2 = pkr * pkr + pki * pki;

      for (let i = k + 1; i < n; i++) {
        // factor = A[i][k] / A[k][k]
        const air = Are[i][k];
        const aii = Aim[i][k];
        const fr = (air * pkr + aii * pki) / pmag2;
        const fi = (aii * pkr - air * pki) / pmag2;

        Are[i][k] = fr;
        Aim[i][k] = fi;

        for (let j = k + 1; j < n; j++) {
          // A[i][j] -= factor * A[k][j]
          Are[i][j] -= fr * Are[k][j] - fi * Aim[k][j];
          Aim[i][j] -= fr * Aim[k][j] + fi * Are[k][j];
        }

        // b[i] -= factor * b[k]
        bRe[i] -= fr * bRe[k] - fi * bIm[k];
        bIm[i] -= fr * bIm[k] + fi * bRe[k];
      }
    }

    // --- Back-substitution ---
    const xRe = new Array<number>(n);
    const xIm = new Array<number>(n);

    for (let i = n - 1; i >= 0; i--) {
      let sr = bRe[i];
      let si = bIm[i];
      for (let j = i + 1; j < n; j++) {
        sr -= Are[i][j] * xRe[j] - Aim[i][j] * xIm[j];
        si -= Aim[i][j] * xRe[j] + Are[i][j] * xIm[j];
      }
      // x[i] = sum / A[i][i]
      const dr = Are[i][i];
      const di = Aim[i][i];
      const dmag2 = dr * dr + di * di;
      xRe[i] = (sr * dr + si * di) / dmag2;
      xIm[i] = (si * dr - sr * di) / dmag2;
    }

    return xRe.map((r, i) => new Complex(r, xIm[i]));
  }

  /** Create an n x n zero complex matrix. */
  static zeros(n: number): ComplexMatrix {
    return new ComplexMatrix(n, n);
  }

  /** Create an n x n complex identity matrix. */
  static identity(n: number): ComplexMatrix {
    const m = new ComplexMatrix(n, n);
    for (let i = 0; i < n; i++) {
      m.set(i, i, Complex.one);
    }
    return m;
  }
}
