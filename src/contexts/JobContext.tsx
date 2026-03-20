import { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { useDispatch } from "react-redux";
import { SignalRConnectionContext } from "./SignalRConnectionContext";
import { addPendingJob, removePendingJob, updatePendingJob } from "slices/pendingJobSlice";
import { JobStatus, JobStatusInfo } from "services/BackgroundJobService";

interface JobContextProps {
  // Placeholder for future methods if needed
}

export const JobContext = createContext<JobContextProps>({});

// SignalR event names for job management
const JOB_CREATED_EVENT = "job-created";
const JOB_UPDATED_EVENT = "job-updated";
const JOB_COMPLETED_EVENT = "job-completed";
const JOB_FAILED_EVENT = "job-failed";

export const JobProvider: React.FC = ({ children }) => {
  const dispatch = useDispatch();
  const { connections } = useContext(SignalRConnectionContext);

  // Handle job created event
  const handleJobCreated = useCallback(
    (jobInfo: JobStatusInfo) => {
      if (!jobInfo?.id || !jobInfo?.updatedDate) return;

      dispatch(
        addPendingJob({
          key: jobInfo.key,
          jobId: jobInfo.id,
          jobStatus: jobInfo.status,
          updatedDate: jobInfo.updatedDate,
          progress: jobInfo.progress,
        })
      );
    },
    [dispatch]
  );

  // Handle job updated event
  const handleJobUpdated = useCallback(
    (jobInfo: JobStatusInfo) => {
      if (!jobInfo?.key || !jobInfo?.updatedDate) return;

      dispatch(
        updatePendingJob({
          key: jobInfo.key,
          jobStatus: jobInfo.status,
          updatedDate: jobInfo.updatedDate,
          progress: jobInfo.progress,
        })
      );
    },
    [dispatch]
  );

  // Handle job completed event
  const handleJobCompleted = useCallback(
    (jobInfo: JobStatusInfo) => {
      if (!jobInfo?.key) return;

      dispatch(
        updatePendingJob({
          key: jobInfo.key,
          jobStatus: JobStatus.Completed,
          updatedDate: jobInfo.updatedDate,
        })
      );
    },
    [dispatch]
  );

  // Handle job failed event
  const handleJobFailed = useCallback(
    (jobInfo: JobStatusInfo) => {
      if (!jobInfo?.id) return;

      dispatch(
        updatePendingJob({
          key: jobInfo.id,
          jobStatus: JobStatus.Failed,
          updatedDate: jobInfo.updatedDate,
        })
      );
    },
    [dispatch]
  );

  // Subscribe to job events
  useEffect(() => {
    const aiConnection = connections["ai"];
    if (!aiConnection) return;

    aiConnection.on(JOB_CREATED_EVENT, handleJobCreated);
    aiConnection.on(JOB_UPDATED_EVENT, handleJobUpdated);
    aiConnection.on(JOB_COMPLETED_EVENT, handleJobCompleted);
    aiConnection.on(JOB_FAILED_EVENT, handleJobFailed);

    return () => {
      aiConnection.off(JOB_CREATED_EVENT, handleJobCreated);
      aiConnection.off(JOB_UPDATED_EVENT, handleJobUpdated);
      aiConnection.off(JOB_COMPLETED_EVENT, handleJobCompleted);
      aiConnection.off(JOB_FAILED_EVENT, handleJobFailed);
    };
  }, [
    connections,
    handleJobCreated,
    handleJobUpdated,
    handleJobCompleted,
    handleJobFailed,
  ]);

  const contextValue = useMemo(() => ({}), []);

  return (
    <JobContext.Provider value={contextValue}>
      {children}
    </JobContext.Provider>
  );
};

export const useJobContext = () => {
  return useContext(JobContext);
};
