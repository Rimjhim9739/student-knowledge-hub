import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import App from './App.jsx';
import './styles.css';

function Root() {
  const [mode, setMode] = React.useState(() => localStorage.getItem('knowledgeHubTheme') === 'dark' ? 'dark' : 'light');

  React.useEffect(() => {
    localStorage.setItem('knowledgeHubTheme', mode);
    document.documentElement.dataset.theme = mode;
  }, [mode]);

  const theme = React.useMemo(() => createTheme({
    palette: {
      mode,
      primary: { main: mode === 'dark' ? '#a99bff' : '#6957e8' },
      secondary: { main: mode === 'dark' ? '#ff9dca' : '#ef679f' },
      background: {
        default: mode === 'dark' ? '#111323' : '#f5f6ff',
        paper: mode === 'dark' ? '#1b1e32' : '#ffffff'
      }
    },
    shape: { borderRadius: 16 },
    typography: {
      fontFamily: '"Inter", "Segoe UI", Arial, sans-serif',
      button: { fontWeight: 700, textTransform: 'none' }
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 12, paddingInline: 18 }
        }
      },
      MuiCard: {
        styleOverrides: {
          root: { backgroundImage: 'none', borderRadius: 20 }
        }
      }
    }
  }), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <App mode={mode} onSelectTheme={setMode} />
      </BrowserRouter>
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
