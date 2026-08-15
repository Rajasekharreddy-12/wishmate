import { describe, it, expect } from 'vitest';
import { renderTemplate, validateTemplate, getAvailablePlaceholders } from '@/lib/templates/render';

describe('renderTemplate', () => {
  it('replaces {{name}} placeholder', () => {
    const result = renderTemplate('Happy Birthday, {{name}}!', { name: 'John' });
    expect(result).toBe('Happy Birthday, John!');
  });

  it('replaces multiple placeholders', () => {
    const result = renderTemplate('Hi {{name}}, turning {{age}}!', { name: 'Jane', age: '30' });
    expect(result).toBe('Hi Jane, turning 30!');
  });

  it('handles missing variables gracefully', () => {
    const result = renderTemplate('Hi {{name}}, age {{age}}', { name: 'John' });
    expect(result).toBe('Hi John, age ');
  });

  it('strips unrecognized placeholders', () => {
    const result = renderTemplate('Hi {{name}}, {{unknown}} value', { name: 'John' });
    expect(result).toBe('Hi John,  value');
  });

  it('escapes HTML in variable values', () => {
    const result = renderTemplate('Hi {{name}}', { name: '<script>alert("xss")</script>' });
    expect(result).not.toContain('<script>');
    expect(result).toContain('&lt;script&gt;');
  });

  it('handles empty template', () => {
    const result = renderTemplate('', { name: 'John' });
    expect(result).toBe('');
  });

  it('handles template with no placeholders', () => {
    const result = renderTemplate('Happy Birthday!', { name: 'John' });
    expect(result).toBe('Happy Birthday!');
  });

  it('replaces all occurrences of same placeholder', () => {
    const result = renderTemplate('{{name}} is great. {{name}} forever!', { name: 'Alice' });
    expect(result).toBe('Alice is great. Alice forever!');
  });
});

describe('validateTemplate', () => {
  it('validates a correct template', () => {
    const result = validateTemplate('Happy Birthday, {{name}}!');
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('rejects empty template', () => {
    const result = validateTemplate('');
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('warns about unknown placeholders', () => {
    const result = validateTemplate('Hi {{name}}, {{foo}} bar');
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('{{foo}}'))).toBe(true);
  });

  it('accepts all valid placeholders', () => {
    const result = validateTemplate('{{name}} is {{age}} and is a {{relationship}}');
    expect(result.valid).toBe(true);
  });

  it('rejects templates over 2000 chars', () => {
    const result = validateTemplate('a'.repeat(2001));
    expect(result.valid).toBe(false);
  });
});

describe('getAvailablePlaceholders', () => {
  it('returns expected placeholders', () => {
    const placeholders = getAvailablePlaceholders();
    const names = placeholders.map(p => p.name);
    expect(names).toContain('{{name}}');
    expect(names).toContain('{{age}}');
    expect(names).toContain('{{relationship}}');
  });

  it('each placeholder has a description', () => {
    const placeholders = getAvailablePlaceholders();
    placeholders.forEach(p => {
      expect(p.description).toBeTruthy();
      expect(p.description.length).toBeGreaterThan(0);
    });
  });
});
