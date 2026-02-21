/**
 * Dense Matrix with LU decomposition and partial pivoting.
 *
 * Used by the MNA solver for both real-valued DC/transient analysis
 * and as the underlying storage format for system matrices.
 */
export class Matrix {
  readonly rows: number;
  readonly cols: number;
  private data: Float64Array;

  constructor(rows: number, cols: number) {
    this.rows = rows;
    this.cols = cols;
    this.data = new Float64Array(rows * cols);
  }

  /** Get element at (i, j). */
  get(i: number, j: number): number {
    return this.data[i * this.cols + j];
  }

  /** Set element at (i, j) to v. */
  set(i: number, j: number, v: number): void {
    this.data[i * this.cols + j] = v;
  }

  /** Add v to element at (i, j):  M[i][j] += v */
  addTo(i: number, j: number, v: number): void {
    this.data[i * this.cols + j] += v;
  }

  /** Create a deep copy. */
  clone(): Matrix {
    const m = new Matrix(this.rows, this.cols);
    m.data.set(this.data);
    return m;
  }

  /**
   * Solve the linear system  A * x = b  using LU decomposition with
   * partial pivoting (PA = LU).
   *
   * This method does NOT modify the matrix in-place; it works on a copy.
   *
   * @param b  Right-hand side vector of length `rows`.
   * @returns  Solution vector x of length `rows`.
   * @throws  If the matrix is singular.
   */
  solve(b: number[]): number[] {
    const n = this.rows;
    if (n !== this.cols) {
      throw new Error('Matrix must be square to solve');
    }
    if (b.length !== n) {
      throw new Error('RHS vector length must match matrix dimension');
    }

    // Copy matrix into a working array (column-major would be faster for
    // large matrices but row-major is fine for the sizes we deal with).
    const A: number[][] = [];
    for (let i = 0; i < n; i++) {
      A[i] = new Array<number>(n);
      for (let j = 0; j < n; j++) {
        A[i][j] = this.get(i, j);
      }
    }

    // Copy RHS
    const rhs = b.slice();

    // Pivot row permutation
    const piv: number[] = new Array(n);
    for (let i = 0; i < n; i++) piv[i] = i;

    // --- LU factorisation with partial pivoting ---
    for (let k = 0; k < n; k++) {
      // Find pivot
      let maxVal = Math.abs(A[k][k]);
      let maxRow = k;
      for (let i = k + 1; i < n; i++) {
        const v = Math.abs(A[i][k]);
        if (v > maxVal) {
          maxVal = v;
          maxRow = i;
        }
      }

      if (maxVal < 1e-18) {
        throw new Error(`Singular matrix encountered at column ${k}`);
      }

      // Swap rows in A, piv, and rhs
      if (maxRow !== k) {
        const tmpRow = A[k]; A[k] = A[maxRow]; A[maxRow] = tmpRow;
        const tmpP = piv[k]; piv[k] = piv[maxRow]; piv[maxRow] = tmpP;
        const tmpB = rhs[k]; rhs[k] = rhs[maxRow]; rhs[maxRow] = tmpB;
      }

      // Eliminate below pivot
      const akk = A[k][k];
      for (let i = k + 1; i < n; i++) {
        const factor = A[i][k] / akk;
        A[i][k] = factor; // store L factor in lower triangle
        for (let j = k + 1; j < n; j++) {
          A[i][j] -= factor * A[k][j];
        }
        rhs[i] -= factor * rhs[k];
      }
    }

    // --- Back-substitution (U * x = modified rhs) ---
    const x = new Array<number>(n);
    for (let i = n - 1; i >= 0; i--) {
      let sum = rhs[i];
      for (let j = i + 1; j < n; j++) {
        sum -= A[i][j] * x[j];
      }
      x[i] = sum / A[i][i];
    }

    return x;
  }

  /** Create an n x n zero matrix. */
  static zeros(n: number): Matrix {
    return new Matrix(n, n);
  }

  /** Create an n x n identity matrix. */
  static identity(n: number): Matrix {
    const m = new Matrix(n, n);
    for (let i = 0; i < n; i++) {
      m.set(i, i, 1);
    }
    return m;
  }
}
