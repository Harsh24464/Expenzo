import React from 'react';
import { Button, Tooltip } from 'antd';
import { SunOutlined, MoonOutlined } from '@ant-design/icons';
import { useTheme } from './ThemeContext';

const ThemeToggle = () => {
  const { toggleTheme, isDark, themeColors } = useTheme();

  return (
    <Tooltip title={`Switch to ${isDark ? 'light' : 'dark'} mode`}>
      <Button
        type="text"
        icon={isDark ? <SunOutlined /> : <MoonOutlined />}
        onClick={toggleTheme}
        style={{
          color: isDark ? themeColors.warning : themeColors.primary,
          fontSize: '18px',
          width: '40px',
          height: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '8px',
          transition: 'all 0.3s ease',
          backgroundColor: 'transparent',
          border: 'none',
          cursor: 'pointer'
        }}
      />
    </Tooltip>
  );
};

export default ThemeToggle;
