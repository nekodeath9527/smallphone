import type { Component } from 'vue';
import type { ModuleId } from '../shared/types';

/**
 * Every feature module exposes exactly one public entry from `src/modules/<id>/index.ts`.
 * Other modules may not import this module's internal files.
 */
export interface PhoneModule {
  id: ModuleId;
  title: string;
  /** A single emoji or short icon token keeps this independent of icon libraries. */
  icon: string;
  order: number;
  component: Component;
  /**
   * 'none' = the module draws its own old-phone header (messages / settings).
   * Omitted = the shell wraps it with the default old-style app header.
   */
  chrome?: 'default' | 'none';
}
