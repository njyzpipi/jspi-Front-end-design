import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ConfigProvider, theme } from 'antd';

const STORAGE_KEY = 'orbit-ui-theme';
const ThemeContext = createContext({ mode: 'dark', toggleTheme: () => {} });

const baseToken = {
  colorPrimary: '#58d9ff',
  colorInfo: '#58d9ff',
  colorSuccess: '#62d9b0',
  colorWarning: '#f3b856',
  colorError: '#ff705f',
  colorBgBase: '#070d15',
  colorBgContainer: '#0b1727',
  colorBgElevated: '#102235',
  colorBorder: 'rgba(105,157,199,.28)',
  colorText: '#d9e5f1',
  colorTextSecondary: '#829ab0',
  borderRadius: 3,
  fontFamily: "'Noto Sans SC','Microsoft YaHei',sans-serif"
};

const baseComponents = {
  Button: { controlHeightSM: 26, paddingInlineSM: 8 },
  Select: { controlHeightSM: 28 },
  Drawer: { colorBgElevated: '#0a1421' },
  Tag: { defaultBg: '#102235', defaultColor: '#a9bdce' },
  Tooltip: { colorBgSpotlight: '#13273a' }
};

export const darkTheme = {
  algorithm: theme.darkAlgorithm,
  token: baseToken,
  components: { ...baseComponents, Select: { ...baseComponents.Select, optionSelectedBg: '#153349' } }
};

// 浅色主题只覆盖与深色不同的 token，其余沿用基座。
export const lightTheme = {
  algorithm: theme.defaultAlgorithm,
  token: {
    colorPrimary: '#8a6a30',
    colorInfo: '#2c6f93',
    colorSuccess: '#2e7d5b',
    colorWarning: '#b07a1e',
    colorError: '#b4412f',
    colorBgBase: '#f1ece1',
    colorBgContainer: '#fbf8f1',
    colorBgElevated: '#fffdf8',
    colorBorder: 'rgba(128,104,66,.28)',
    colorText: '#2c261b',
    colorTextSecondary: '#5c5343',
    borderRadius: 3,
    fontFamily: "'Noto Sans SC','Microsoft YaHei',sans-serif"
  },
  components: {
    Button: { controlHeightSM: 26, paddingInlineSM: 8 },
    Select: { controlHeightSM: 28, optionSelectedBg: '#e8dfc9' },
    Drawer: { colorBgElevated: '#faf7f0' },
    Tag: { defaultBg: '#f3ecdc', defaultColor: '#5c5343' },
    Tooltip: { colorBgSpotlight: '#3a3122' }
  }
};

function initialMode() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch (error) {
    return 'dark';
  }
}

// 默认深色；用户手动切到浅色后记住选择。封面与加载页不读取该主题。
export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(initialMode);

  useEffect(() => {
    const root = document.documentElement;
    if (mode === 'light') {
      root.dataset.theme = 'light';
      root.style.colorScheme = 'light';
    } else {
      delete root.dataset.theme;
      root.style.colorScheme = 'dark';
    }
  }, [mode]);

  const toggleTheme = useCallback(() => {
    setMode(prev => {
      const next = prev === 'light' ? 'dark' : 'light';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch (error) {
        // localStorage 不可用时仍切换当前会话主题
      }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ mode, toggleTheme }), [mode, toggleTheme]);

  return (
    <ThemeContext.Provider value={value}>
      <ConfigProvider theme={mode === 'light' ? lightTheme : darkTheme}>
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
