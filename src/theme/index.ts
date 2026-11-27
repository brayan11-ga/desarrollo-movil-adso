export const COLORS = {
  background: "#F0F9FF",
  surface: "#FFFFFF",
  primary: "#0369A1",
  primarySoft: "#E0F2FE",
  onPrimary: "#FFFFFF",
  subtitle: "#52677B",
  text: "#0C2942",
  textSecondary: "#52677B",
  muted: "#64748B",
  placeholder: "#52677B",
  border: "#D7E6F0",
  accent: "#38BDF8",
  error: "#B91C1C",
} as const;

export const TYPOGRAPHY = {
  size: {
    caption: 12,
    small: 13,
    body: 15,
    subtitle: 15,
    brand: 18,
    heading: 20,
    sectionHeading: 23,
    screenTitle: 28,
    title: 38,
  },
  weight: {
    regular: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
    heavy: "800",
  },
  lineHeight: {
    small: 18,
    body: 23,
    subtitle: 23,
    brand: 24,
    heading: 26,
    sectionHeading: 29,
    screenTitle: 34,
    title: 44,
  },
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 22,
  section: 24,
  heroTop: 24,
  heroBottom: 32,
  card: 16,
} as const;
