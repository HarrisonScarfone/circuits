import type { ComponentType, ComponentTemplate } from '../../types';
import { resistorTemplate } from './resistor';
import { capacitorTemplate } from './capacitor';
import { inductorTemplate } from './inductor';
import { voltageSourceTemplate } from './voltage-source';
import { currentSourceTemplate } from './current-source';
import { groundTemplate } from './ground';
import { diodeTemplate } from './diode';
import { opampTemplate } from './opamp';
import { bjtNpnTemplate } from './bjt-npn';
import { bjtPnpTemplate } from './bjt-pnp';
import { nmosTemplate } from './nmos';
import { pmosTemplate } from './pmos';
import { mutualInductanceTemplate } from './mutual-inductance';
import { digitalTemplates } from './digital-gates';
import { controlsTemplates } from './control-blocks';
import { instrumentTemplates } from './instruments';

/**
 * All component templates, ordered by category.
 */
const allTemplates: ComponentTemplate[] = [
  // Passive components
  resistorTemplate,
  capacitorTemplate,
  inductorTemplate,

  // Sources
  voltageSourceTemplate,
  currentSourceTemplate,

  // Semiconductors
  diodeTemplate,
  opampTemplate,
  bjtNpnTemplate,
  bjtPnpTemplate,
  nmosTemplate,
  pmosTemplate,

  // Special
  groundTemplate,
  mutualInductanceTemplate,
  ...instrumentTemplates,

  // Digital components
  ...digitalTemplates,

  // Control system blocks
  ...controlsTemplates,
];

/**
 * Central registry mapping each ComponentType to its full template definition.
 */
export const componentRegistry: Map<ComponentType, ComponentTemplate> = new Map(
  allTemplates.map((t) => [t.type, t]),
);

/**
 * Look up a component template by type.
 *
 * @throws Error if the type is not registered.
 */
export function getTemplate(type: ComponentType): ComponentTemplate {
  const template = componentRegistry.get(type);
  if (!template) {
    throw new Error(`Unknown component type: "${type}". No template registered.`);
  }
  return template;
}
