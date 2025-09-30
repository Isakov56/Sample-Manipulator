import React from 'react';
import { useForm } from 'react-hook-form';
import {
  Box,
  Button,
  Paper,
  TextField,
  Typography,
  Slider,
  Alert,
} from '@mui/material';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setAnimationSpeed } from '../store/slices/manipulatorSlice';
import { optimizeCommands, validateCommands } from '../utils/commandOptimizer';

interface CommandFormData {
  commands: string;
}

interface CommandInputProps {
  onExecute: (originalCommand: string, optimizedCommand: string) => void;
}

const CommandInput: React.FC<CommandInputProps> = ({ onExecute }) => {
  const dispatch = useAppDispatch();
  const { animationSpeed, isAnimating } = useAppSelector(
    (state) => state.manipulator
  );

  const [optimizedCommand, setOptimizedCommand] = React.useState('');
  const [validationError, setValidationError] = React.useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CommandFormData>();

  const commandValue = watch('commands', '');

  // Real-time command optimization preview
  React.useEffect(() => {
    if (commandValue) {
      if (validateCommands(commandValue)) {
        setOptimizedCommand(optimizeCommands(commandValue));
        setValidationError('');
      } else {
        setOptimizedCommand('');
        setValidationError('Недопустимые команды. Используйте только: Л, П, В, Н, О, Б');
      }
    } else {
      setOptimizedCommand('');
      setValidationError('');
    }
  }, [commandValue]);

  const onSubmit = (data: CommandFormData) => {
    if (!validateCommands(data.commands)) {
      setValidationError('Недопустимые команды. Используйте только: Л, П, В, Н, О, Б');
      return;
    }

    const optimized = optimizeCommands(data.commands);
    onExecute(data.commands, optimized);
  };

  const handleSpeedChange = (_event: Event, newValue: number | number[]) => {
    dispatch(setAnimationSpeed(newValue as number));
  };

  return (
    <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6" gutterBottom>
        Ввод команд
      </Typography>

      <form onSubmit={handleSubmit(onSubmit)}>
        <TextField
          {...register('commands', {
            required: 'Команды обязательны',
          })}
          label="Последовательность команд"
          placeholder="Например: ЛЛЛЛВВПППОНННБ"
          fullWidth
          multiline
          rows={3}
          margin="normal"
          error={!!errors.commands || !!validationError}
          helperText={errors.commands?.message || validationError}
          disabled={isAnimating}
        />

        {optimizedCommand && (
          <Alert severity="info" sx={{ mt: 2 }}>
            <Typography variant="body2">
              <strong>Оптимизированная команда:</strong> {optimizedCommand}
            </Typography>
          </Alert>
        )}

        <Box sx={{ mt: 3, mb: 2 }}>
          <Typography gutterBottom>
            Скорость анимации: {animationSpeed}ms
          </Typography>
          <Slider
            value={animationSpeed}
            onChange={handleSpeedChange}
            min={100}
            max={2000}
            step={100}
            marks
            valueLabelDisplay="auto"
            disabled={isAnimating}
          />
        </Box>

        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={isAnimating || !commandValue || !!validationError}
        >
          {isAnimating ? 'Выполняется...' : 'Отправить команду'}
        </Button>
      </form>

      <Box sx={{ mt: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Доступные команды: Л (влево), П (вправо), В (вверх), Н (вниз), О (взять
          образец), Б (отпустить образец)
        </Typography>
      </Box>
    </Paper>
  );
};

export default CommandInput;