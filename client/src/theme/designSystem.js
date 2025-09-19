// Expenzo Design System (Updated Color Palette)
export const lightTheme = {
  primary: "#7C3AED",   // Royal Purple
  secondary: "#06B6D4", // Cyan Blue
  accent: "#F43F5E",    // Coral Pink
  background: "#FDF6E3",
  surface: "#FFFFFF",
  textMain: "#1E293B",
  textMuted: "#64748B",
  success: "#34D399",
  warning: "#FB923C",
  danger: "#DC2626",
  text: '#1E293B', // Dark Slate (same as textMain)
  cardBg: 'rgba(255,255,255,0.7)', // Glassmorphism
  shadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
  border: 'rgba(124, 58, 237, 0.15)',
};

export const darkTheme = {
  primary: "#A855F7",   // Lighter Purple for dark mode
  secondary: "#22D3EE", // Lighter Cyan for dark mode
  accent: "#FB7185",    // Lighter Coral for dark mode
  background: "#0F172A", // Dark Navy
  surface: "#1E293B",   // Dark Slate
  textMain: "#F8FAFC",  // Light Gray
  textMuted: "#94A3B8", // Medium Gray
  success: "#4ADE80",   // Lighter Green
  warning: "#FBBF24",   // Lighter Orange
  danger: "#F87171",    // Lighter Red
  text: '#F8FAFC',      // Light Gray
  cardBg: 'rgba(30, 41, 59, 0.8)', // Dark Glassmorphism
  shadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
  border: 'rgba(168, 85, 247, 0.2)',
};

// Default export for backward compatibility
export const colors = lightTheme;

export const spacing = {
  xs: '0.5rem',
  sm: '1rem',
  md: '2rem',
  lg: '3rem',
  xl: '4rem',
};

export const radii = {
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
};

export const glassmorphism = {
  background: 'rgba(255,255,255,0.7)',
  backdropFilter: 'blur(12px)',
  boxShadow: colors.shadow,
  borderRadius: radii.md,
  border: `1px solid ${colors.border}`,
};

export const font = {
  family: 'Inter, Segoe UI, Arial, sans-serif',
  size: {
    base: '1rem',
    lg: '1.5rem',
    xl: '2.5rem',
  },
  weight: {
    normal: 400,
    bold: 700,
  },
};
