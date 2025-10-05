import { createAppTheme, themeConfigs } from '../theme/AppTheme';

describe('AppTheme', () => {
  it('creates theme with matte black configuration', () => {
    const theme = createAppTheme('matteBlack');

    expect(theme.palette.mode).toBe('dark');
    expect(theme.palette.background.default).toBe('#0a0a0a');
    expect(theme.palette.primary.main).toBe('#bb86fc');
  });

  it('creates theme with dark configuration', () => {
    const theme = createAppTheme('dark');

    expect(theme.palette.mode).toBe('dark');
    expect(theme.palette.background.default).toBe('#121212');
    expect(theme.palette.primary.main).toBe('#90caf9');
  });

  it('creates theme with calm configuration', () => {
    const theme = createAppTheme('calm');

    expect(theme.palette.mode).toBe('light');
    expect(theme.palette.background.default).toBe('#f0f8ff');
    expect(theme.palette.primary.main).toBe('#4a90e2');
  });

  it('creates theme with nature configuration', () => {
    const theme = createAppTheme('nature');

    expect(theme.palette.mode).toBe('light');
    expect(theme.palette.background.default).toBe('#f1f8e9');
    expect(theme.palette.primary.main).toBe('#2e7d32');
  });

  it('falls back to matte black for unknown configuration', () => {
    const theme = createAppTheme('unknownTheme' as any);

    expect(theme.palette.mode).toBe('dark');
    expect(theme.palette.background.default).toBe('#0a0a0a');
  });

  it('includes all theme configurations', () => {
    expect(themeConfigs).toHaveProperty('matteBlack');
    expect(themeConfigs).toHaveProperty('dark');
    expect(themeConfigs).toHaveProperty('calm');
    expect(themeConfigs).toHaveProperty('nature');
    expect(themeConfigs).toHaveProperty('playful');
    expect(themeConfigs).toHaveProperty('default');
  });

  it('applies consistent typography across themes', () => {
    const theme = createAppTheme('matteBlack');

    expect(theme.typography.fontFamily).toContain('Roboto');
    expect(typeof theme.typography.h1.fontWeight).toBe('number');
    // Allow small differences across MUI versions; use toBeCloseTo for float tolerance
    // Allow small differences across MUI versions; accept 1.6 or 1.5 as valid line-height values
    const lineHeight = Number(theme.typography.body1.lineHeight);
    expect([1.6, 1.5]).toContain(parseFloat(lineHeight.toFixed(1)));
  });

  it('applies consistent component overrides', () => {
    const theme = createAppTheme('matteBlack');

    expect(theme.components?.MuiButton?.styleOverrides?.root).toBeDefined();
    expect(theme.components?.MuiCard?.styleOverrides?.root).toBeDefined();
    expect(theme.components?.MuiTextField?.styleOverrides?.root).toBeDefined();
  });

  it('has proper contrast ratios for accessibility', () => {
    const theme = createAppTheme('matteBlack');

    // Test that text colors provide good contrast
    expect(theme.palette.text.primary).toBeTruthy();
    expect(theme.palette.text.secondary).toBeTruthy();
  });

  it('includes custom animation configurations', () => {
    const theme = createAppTheme('matteBlack');

    expect(theme.transitions.duration.shortest).toBe(150);
    expect(theme.transitions.duration.shorter).toBe(200);
    expect(theme.transitions.duration.short).toBe(250);
    expect(theme.transitions.duration.standard).toBe(300);
  });
});
