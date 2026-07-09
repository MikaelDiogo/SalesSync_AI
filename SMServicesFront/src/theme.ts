import { createTheme, type MantineColorsTuple } from '@mantine/core';

/* Approximations of the oklch values used in Lovable's CSS variables */
const navy: MantineColorsTuple = [
  '#eef0f8', '#d4d9ef', '#a9b2df', '#7d8bcf', '#5e6cbf',
  '#4757b2', '#3848a5', '#2c3990', '#1e2a7a', '#131c65',
];

export const theme = createTheme({
  primaryColor: 'navy',
  colors: { navy },
  fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
  headings: { fontFamily: "'Sora', ui-sans-serif, system-ui, sans-serif" },
  defaultRadius: 'lg',
  radius: { lg: '0.75rem', md: '0.5rem', sm: '0.375rem' },
  components: {
    Card: {
      defaultProps: { withBorder: false, shadow: undefined },
    },
    Skeleton: {
      styles: { root: { '&::before': { background: 'var(--muted)' }, '&::after': { background: 'var(--border)' } } },
    },
  },
});
