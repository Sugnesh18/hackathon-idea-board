export const encodeTags = (tags: string[]): string => {
  const clean = Array.from(
    new Set(tags.map((t) => t.trim().toLowerCase()).filter(Boolean))
  );
  return clean.length ? `,${clean.join(',')},` : '';
};

export const decodeTags = (stored: string): string[] =>
  stored.split(',').filter(Boolean);

export const tagFilter = (tag: string): string =>
  `,${tag.trim().toLowerCase()},`;
