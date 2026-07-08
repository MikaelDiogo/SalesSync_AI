import { createTheme, type MantineColorsTuple } from '@mantine/core';

const navy: MantineColorsTuple = [
  '#EEF2FF',
  '#D8E2FF',
  '#B0C4FF',
  '#87A5FF',
  '#6589FF',
  '#4D73F5',
  '#3758E0',
  '#2542C4',
  '#1B2B5F',
  '#0F1A3A',
];

export const theme = createTheme({
  primaryColor: 'navy',
  colors: { navy },
  fontFamily: 'Inter, system-ui, sans-serif',
  headings: { fontFamily: 'Inter, system-ui, sans-serif' },
  defaultRadius: 'md',
  components: {
    Card: {
      defaultProps: { shadow: 'sm', withBorder: true },
    },
    Button: {
      defaultProps: { radius: 'md' },
    },
  },
});
