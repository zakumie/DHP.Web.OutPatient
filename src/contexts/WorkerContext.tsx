import { Method } from 'axios';
import { Severity } from 'components/notifications/GeneralSnackBar';
import { useGlobalContext } from 'hooks/useCustomContexts';
import { createContext, useState, useEffect } from 'react';
import endpoints from "services/endpoints.json"

type MessageObject = {
    messageType: string;
    url: keyof typeof endpoints;
    token: string;
    type: Method;
    body?: object;
}

type WorkerContextType = {
    addWorker: (id: string, workerUrl: string) => Worker | null;
    deleteWorker: (id: string) => void;
    postMessageToWorker: (id: string, messageObject: MessageObject, worker: Worker | null) => void;
    getWorkerByWorkerId: (id: string) => Worker | null;
    getWorkerStatusByWorkerId: (id: string) => boolean | null;
};

export const WorkerContext = createContext<WorkerContextType>(null!);

export const WorkerProvider: React.FC = ({ children }) => {

    const [workerStatus, setWorkerStatus] = useState<Record<string, boolean>>({})
    const [workers, setWorkers] = useState<Record<string, Worker>>({})
    const globalContext = useGlobalContext()

    useEffect(() => {
        return () => {
            Object.values(workers).forEach(worker => worker.terminate());
            setWorkers({})
            setWorkerStatus({})
        };
    }, []);

    const addWorker = (id: string, workerUrl: string) => {
        if (id in workers) {
            return null;
        }
        const newWorker = new Worker(workerUrl);
        newWorker.onmessage = (event) => {
            if (event.data.type === 'API_RESULT') {
                window.dispatchEvent(new CustomEvent(event.data.type, {
                    "detail": {
                        data: event.data.data,
                        id
                    }
                }))
            }
            if (event.data.type === 'API_ERROR') {
                window.dispatchEvent(new CustomEvent(event.data.type, {
                    "detail": {
                        data: null,
                        id
                    }
                }))
            }
            setWorkerStatus(prevWorkerStatus => ({
                ...prevWorkerStatus,
                [id]: false
            }))
        };    
        newWorker.onerror = (_: ErrorEvent) => {
            setWorkerStatus(prevWorkerStatus => ({
                ...prevWorkerStatus,
                [id]: false
            }))
        }
        setWorkers(prevWorkers => ({
            ...prevWorkers,
            [id]: newWorker
        }))
        setWorkerStatus(prevWorkerStatus => ({
            ...prevWorkerStatus,
            [id]: false
        }))
        return newWorker
    }

    const deleteWorker = (id: string) => {
        if (!(id in workers)) {
            return;
        }
        if (workerStatus[id] === true) {
            return;
        }
        const { [id]: removedWorker, ...remainingWorkers } = workers;
        removedWorker.terminate();
        setWorkers(remainingWorkers)
        const { [id]: removedWorkerStatus, ...remainingWorkerStatuses } = workerStatus;
        setWorkerStatus(remainingWorkerStatuses)
    }

    const getWorkerByWorkerId = (id: string) => {
        if (id in workers) {
            return workers[id];
        }
        return null;
    }

    const getWorkerStatusByWorkerId = (id: string) => {
        if (id in workerStatus) {
            return workerStatus[id];
        }
        return null;
    }

    const postMessageToWorker = (id: string, messageObject: MessageObject, worker: Worker | null) => {
        if ((!(id in workerStatus) || workerStatus[id] === false) && ((id in workers) || worker)) {
            setWorkerStatus(prevWorkerStatus => ({
                ...prevWorkerStatus,
                [id]: true
            }))
            const body = {
                ...messageObject,
                url: window.appSettings.API_URL + endpoints[messageObject.url]
            }
            if (workers[id]) {
                workers[id].postMessage(body)
            } else if (worker) {
                worker.postMessage(body)

            }
        }
    }

    const handleAPIErrorChange = (e: any) => {
        globalContext?.setSeverityType(Severity.Error)
        globalContext?.setNotificationMessage("There was an error running the query.")
    }

    const handleAPIResultChange = (e: any) => {
        sessionStorage.setItem(`${e.detail.id}ChatExchangeId`, JSON.stringify(e.detail.data.exchangeId))
        sessionStorage.setItem(`${e.detail.id}ExpandedQuery`, JSON.stringify(e.detail.data.expandedQuery))
        sessionStorage.setItem(`${e.detail.id}Columns`, JSON.stringify(e.detail.data.columns))
        sessionStorage.setItem(`${e.detail.id}Total`, JSON.stringify(e.detail.data.total))
        sessionStorage.setItem(`${e.detail.id}Data`, JSON.stringify(e.detail.data.data))
    }

    useEffect(() => {
        window.addEventListener('API_ERROR', handleAPIErrorChange)
        window.addEventListener("API_RESULT", handleAPIResultChange)
        return () => {
            window.removeEventListener('API_ERROR', handleAPIErrorChange)
            window.removeEventListener("API_RESULT", handleAPIResultChange)
        }
    }, []);

    return (
        <WorkerContext.Provider value={{ addWorker, deleteWorker, postMessageToWorker, getWorkerByWorkerId, getWorkerStatusByWorkerId }}>
            {children}
        </WorkerContext.Provider>
    );
};
