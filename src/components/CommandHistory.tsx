import React from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
} from '@mui/material';
import { useAppSelector } from '../store/hooks';

const CommandHistory: React.FC = () => {
  const { commandHistory } = useAppSelector((state) => state.manipulator);

  const renderSamples = (samples: Array<{ x: number; y: number }>) => {
    if (samples.length === 0) return 'Нет образцов';
    return samples.map((s) => `(${s.x},${s.y})`).join(', ');
  };

  return (
    <Paper elevation={2} sx={{ p: 3, mt: 3 }}>
      <Typography variant="h6" gutterBottom>
        История выполненных команд
      </Typography>

      {commandHistory.length === 0 ? (
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">
            История команд пуста. Выполните команду для отображения истории.
          </Typography>
        </Box>
      ) : (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Дата</strong></TableCell>
                <TableCell><strong>Время</strong></TableCell>
                <TableCell><strong>Исходная команда</strong></TableCell>
                <TableCell><strong>Оптимизированная</strong></TableCell>
                <TableCell><strong>Образцы до</strong></TableCell>
                <TableCell><strong>Образцы после</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {commandHistory.map((record) => (
                <TableRow key={record.id} hover>
                  <TableCell>{record.date}</TableCell>
                  <TableCell>{record.time}</TableCell>
                  <TableCell>
                    <code style={{ backgroundColor: '#f5f5f5', padding: '2px 6px' }}>
                      {record.originalCommand}
                    </code>
                  </TableCell>
                  <TableCell>
                    <code style={{ backgroundColor: '#e3f2fd', padding: '2px 6px' }}>
                      {record.optimizedCommand}
                    </code>
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.875rem' }}>
                    {renderSamples(record.samplesBeforeExecution)}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.875rem' }}>
                    {renderSamples(record.samplesAfterExecution)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Paper>
  );
};

export default CommandHistory;