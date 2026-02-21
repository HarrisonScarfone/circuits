/**
 * Union-Find (Disjoint Set Union) data structure.
 *
 * Used during netlist extraction to group pins and wire endpoints that
 * are at the same grid position into the same electrical node.
 *
 * Implements union by rank with path compression for near-O(1) amortised
 * find and union operations.
 */

export class UnionFind<T> {
  private parent: Map<string, string>;
  private rank: Map<string, number>;
  private valueMap: Map<string, T>;
  private keyFn: (val: T) => string;

  /**
   * @param keyFn  Function that converts a value to a unique string key.
   */
  constructor(keyFn: (val: T) => string) {
    this.parent = new Map();
    this.rank = new Map();
    this.valueMap = new Map();
    this.keyFn = keyFn;
  }

  /** Add a new element. If it already exists, this is a no-op. */
  makeSet(value: T): void {
    const key = this.keyFn(value);
    if (this.parent.has(key)) return;
    this.parent.set(key, key);
    this.rank.set(key, 0);
    this.valueMap.set(key, value);
  }

  /**
   * Find the representative (root) key of the set containing `value`.
   * Uses path compression.
   */
  find(value: T): string {
    const key = this.keyFn(value);
    return this.findByKey(key);
  }

  /** Find by key string (internal). */
  private findByKey(key: string): string {
    let root = key;
    // Chase parent pointers to root
    while (this.parent.get(root) !== root) {
      root = this.parent.get(root)!;
    }
    // Path compression
    let current = key;
    while (current !== root) {
      const next = this.parent.get(current)!;
      this.parent.set(current, root);
      current = next;
    }
    return root;
  }

  /**
   * Union the sets containing `a` and `b`.
   * Uses union by rank.
   */
  union(a: T, b: T): void {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA === rootB) return;

    const rankA = this.rank.get(rootA) ?? 0;
    const rankB = this.rank.get(rootB) ?? 0;

    if (rankA < rankB) {
      this.parent.set(rootA, rootB);
    } else if (rankA > rankB) {
      this.parent.set(rootB, rootA);
    } else {
      this.parent.set(rootB, rootA);
      this.rank.set(rootA, rankA + 1);
    }
  }

  /**
   * Check if two values are in the same set.
   */
  connected(a: T, b: T): boolean {
    return this.find(a) === this.find(b);
  }

  /**
   * Get all distinct sets, each as an array of values.
   */
  getSets(): Map<string, T[]> {
    const sets = new Map<string, T[]>();
    for (const [key, value] of this.valueMap.entries()) {
      const root = this.findByKey(key);
      if (!sets.has(root)) {
        sets.set(root, []);
      }
      sets.get(root)!.push(value);
    }
    return sets;
  }

  /**
   * Get the value associated with a key.
   */
  getValue(key: string): T | undefined {
    return this.valueMap.get(key);
  }

  /**
   * Check if a value has been added with makeSet.
   */
  has(value: T): boolean {
    return this.parent.has(this.keyFn(value));
  }
}
