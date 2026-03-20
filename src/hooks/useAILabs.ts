import { useEffect, useState, useCallback } from 'react';
import PatientLabResultService, {
    TPatientAILabPanelType,
    TPatientAILabResultDetail
} from 'services/PatientLabResultService';
import ReferenceService, { Reference } from "services/ReferenceService";
import { useService } from "contexts/ServicesContext";
import { useCheckUserPermission } from "hooks/useCheckUserPermission";
import { useCache } from "hooks/useCache";
import { DATASOURCE_AARISTA_HEALTH_GORILLA, DATASOURCE_HEALTH_GORILLA } from "constants/globalConstants";

function filterDataByHIE<T extends { dataSource: string }>(
    data: T[],
    canViewHIE: boolean
): T[] {
    const filteredData:T[] = data.filter((item:T) => {
        if(canViewHIE) {
            return item.dataSource !== DATASOURCE_HEALTH_GORILLA
        }
        // don't display Aarista-HealthGorilla data if the user does not have the VIEW_HIE permission
        return !(item.dataSource === DATASOURCE_HEALTH_GORILLA || item.dataSource === DATASOURCE_AARISTA_HEALTH_GORILLA)
    })

    return filteredData;
}

function processLabsData(
    data: TPatientAILabResultDetail[],
    observationRefsMap: Map<string, number | null>,
    canViewHIE: boolean
): TPatientAILabResultDetail[] {
    const filteredByPermission = filterDataByHIE<TPatientAILabResultDetail>(data, canViewHIE);
    // filter out empty results and See Attachment result
    const filteredByNoResults = filteredByPermission.filter((result: TPatientAILabResultDetail) => {
        if (!result.resultValue || result.resultValue === 'See Attachment') return false
        return true
    })
    // sort by observationRefsMap
    return filteredByNoResults.sort((a, b) => {
        const aKey = a.aiObservationName.toLowerCase().trim().replace(/,/g, '');
        const bKey = b.aiObservationName.toLowerCase().trim().replace(/,/g, '');

        const aRefOrder = observationRefsMap.get(aKey) ?? Number.MAX_SAFE_INTEGER;
        const bRefOrder = observationRefsMap.get(bKey) ?? Number.MAX_SAFE_INTEGER;

        if (aRefOrder !== bRefOrder) return aRefOrder - bRefOrder;
        return a.aiObservationName.localeCompare(b.aiObservationName, undefined, { sensitivity: 'base' });
    });;
}

function processPanelData(
    data: TPatientAILabPanelType[],
    panelRefsMap: Map<string, number | null>,
    canViewHIE: boolean
): TPatientAILabPanelType[] {
    const filteredByPermission = filterDataByHIE<TPatientAILabPanelType>(data, canViewHIE);
    // sort by issuedDateTime (recent first)
    filteredByPermission.sort((a, b) => {
        return new Date(b.issuedDateTime).getTime() - new Date(a.issuedDateTime).getTime()
    })
    // remove duplications
    const seen = new Set();
    const  filteredByPanelTypeUnique = filteredByPermission.filter((panel) => {
        if (seen.has(panel.panelType.toLowerCase())) return false;
        seen.add(panel.panelType.toLowerCase());
        return true;
    });
    // sort by panelRefsMap
    return filteredByPanelTypeUnique.sort((a, b) => {
        const aKey = a.panelType.toLowerCase().trim();
        const bKey = b.panelType.toLowerCase().trim();

        const aRefOrder = panelRefsMap.get(aKey) ?? Number.MAX_SAFE_INTEGER;
        const bRefOrder = panelRefsMap.get(bKey) ?? Number.MAX_SAFE_INTEGER;

        if (aRefOrder !== bRefOrder) return aRefOrder - bRefOrder;
        return a.panelType.localeCompare(b.panelType, undefined, { sensitivity: 'base' });
    });
}

