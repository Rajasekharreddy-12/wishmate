const ALLOWED_PLACEHOLDERS: Record<string, string> = {
  name: 'Recipient\'s name',
  age: 'Recipient\'s age (if birth year known)',
  relationship: 'Relationship type',
};

/**
 * Render a template string by replacing allowed placeholders.
 * - Only {{name}}, {{age}}, {{relationship}} are supported
 * - HTML in variable values is escaped
 * - Unrecognized placeholders are stripped
 */
export function renderTemplate(template: string, variables: Record<string, string>): string {
  // First, replace known placeholders
  let result = template;

  for (const [key, description] of Object.entries(ALLOWED_PLACEHOLDERS)) {
    const placeholder = `{{${key}}}`;
    if (result.includes(placeholder)) {
      const value = variables[key] ?? '';
      result = result.replaceAll(placeholder, escapeHtml(value));
    }
  }

  // Strip any remaining unrecognized {{ ... }} patterns
  result = result.replace(/\{\{[^}]*\}\}/g, '');

  return result;
}

/**
 * Escape HTML special characters to prevent XSS
 */
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Get list of available placeholders with descriptions
 */
export function getAvailablePlaceholders(): Array<{ name: string; description: string }> {
  return Object.entries(ALLOWED_PLACEHOLDERS).map(([name, description]) => ({
    name: `{{${name}}}`,
    description,
  }));
}

/**
 * Validate a template string for correct placeholder usage
 */
export function validateTemplate(template: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!template || template.trim().length === 0) {
    errors.push('Template content cannot be empty');
    return { valid: false, errors };
  }

  if (template.length > 2000) {
    errors.push('Template must be under 2000 characters');
  }

  // Check for unknown placeholders
  const placeholderPattern = /\{\{(\w+)\}\}/g;
  let match;
  while ((match = placeholderPattern.exec(template)) !== null) {
    const name = match[1];
    if (!ALLOWED_PLACEHOLDERS[name]) {
      errors.push(`Unknown placeholder: {{${name}}}. Allowed: ${Object.keys(ALLOWED_PLACEHOLDERS).map(k => `{{${k}}}`).join(', ')}`);
    }
  }

  // Check for malformed placeholders
  const malformed = template.match(/\{\{[^}]*$/gm);
  if (malformed) {
    errors.push('Template contains unclosed placeholder brackets');
  }

  return { valid: errors.length === 0, errors };
}
