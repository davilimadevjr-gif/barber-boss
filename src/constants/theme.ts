// Centralized design tokens — reference these instead of hardcoded values

export const theme = {
  colors: {
    primary: 'hsl(40, 70%, 50%)',
    primaryDark: 'hsl(40, 60%, 35%)',
    primaryLight: 'hsl(40, 80%, 55%)',
    primaryAlpha12: 'hsl(40 70% 50% / 0.12)',
    primaryAlpha20: 'hsl(40 70% 50% / 0.20)',
    success: 'hsl(142, 71%, 40%)',
    successAlpha20: 'hsl(142 71% 40% / 0.20)',
    warning: 'hsl(38, 92%, 50%)',
    warningAlpha15: 'hsl(38 92% 50% / 0.15)',
    info: 'hsl(210, 100%, 52%)',
    infoAlpha15: 'hsl(210 100% 52% / 0.15)',
    danger: 'hsl(0, 72%, 51%)',
    dangerAlpha10: 'hsl(0 72% 51% / 0.10)',
    text: {
      primary: 'hsl(220, 15%, 15%)',
      secondary: 'hsl(220, 10%, 46%)',
      muted: 'hsl(220, 10%, 60%)',
    },
    background: {
      primary: 'hsl(0, 0%, 100%)',
      secondary: 'hsl(220, 14%, 96%)',
    },
    border: 'hsl(220, 13%, 91%)',
  },
  borderRadius: {
    sm: '6px',
    md: '10px',
    lg: '14px',
    xl: '0.75rem',
    full: '999px',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '24px',
  },
  chart: {
    tooltipStyle: {
      backgroundColor: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      color: '#1f2937',
      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
    },
    gridColor: '#e5e7eb',
    axisColor: '#9ca3af',
  },
} as const

export const CHART_TOOLTIP_STYLE = theme.chart.tooltipStyle
export const CHART_GRID_COLOR = theme.chart.gridColor
export const CHART_AXIS_COLOR = theme.chart.axisColor
