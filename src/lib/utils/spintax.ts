// ============================================
// Spintax Engine
// Generates unique message variants per customer
// ============================================

/**
 * Process spintax text and return a random variant
 * Input: "{Halo|Hai|Hey} Kak {nama}, {ada promo|info menarik}!"
 * Output: "Hai Kak Siti, info menarik!"
 */
export function processSpintax(text: string): string {
  // Match {option1|option2|option3} patterns
  return text.replace(/\{([^{}]+)\}/g, (_match, group: string) => {
    const options = group.split('|');
    const randomIndex = Math.floor(Math.random() * options.length);
    return options[randomIndex].trim();
  });
}

/**
 * Replace template variables with actual values
 * Variables: {nama}, {promo}, {harga}, {deadline}, {cta}, {cabang}
 */
export function replaceVariables(
  text: string,
  variables: Record<string, string>
): string {
  let result = text;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'gi'), value);
  }
  return result;
}

/**
 * Generate a unique message for a contact
 * First processes spintax, then replaces variables
 */
export function generateMessage(
  template: string,
  variables: Record<string, string>
): string {
  // First replace known variables (nama, etc.)
  const withVariables = replaceVariables(template, variables);
  // Then process spintax for remaining {option1|option2} patterns
  const withSpintax = processSpintax(withVariables);
  return withSpintax;
}

/**
 * Preview all possible spintax variants (for template preview)
 */
export function getSpintaxVariants(text: string, maxVariants: number = 5): string[] {
  const variants: Set<string> = new Set();
  // Generate multiple random variants
  for (let i = 0; i < maxVariants * 3 && variants.size < maxVariants; i++) {
    variants.add(processSpintax(text));
  }
  return Array.from(variants);
}

/**
 * Count total possible combinations in a spintax text
 */
export function countSpintaxCombinations(text: string): number {
  const matches = text.match(/\{([^{}]+)\}/g);
  if (!matches) return 1;

  return matches.reduce((total, match) => {
    const options = match.slice(1, -1).split('|');
    return total * options.length;
  }, 1);
}
