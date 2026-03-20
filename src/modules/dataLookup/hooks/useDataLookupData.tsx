import { useEffect, useState, useCallback } from "react";
import { useService } from "contexts/ServicesContext";
import DataLookupService, { DataLookupModel } from "services/DataLookupService";

export const useDataLookupData = (patientId: string, visible: boolean) => {
    const dataLookupService = useService(DataLookupService);

    const [isLoading, setLoading] = useState<boolean>(true);
    const [data, setData] = useState<DataLookupModel | null>(null); 

    const fetchDataLookup = useCallback(async () => {
        const data = await dataLookupService.GetDataLookup(patientId);
        if(data) setData(data);
    },[dataLookupService, patientId]);

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            await fetchDataLookup();
            setLoading(false);
        }
        if(visible) {
            init()
        }
    }, [visible, fetchDataLookup]);

    return {
        isLoading,
        data,
        fetchDataLookup
    }
}