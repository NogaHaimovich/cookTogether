// Best-effort recipe text parser.
// Looks for an "Ingredients" header and a "Steps/Instructions/Method" header.
// Falls back to bullet-detection vs. long-sentence detection.
export function parseRecipe(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length === 0) return null;

  const title = lines[0].replace(/^#+\s*/, '').replace(/\*+/g, '').trim();

  let ingredients = [];
  let steps = [];

  const lower = lines.map(l => l.toLowerCase());
  const ingIdx  = lower.findIndex(l => /^ingredient/i.test(l));
  const stepIdx = lower.findIndex(l => /^(steps?|instructions?|method|directions?|preparation)\b/i.test(l));

  if (ingIdx !== -1 && stepIdx !== -1 && stepIdx > ingIdx) {
    ingredients = lines.slice(ingIdx + 1, stepIdx)
      .map(l => l.replace(/^[-•*\d.)]+\s*/, '').trim())
      .filter(Boolean);
    steps = lines.slice(stepIdx + 1)
      .map(l => l.replace(/^\d+[).\s]+/, '').trim())
      .filter(Boolean);
  } else {
    const body = lines.slice(1);
    body.forEach(l => {
      const cleaned = l.replace(/^[-•*]\s*/, '').replace(/^\d+[).\s]+/, '').trim();
      if (cleaned.length < 80 && /^[-•*\d]/.test(l)) {
        ingredients.push(cleaned);
      } else if (cleaned.length > 30) {
        steps.push(cleaned);
      } else if (cleaned.length > 0) {
        ingredients.push(cleaned);
      }
    });
  }

  if (ingredients.length === 0) ingredients = ['(see steps)'];
  if (steps.length === 0) steps = lines.slice(1);

  return { title: title || 'My Recipe', ingredients, steps };
}
