import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { JobStatus } from 'services/BackgroundJobService';

export interface PendingJob {
  jobId: string;
  createdDate: string;
  updatedDate: string;
  jobStatus: JobStatus;
  progress?: number;
}

export interface PendingJobState {
  jobs: Record<string, PendingJob>; // key format: "page-id"
}

const initialState: PendingJobState = {
  jobs: {}
};

export const pendingJobSlice = createSlice({
  name: 'pendingJobSlice',
  initialState,
  reducers: {
    addPendingJob: (state, action: PayloadAction<{ key: string; jobId: string, jobStatus: JobStatus, updatedDate?: string, progress?: number }>) => {
      const { key, jobId } = action.payload;
      const now = new Date().toISOString();
      
      state.jobs[key] = {
        jobId,
        createdDate: now,
        updatedDate: action.payload.updatedDate ?? now,
        jobStatus: action.payload.jobStatus,
        progress: action.payload.progress,
      };
    },
    removePendingJob: (state, action: PayloadAction<{ key: string }>) => {
      const { key } = action.payload;
      delete state.jobs[key];
    },
    updatePendingJob: (state, action: PayloadAction<{ key: string; jobId?: string; jobStatus?: JobStatus; updatedDate?: string; progress?: number }>) => {
      const { key, jobId } = action.payload;
      
      if (state.jobs[key]) {
        const updated = {
          ...state.jobs[key],
          ...action.payload,
        };

        state.jobs[key] = updated;
      }
    }
  }
});

export const selectPendingJob = (state: any, key: string) =>
  state.pendingJobSlice.jobs[key] as PendingJob | undefined;

export const selectPendingJobByKey = (state: any, key: string) =>
  state.pendingJobSlice.jobs[key] as PendingJob | undefined;

export const selectAllPendingJobs = (state: any) =>
  state.pendingJobSlice.jobs;

export const { addPendingJob, removePendingJob, updatePendingJob } = pendingJobSlice.actions;
export const { actions, reducer, name } = pendingJobSlice;
