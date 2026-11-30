// Some models use full-width citation brackets despite an ASCII prompt example.
export const normalizeCitations = (text: string) => text.replace(/【S(\d+)】/g, "[S$1]");
export const citationNumbers = (text: string) => [...normalizeCitations(text).matchAll(/\[S(\d+)\]/g)].map((match) => Number(match[1]));