export const useAILabs = (patientId?:string) => {
    const canViewHIE = useCheckUserPermission("VIEW_HIE");
    const labsService = useService(PatientLabResultService);
    const referenceService = useService(ReferenceService);

    const [ panelTypes, setPanelTypes ] = useState<TPatientAILabPanelType[]>([]);
    const [ selectedPanelTypes, setSelectedPanelTypes ] = useState<TPatientAILabPanelType[]>([]);
    const [ labResults, setLabResults ] = useState<TPatientAILabResultDetail[]>([]);
    const [ loading, setLoading ] = useState<boolean>(false);

    const [ panelRefsMap, setPanelRefsMap ] = useState<Map<string, number | null>>(new Map());
    const [ observationRefsMap, setObservationRefsMap ] = useState<Map<string, number | null>>(new Map());

    const { initCache, updateCacheData, isDataInCache, getDataFromCache } = useCache<TPatientAILabResultDetail>();

    // references
    useEffect(() => {
        const init = async () => {
            const panelTypeRefs:Reference[] = await referenceService.GetReferencesByTypeName("LAB_PANELTYPE");
            const observationRefs:Reference[] = await referenceService.GetReferencesByTypeName("LAB_PANELTYPE_OBS");
            setPanelRefsMap(new Map(panelTypeRefs.map(ref => [ref.value.toLowerCase().trim(), ref.orderby])));
            setObservationRefsMap(new Map(observationRefs.map((ref:Reference) => [ref.value.toLowerCase().trim(), ref.orderby])));
        }
        init();
    },[referenceService]);

    // panels
    useEffect(() => {
        const init = async () => {
            if(!patientId || !panelRefsMap.size) return;

            setLoading(true);
            const panelTypes:TPatientAILabPanelType[] | null = await labsService.GetPatientAILabPanelTypes(patientId);
            if(panelTypes && panelTypes.length) {
                const processedPanelData = processPanelData(panelTypes, panelRefsMap, canViewHIE);
                initCache(processedPanelData.map(panel => panel.panelType));
                setPanelTypes(processedPanelData);
            } else {
                // error handling
            }
            setLoading(false);
        }
        init();
    },[patientId, labsService, canViewHIE, panelRefsMap, initCache]);

    // results
    useEffect(() => {
        const init = async () => {
            if(!selectedPanelTypes || !selectedPanelTypes.length || !patientId) {
                setLabResults([]);
                return null
            }

            setLoading(true);

            let labResults:TPatientAILabResultDetail[] = [];
            // determine panels that were not loaded yet
            const panelsNeededToLoad:string[] = selectedPanelTypes.filter(panel => !isDataInCache(panel.panelType)).map(panel => panel.panelType);
            if(panelsNeededToLoad.length) {
                const attachedPanelData:TPatientAILabResultDetail[] | null = await labsService.GetPatientLabResultsByPanelType(selectedPanelTypes.map((panel:TPatientAILabPanelType) => panel.panelType), patientId);
                if(attachedPanelData) {
                    // filter results based on permissions
                    const processedLabsData = processLabsData(attachedPanelData, observationRefsMap, canViewHIE);
                    // form the data to store in cache
                    let dataToStore: {[key: string]: TPatientAILabResultDetail[]} = {};
                    for (let panel of panelsNeededToLoad) {
                        if (processedLabsData.some(response => response.panelType === panel)) {
                            dataToStore[panel] = processedLabsData.filter(result => result.panelType === panel);
                        }
                    }
                    updateCacheData(dataToStore)
                } else {
                    // error handling
                }
            }

            // take labs data from cache
            if(selectedPanelTypes.some((panel) => isDataInCache(panel.panelType))) {
                const panelsWithDataInCache = selectedPanelTypes.map((panel:TPatientAILabPanelType) => panel.panelType).filter((panelName:string) => isDataInCache(panelName));
                for(let panel of panelsWithDataInCache) {
                    const panelDataFromCache = getDataFromCache(panel);
                    if(panelDataFromCache) labResults = [...labResults, ...panelDataFromCache];
                }
            }

            setLabResults(labResults);
            setLoading(false);
        }
        init();
    },[selectedPanelTypes, patientId, labsService, canViewHIE, observationRefsMap, getDataFromCache, isDataInCache, updateCacheData]);

    const onSetSelectedPanelTypes = useCallback((panelTypes:TPatientAILabPanelType[]) => {
        setSelectedPanelTypes(panelTypes)
    },[])

    const onToggleSelectedPanelType = useCallback((panelType:TPatientAILabPanelType) => {
        if(selectedPanelTypes.find((p:TPatientAILabPanelType) => p.panelType === panelType.panelType)) {
            setSelectedPanelTypes(selectedPanelTypes.filter((p:TPatientAILabPanelType) => p.panelType !== panelType.panelType))
        } else {
            setSelectedPanelTypes([...selectedPanelTypes, panelType])
        }
    },[selectedPanelTypes])

    return { panelTypes, labResults, selectedPanelTypes, loading, onSetSelectedPanelTypes, onToggleSelectedPanelType, panelRefsMap, observationRefsMap }
}
