import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface AariStream {
  key: string;
  createdDate: string;
  lastUpdatedDate: string;
  buffer: string;
  index: number | null;
  pendingIndex: number;
  exchangeId: string|null;
}

export interface AariStreamState {
  streams: Record<string, AariStream>;
}

const initialState: AariStreamState = {
  streams: {}
};

export const aariStreamSlice = createSlice({
  name: 'aariStreamSlice',
  initialState,
  reducers: { 
    startAariStream: (state, action: PayloadAction<{ key: string; index: number | null; pendingIndex: number; exchangeId: string|null; }>) => {
      const now = new Date().toISOString();
        state.streams[action.payload.key] = {
            key: action.payload.key,
            createdDate: now,
            lastUpdatedDate: now,
            buffer: "",
            index: action.payload.index,
            pendingIndex: action.payload.pendingIndex,
            exchangeId: action.payload.exchangeId,
        };
    },
    updateAariStreamBuffer: (state, action: PayloadAction<{ key: string; token: string, index: number|null, exchangeId: string|null }>) => {
      const { key, token, } = action.payload;
      const buffer = state.streams[key]?.buffer || "";
      state.streams[key] = {
        ...state.streams[key],
        buffer: buffer + token,
        lastUpdatedDate: new Date().toISOString(),
        index: action.payload.index,
        exchangeId: action.payload.exchangeId,
      }
    },
    completeAariStream: (state, action: PayloadAction<{ key: string }>) => {
      const { key } = action.payload;
      delete state.streams[key];  
    }
  }
});

export const selectAariStream = (state: any, key: string) =>
  state.aariStreamSlice.streams[key] as AariStream | undefined;
export const selectAllAariStreams = (state: any) =>
  state.aariStreamSlice.streams;
export const { startAariStream, updateAariStreamBuffer, completeAariStream, } = aariStreamSlice.actions;
export const { actions, reducer, name, } = aariStreamSlice;
