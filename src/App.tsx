import React from 'react';
import {
  AppBar,
  Box,
  Container,
  CssBaseline,
  Grid as MuiGrid,
  Snackbar,
  Alert,
  Toolbar,
  Typography,
  IconButton,
  Chip,
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import LogoutIcon from '@mui/icons-material/Logout';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { logout } from './store/slices/authSlice';
import {
  setSamples,
  addCommandHistory,
  resetManipulator,
  CommandHistory as CommandHistoryType,
  Sample,
} from './store/slices/manipulatorSlice';
import Login from './components/Login';
import Grid from './components/Grid';
import CommandInput from './components/CommandInput';
import CommandHistory from './components/CommandHistory';
import { executeCommands } from './utils/commandExecutor';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const { position, samples, hasSample, gridSize, animationSpeed } =
    useAppSelector((state) => state.manipulator);

  const [snackbarOpen, setSnackbarOpen] = React.useState(false);
  const [snackbarMessage, setSnackbarMessage] = React.useState('');

  // Initialize random samples on mount
  React.useEffect(() => {
    if (isAuthenticated && samples.length === 0) {
      generateRandomSamples();
    }
  }, [isAuthenticated]);

  const generateRandomSamples = () => {
    const newSamples: Sample[] = [];
    const count = 3 + Math.floor(Math.random() * 3); // 3-5 samples

    for (let i = 0; i < count; i++) {
      let x: number;
      let y: number;
      do {
        x = Math.floor(Math.random() * gridSize.cols);
        y = Math.floor(Math.random() * gridSize.rows);
      } while (
        (x === 0 && y === 0) || // Avoid initial position
        newSamples.some((s) => s.x === x && s.y === y) // Avoid duplicates
      );

      newSamples.push({ id: Date.now() + i, x, y });
    }

    dispatch(setSamples(newSamples));
    dispatch(resetManipulator());
  };

  const handleExecuteCommands = async (
    originalCommand: string,
    optimizedCommand: string
  ) => {
    const samplesBeforeExecution = [...samples];

    const result = await executeCommands({
      optimizedCommand,
      dispatch,
      currentPosition: position,
      samples,
      hasSample,
      gridSize,
      animationSpeed,
    });

    if (result.success) {
      // Update samples after execution
      dispatch(setSamples(result.finalSamples));

      // Add to history
      const now = new Date();
      const historyRecord: CommandHistoryType = {
        id: now.getTime().toString(),
        originalCommand,
        optimizedCommand,
        date: now.toLocaleDateString('ru-RU'),
        time: now.toLocaleTimeString('ru-RU'),
        samplesBeforeExecution,
        samplesAfterExecution: result.finalSamples,
      };

      dispatch(addCommandHistory(historyRecord));

      // Show success notification
      setSnackbarMessage('Команда успешно выполнена!');
      setSnackbarOpen(true);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
  };

  const handleReset = () => {
    generateRandomSamples();
    setSnackbarMessage('Манипулятор сброшен, образцы перегенерированы');
    setSnackbarOpen(true);
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  if (!isAuthenticated) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Login />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ flexGrow: 1 }}>
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Интерфейс управления манипулятором
            </Typography>
            <Chip
              label={`Позиция: (${position.x}, ${position.y})`}
              color="secondary"
              sx={{ mr: 2 }}
            />
            <IconButton color="inherit" onClick={handleReset} title="Сбросить">
              <RefreshIcon />
            </IconButton>
            <IconButton color="inherit" onClick={handleLogout} title="Выйти">
              <LogoutIcon />
            </IconButton>
          </Toolbar>
        </AppBar>

        <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
          <MuiGrid container spacing={3}>
            <MuiGrid item xs={12} md={6}>
              <CommandInput onExecute={handleExecuteCommands} />
            </MuiGrid>
            <MuiGrid item xs={12} md={6}>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Grid />
              </Box>
            </MuiGrid>
          </MuiGrid>

          <CommandHistory />
        </Container>

        <Snackbar
          open={snackbarOpen}
          autoHideDuration={4000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            onClose={handleCloseSnackbar}
            severity="success"
            sx={{ width: '100%' }}
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}

export default App;