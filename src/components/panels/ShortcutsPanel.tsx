import React from 'react';

const shortcuts = [
  { category: 'General', items: [
    { key: 'Esc', action: 'Cancel / deselect / return to select mode' },
    { key: 'Ctrl+Z', action: 'Undo' },
    { key: 'Ctrl+Shift+Z', action: 'Redo' },
    { key: 'Ctrl+A', action: 'Select all' },
    { key: 'Delete', action: 'Delete selected items' },
  ]},
  { category: 'Modes', items: [
    { key: 'W', action: 'Wire drawing mode' },
    { key: 'D', action: 'Delete selected / enter delete mode' },
  ]},
  { category: 'Place Components', items: [
    { key: 'R', action: 'Place resistor' },
    { key: 'C', action: 'Place capacitor' },
    { key: 'L', action: 'Place inductor' },
    { key: 'K', action: 'Place mutual inductance' },
    { key: 'G', action: 'Place ground' },
    { key: 'V', action: 'Place voltage source' },
    { key: 'I', action: 'Place current source' },
    { key: 'Q', action: 'Cycle: NPN \u2192 PNP \u2192 cancel' },
    { key: 'M', action: 'Cycle: NMOS \u2192 PMOS \u2192 cancel' },
  ]},
  { category: 'Rotate', items: [
    { key: 'Ctrl+R', action: 'Rotate selected component(s)' },
    { key: 'R (in place mode)', action: 'Rotate ghost component' },
  ]},
];

export const ShortcutsPanel: React.FC = () => {
  return (
    <div className="shortcuts-panel">
      <div className="shortcuts-title">Keyboard Shortcuts</div>
      {shortcuts.map(group => (
        <div key={group.category} className="shortcuts-group">
          <div className="shortcuts-category">{group.category}</div>
          <table className="shortcuts-table">
            <tbody>
              {group.items.map(item => (
                <tr key={item.key}>
                  <td className="shortcut-key"><kbd>{item.key}</kbd></td>
                  <td className="shortcut-action">{item.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
};
