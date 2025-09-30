import { Dispatch } from '@reduxjs/toolkit';
import {
  setPosition,
  setHasSample,
  setIsAnimating,
  Position,
  Sample,
} from '../store/slices/manipulatorSlice';
import { expandCommands } from './commandOptimizer';

interface ExecuteCommandsParams {
  optimizedCommand: string;
  dispatch: Dispatch;
  currentPosition: Position;
  samples: Sample[];
  hasSample: boolean;
  gridSize: { rows: number; cols: number };
  animationSpeed: number;
}

interface ExecutionResult {
  finalSamples: Sample[];
  success: boolean;
}

export async function executeCommands({
  optimizedCommand,
  dispatch,
  currentPosition,
  samples,
  hasSample,
  gridSize,
  animationSpeed,
}: ExecuteCommandsParams): Promise<ExecutionResult> {
  // Expand the optimized command to full form
  const fullCommands = expandCommands(optimizedCommand);

  dispatch(setIsAnimating(true));

  let position = { ...currentPosition };
  let holdingSample = hasSample;
  let currentSamples = [...samples];

  try {
    for (let i = 0; i < fullCommands.length; i++) {
      const command = fullCommands[i];

      switch (command) {
        case 'Л': // Left
          if (position.x > 0) {
            position.x--;
          }
          break;

        case 'П': // Right
          if (position.x < gridSize.cols - 1) {
            position.x++;
          }
          break;

        case 'В': // Up
          if (position.y > 0) {
            position.y--;
          }
          break;

        case 'Н': // Down
          if (position.y < gridSize.rows - 1) {
            position.y++;
          }
          break;

        case 'О': // Pick up sample
          if (!holdingSample) {
            const sampleIndex = currentSamples.findIndex(
              (s) => s.x === position.x && s.y === position.y
            );
            if (sampleIndex !== -1) {
              currentSamples.splice(sampleIndex, 1);
              holdingSample = true;
            }
          }
          break;

        case 'Б': // Release sample
          if (holdingSample) {
            // Check if there's no sample at current position
            const existingSample = currentSamples.find(
              (s) => s.x === position.x && s.y === position.y
            );
            if (!existingSample) {
              currentSamples.push({
                id: Date.now(),
                x: position.x,
                y: position.y,
              });
              holdingSample = false;
            }
          }
          break;
      }

      // Update Redux state
      dispatch(setPosition({ ...position }));
      dispatch(setHasSample(holdingSample));

      // Wait for animation
      await sleep(animationSpeed);
    }

    dispatch(setIsAnimating(false));

    return {
      finalSamples: currentSamples,
      success: true,
    };
  } catch (error) {
    dispatch(setIsAnimating(false));
    return {
      finalSamples: currentSamples,
      success: false,
    };
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}