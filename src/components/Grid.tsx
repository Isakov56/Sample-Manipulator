import React from 'react';
import { Box, Paper } from '@mui/material';
import { useAppSelector } from '../store/hooks';

const Grid: React.FC = () => {
  const { position, samples, hasSample, gridSize } = useAppSelector(
    (state) => state.manipulator
  );

  const cellSize = 60;

  return (
    <Paper elevation={2} sx={{ p: 2, display: 'inline-block' }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${gridSize.cols}, ${cellSize}px)`,
          gridTemplateRows: `repeat(${gridSize.rows}, ${cellSize}px)`,
          gap: '1px',
          backgroundColor: '#e0e0e0',
          border: '2px solid #333',
        }}
      >
        {Array.from({ length: gridSize.rows * gridSize.cols }).map((_, index) => {
          const row = Math.floor(index / gridSize.cols);
          const col = index % gridSize.cols;
          const isManipulator = position.x === col && position.y === row;
          const sample = samples.find((s) => s.x === col && s.y === row);

          return (
            <Box
              key={index}
              sx={{
                width: cellSize,
                height: cellSize,
                backgroundColor: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                border: isManipulator ? '3px solid #1976d2' : '1px solid #ccc',
                transition: 'all 0.3s ease',
              }}
            >
              {/* Sample */}
              {sample && !isManipulator && (
                <Box
                  sx={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    backgroundColor: '#ff9800',
                    border: '2px solid #f57c00',
                  }}
                />
              )}

              {/* Manipulator */}
              {isManipulator && (
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    backgroundColor: '#1976d2',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontWeight: 'bold',
                    fontSize: '20px',
                  }}
                >
                  {hasSample ? '◉' : '◎'}
                </Box>
              )}
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
};

export default Grid;