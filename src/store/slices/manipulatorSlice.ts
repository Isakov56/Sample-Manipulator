import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Position {
  x: number;
  y: number;
}

export interface Sample {
  id: number;
  x: number;
  y: number;
}

export interface CommandHistory {
  id: string;
  originalCommand: string;
  optimizedCommand: string;
  date: string;
  time: string;
  samplesBeforeExecution: Sample[];
  samplesAfterExecution: Sample[];
}

interface ManipulatorState {
  position: Position;
  samples: Sample[];
  hasSample: boolean;
  gridSize: { rows: number; cols: number };
  animationSpeed: number;
  commandHistory: CommandHistory[];
  isAnimating: boolean;
}

const initialState: ManipulatorState = {
  position: { x: 0, y: 0 },
  samples: [],
  hasSample: false,
  gridSize: { rows: 8, cols: 8 },
  animationSpeed: 500,
  commandHistory: [],
  isAnimating: false,
};

const manipulatorSlice = createSlice({
  name: 'manipulator',
  initialState,
  reducers: {
    setPosition: (state, action: PayloadAction<Position>) => {
      state.position = action.payload;
    },
    setSamples: (state, action: PayloadAction<Sample[]>) => {
      state.samples = action.payload;
    },
    setHasSample: (state, action: PayloadAction<boolean>) => {
      state.hasSample = action.payload;
    },
    setAnimationSpeed: (state, action: PayloadAction<number>) => {
      state.animationSpeed = action.payload;
    },
    addCommandHistory: (state, action: PayloadAction<CommandHistory>) => {
      state.commandHistory.unshift(action.payload);
    },
    setIsAnimating: (state, action: PayloadAction<boolean>) => {
      state.isAnimating = action.payload;
    },
    resetManipulator: (state) => {
      state.position = { x: 0, y: 0 };
      state.hasSample = false;
    },
  },
});

export const {
  setPosition,
  setSamples,
  setHasSample,
  setAnimationSpeed,
  addCommandHistory,
  setIsAnimating,
  resetManipulator,
} = manipulatorSlice.actions;

export default manipulatorSlice.reducer;