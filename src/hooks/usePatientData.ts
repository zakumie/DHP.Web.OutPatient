import { useEffect, useState, useCallback } from 'react';

import ReferenceService, { Reference } from "../services/ReferenceService";
import PersonService, { PersonModel } from "../services/PersonService";
import { useService } from 'contexts/ServicesContext';
import { cilExclamationCircle, cilSync, cisCheckCircle } from '@coreui/icons-pro';

export const usePatientIsHospice = (id?: string) => {
  const [isHospice, setIsHospice] = useState<boolean>(false);

  const fetchIsHospice = useCallback(async (id: string) => {
    const personService = new PersonService();
    const isHospice = await personService.getIsHospicePatient(id);
    setIsHospice(isHospice);
  }, [id]);

  useEffect(() => {
    if (id) fetchIsHospice(id);
  }, [id]);

  return { fetchIsHospice, isHospice };
}


export const usePatientPageFetch = () => {
  const [isReferenceLoading, setReferenceLoading] = useState(false);
  const [isPatientLoading, setPatientLoading] = useState(false);
  const [references, setReferences] = useState<Reference[]>();
  const [providedPatient, setProvidedPatient] = useState<any>();
  const [renderKey, setRenderKey] = useState<number>(1);

  const resetPatientPageData = () => {
    setRenderKey(renderKey => renderKey + 1)
  }

  const fetchReferences = useCallback(async () => {
    const referencesService = new ReferenceService();
    setReferenceLoading(true);
    const references = await referencesService.GetReferences()
    setReferences(references)
    setReferenceLoading(false);
  }, []);

  const getPatientDetail = useCallback(async (id: string): Promise<PersonModel> => {
    const personService = new PersonService();
    setPatientLoading(true);
    const response = await personService.getPatientDetail(id);
    setProvidedPatient(response.data);
    setPatientLoading(false);

    return response.data;
  }, [])

  useEffect(() => {
    if (isPatientLoading || isReferenceLoading) {
      if (!document.getElementById("overlay")) {
        var div = document.createElement("div");
        div.className += "overlay";
        div.id = "overlay"
        document.body.appendChild(div);
      }
    } else {
      var overlayDiv = document.getElementById("overlay");
      if (overlayDiv)
        document.body.removeChild(overlayDiv);
    }
  }, [isPatientLoading, isReferenceLoading]);

  return {
    references,
    providedPatient,
    isReferenceLoading,
    isPatientLoading,
    fetchReferences,
    getPatientDetail,
    resetPatientPageData,
    renderKey
  }
}