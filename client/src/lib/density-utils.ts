export type LayoutDensity = 'compact' | 'standard' | 'spacious';

export const DENSITY_OPTIONS = [
  { value: 'compact', label: 'Compact' },
  { value: 'standard', label: 'Standard' },
  { value: 'spacious', label: 'Spacious' },
] as const;

export function getDensityClasses(density: LayoutDensity = 'standard'): {
  textSize: string;
  lineHeight: string;
  spacing: string;
} {
  switch (density) {
    case 'compact':
      return {
        textSize: 'text-sm',
        lineHeight: 'leading-snug',
        spacing: 'space-y-1',
      };
    case 'spacious':
      return {
        textSize: 'text-base',
        lineHeight: 'leading-relaxed',
        spacing: 'space-y-3',
      };
    case 'standard':
    default:
      return {
        textSize: 'text-sm',
        lineHeight: 'leading-normal',
        spacing: 'space-y-2',
      };
  }
}
