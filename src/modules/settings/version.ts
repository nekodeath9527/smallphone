import packageJson from '../../../package.json';

/** 与 package.json / manifest.json 保持一致的显示版本。 */
export const SMALLPHONE_VERSION: string =
  typeof packageJson.version === 'string' && packageJson.version !== ''
    ? packageJson.version
    : '1.10.0';
