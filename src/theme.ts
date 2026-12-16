import tokens from './tokens.json';

export const color = tokens.color;
export const radius = tokens.radius;
export const touch = tokens.touch;
export const space = tokens.space;
export const type = tokens.type;

export const shadow = {
  card: { shadowColor: color.text, shadowOpacity: 0.18, shadowRadius: 0, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  pop: { shadowColor: color.text, shadowOpacity: 0.25, shadowRadius: 16, shadowOffset: { width: 0, height: 12 }, elevation: 10 },
};

export const text = (size: keyof typeof tokens.type, c: string = color.text) => ({
  fontSize: tokens.type[size].size,
  lineHeight: tokens.type[size].line,
  fontWeight: String(tokens.type[size].weight) as '600' | '800' | '900',
  color: c,
});
