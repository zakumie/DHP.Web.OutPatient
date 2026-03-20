import { useState, useEffect } from 'react';
import { useService } from "contexts/ServicesContext";
import PersonService, { IPatientCodeStatus } from 'services/PersonService';

const statusOrder: Record<IPatientCodeStatus['status'], number> = { active: 1, discontinued: 2, deleted: 3 };

const getDateValue = (date: Date | null) => {
  if (!date) return 0

  const dateObj = new Date(date);
  return dateObj.getFullYear() * 10000 + (dateObj.getMonth() + 1) * 100 + dateObj.getDate() 
}

export const usePatientCodeStatus = (patientId: string) => {
  const [codeStatuses, setCodeStatuses] = useState<IPatientCodeStatus[]>([]);
  const service = useService(PersonService);

  useEffect(() => {
    const init = async () => {
      const result:IPatientCodeStatus[] | null = await service.getPatientCodeStatus(patientId);
      if(result) {
        const sorted = result.sort((a:IPatientCodeStatus, b:IPatientCodeStatus) => {
          const statusA = statusOrder[a.status] || 4;
          const statusB = statusOrder[b.status] || 4;
          if (statusA !== statusB) return statusA - statusB;

          const revisedA = getDateValue(a.revisedDate);
          const revisedB = getDateValue(b.revisedDate);
          if (revisedA !== revisedB) return revisedB - revisedA;

          const recordedA = getDateValue(a.recordedDate);
          const recordedB = getDateValue(b.recordedDate);
          return recordedB - recordedA;
        });
        setCodeStatuses(sorted)
      }
    }

    init()
  }, [patientId, service])

  return {
    codeStatuses
  }
}