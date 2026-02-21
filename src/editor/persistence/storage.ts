import type { CircuitState } from '../../types';

const STORAGE_KEY = 'circuit-simulator-autosave';
const FILE_VERSION = 1;

interface SaveFile {
  version: number;
  name: string;
  savedAt: string;
  circuit: CircuitState;
}

/**
 * Auto-save circuit to localStorage
 */
export function autoSave(circuit: CircuitState): void {
  try {
    const data: SaveFile = {
      version: FILE_VERSION,
      name: 'Autosave',
      savedAt: new Date().toISOString(),
      circuit,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    console.warn('Failed to auto-save circuit');
  }
}

/**
 * Load auto-saved circuit from localStorage
 */
export function loadAutoSave(): CircuitState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data: SaveFile = JSON.parse(raw);
    if (data.version !== FILE_VERSION) return null;
    return data.circuit;
  } catch {
    return null;
  }
}

/**
 * Export circuit to a JSON file for download
 */
export function exportToFile(circuit: CircuitState, name: string = 'circuit'): void {
  const data: SaveFile = {
    version: FILE_VERSION,
    name,
    savedAt: new Date().toISOString(),
    circuit,
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name}.circuit.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Import circuit from a JSON file
 */
export function importFromFile(): Promise<CircuitState> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) {
        reject(new Error('No file selected'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data: SaveFile = JSON.parse(reader.result as string);
          if (data.version !== FILE_VERSION) {
            reject(new Error('Unsupported file version'));
            return;
          }
          resolve(data.circuit);
        } catch {
          reject(new Error('Invalid circuit file'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    };
    input.click();
  });
}
