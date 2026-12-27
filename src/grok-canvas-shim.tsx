import React, {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
export type {
  ChangeEvent,
  CSSProperties,
  FocusEvent,
  FormEvent,
  KeyboardEvent,
  MouseEvent,
  PointerEvent,
  ReactNode,
  RefObject,
  SyntheticEvent,
} from "react";
export {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
};

export interface GrokTheme {
  kind: "light" | "dark";
  bg: { base: string; subtle: string; elevated: string };
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
    onColor: string;
    onPrimary: string;
    accent: string;
    success: string;
    warning: string;
    danger: string;
    accentDeep: string;
    successDeep: string;
    warningDeep: string;
    dangerDeep: string;
  };
  fill: {
    primary: string;
    primaryHover: string;
    secondary: string;
    secondaryHover: string;
    hover: string;
    pressed: string;
    accent: string;
    controlChecked: string;
    accentSubtle: string;
    successSubtle: string;
    warningSubtle: string;
    dangerSubtle: string;
  };
  border: { subtle: string; weak: string; default: string; strong: string; focus: string };
  font: { family: string; mono: string };
  weight: { regular: 400; medium: 500; semibold: 600 };
  radius: { sm: 4; md: 8; lg: 12; xl: 16; full: 9999 };
  dataviz: {
    categorical: string[];
    other: string;
    negative: string;
    singleSeriesRest: string;
    areaAlpha: string;
    bandAlpha: string;
    blueTint: string;
    blue5: string;
    sequential: string[];
    diverging: string[];
  };
  chart: [string, string, string, string];
}

const lightTheme: GrokTheme = {
  kind: "light",
  bg: { base: "#f8f4e8", subtle: "#efe9d6", elevated: "#fffdf7" },
  text: {
    primary: "#1e293b",
    secondary: "#475569",
    tertiary: "#64748b",
    onColor: "#ffffff",
    onPrimary: "#ffffff",
    accent: "#1d5f8a",
    success: "#157347",
    warning: "#9a6700",
    danger: "#b91c1c",
    accentDeep: "#0f4266",
    successDeep: "#0d5232",
    warningDeep: "#734d00",
    dangerDeep: "#8a1414",
  },
  fill: {
    primary: "#8b1e1e",
    primaryHover: "#721818",
    secondary: "#e8e0c8",
    secondaryHover: "#ddd3b5",
    hover: "rgba(30, 41, 59, 0.06)",
    pressed: "rgba(30, 41, 59, 0.12)",
    accent: "#1d5f8a",
    controlChecked: "#8b1e1e",
    accentSubtle: "#e0f2fe",
    successSubtle: "#dcfce7",
    warningSubtle: "#fef3c7",
    dangerSubtle: "#fee2e2",
  },
  border: {
    subtle: "#e5dec8",
    weak: "#ded5bc",
    default: "#cfc4a6",
    strong: "#9c8d6a",
    focus: "#8b1e1e",
  },
  font: {
    family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  weight: { regular: 400, medium: 500, semibold: 600 },
  radius: { sm: 4, md: 8, lg: 12, xl: 16, full: 9999 },
  dataviz: {
    categorical: ["#8b1e1e", "#1d5f8a", "#157347", "#9a6700", "#7c3aed"],
    other: "#64748b",
    negative: "#b91c1c",
    singleSeriesRest: "#cbd5e1",
    areaAlpha: "rgba(139, 30, 30, 0.15)",
    bandAlpha: "rgba(29, 95, 138, 0.12)",
    blueTint: "#e0f2fe",
    blue5: "#0284c7",
    sequential: ["#e0f2fe", "#7dd3fc", "#38bdf8", "#0284c7", "#075985"],
    diverging: ["#b91c1c", "#f59e0b", "#e2e8f0", "#38bdf8", "#157347"],
  },
  chart: ["#8b1e1e", "#1d5f8a", "#157347", "#9a6700"],
};

const darkTheme: GrokTheme = {
  ...lightTheme,
  kind: "dark",
  bg: { base: "#14171f", subtle: "#1d2230", elevated: "#242a3a" },
  text: {
    primary: "#f1f5f9",
    secondary: "#cbd5e1",
    tertiary: "#94a3b8",
    onColor: "#ffffff",
    onPrimary: "#ffffff",
    accent: "#60a5fa",
    success: "#4ade80",
    warning: "#fbbf24",
    danger: "#f87171",
    accentDeep: "#93c5fd",
    successDeep: "#86efac",
    warningDeep: "#fde68a",
    dangerDeep: "#fca5a5",
  },
  fill: {
    primary: "#c0392b",
    primaryHover: "#a93226",
    secondary: "#2d3548",
    secondaryHover: "#39435a",
    hover: "rgba(241, 245, 249, 0.08)",
    pressed: "rgba(241, 245, 249, 0.14)",
    accent: "#3b82f6",
    controlChecked: "#c0392b",
    accentSubtle: "#1e3a5f",
    successSubtle: "#143824",
    warningSubtle: "#3f2e10",
    dangerSubtle: "#451a1a",
  },
  border: {
    subtle: "#262d3f",
    weak: "#2f384e",
    default: "#3c4761",
    strong: "#64748b",
    focus: "#c0392b",
  },
};

export function useGrokTheme(): GrokTheme {
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setDark(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return dark ? darkTheme : lightTheme;
}
