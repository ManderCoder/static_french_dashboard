export function sanitizeAccountDropdownLabel(displayLabel: string): string {
  let s = displayLabel.trim();
  s = s.replace(/\s*\(CHALLENGE\)\s*$/i, "");
  s = s.replace(/\s*[-–—|]\s*challenge\b.*$/i, "");
  s = s.replace(/\s+challenge\b.*$/i, "");
  s = s.trim();
  return s || displayLabel.trim();
}

export function shortSelectedAccountLabel(displayLabel: string, maxChars = 5): string {
  const s = sanitizeAccountDropdownLabel(displayLabel);
  return s.slice(0, maxChars);
}
