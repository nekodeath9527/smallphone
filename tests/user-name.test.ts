import { describe, expect, it } from 'vitest';
import { resolvePhoneUserDisplayName } from '../src/shared/user-name';

describe('phone user display name', () => {
  it('prefers a real nickname', () => {
    expect(resolvePhoneUserDisplayName({ nickname: '老猫', name: '{{user}}' })).toBe('老猫');
  });

  it('resolves macro-only names instead of showing raw {{user}}', () => {
    expect(resolvePhoneUserDisplayName({ nickname: '', name: '{{user}}' })).toBe('我');
    expect(resolvePhoneUserDisplayName({ name: '{{User}}' })).toBe('我');
    expect(resolvePhoneUserDisplayName({ nickname: '{{user}}', name: '{{user}}' })).toBe('我');
  });

  it('keeps a normal name and expands an embedded macro', () => {
    expect(resolvePhoneUserDisplayName({ name: 'User' })).toBe('User');
    expect(resolvePhoneUserDisplayName({ name: '{{user}}的日常' })).toBe('我的日常');
  });

  it('falls back safely for missing or malformed users', () => {
    expect(resolvePhoneUserDisplayName(null)).toBe('我');
    expect(resolvePhoneUserDisplayName(undefined)).toBe('我');
    expect(resolvePhoneUserDisplayName({ name: '   ' })).toBe('我');
  });
});
