import { DiagnosisItems, DIAGNOSIS_KEY } from "../constants/diagnosisConstants";
import TextAnalyzerService from "../services/TextAnalyzerService";

export type DiagnosisItem = {
    name: string,
    categories: string[],
    translation: string,
    showICD10?: boolean
}

export const getStorageKey = (encounterid: string): string => {
    return `${DIAGNOSIS_KEY}${encounterid?.replaceAll('-', '')}`;
}

export const anaylzeText= async (elementId: string,encounterid: string,inputTexts: string[]) => {
    const storageKey = getStorageKey(encounterid);
    const storedText = localStorage.getItem(storageKey);
    let existingDiagnosis = storedText != null ? JSON.parse(storedText) : {};
    existingDiagnosis[elementId] = {};
    localStorage.setItem(storageKey, JSON.stringify(existingDiagnosis));
    let diagnosis: any = {};
    const textAnalyzerService = new TextAnalyzerService();

    if (inputTexts.length > 0) {
      const data = await textAnalyzerService.AnalyzeText(inputTexts);
      if (localStorage.getItem(storageKey) !== null) {
        diagnosis = JSON.parse(localStorage.getItem(storageKey)!);
      }
      if (data != null) {
        if (data.status === 'succeeded') {
          if (data.results[1][0].entities && data.results[1][0].entities.length > 0) {
            diagnosis[elementId] = {};
            let familyFlag = false
            let familyStack: any[] = []
            let relations: any = {}
            if (data.results[1][0].relations) {
              data.results[1][0].relations.forEach((relation: any) => {
                const roleToUse = relation.roles[0].name === "Medication" ? 0 : 1
                if (!relations[relation.roles[roleToUse].associatedEntity]) {
                  relations[relation.roles[roleToUse].associatedEntity] = [null, null, null]
                }
                if (relation.type === "FrequencyOfMedication") {
                  relations[relation.roles[roleToUse].associatedEntity][1] = relation.roles[Math.abs(roleToUse - 1)].associatedEntity
                } else if (relation.type === "DosageOfMedication") {
                  relations[relation.roles[roleToUse].associatedEntity][0] = relation.roles[Math.abs(roleToUse - 1)].associatedEntity
                } else if (relation.type === "RouteOfMedication") {
                  relations[relation.roles[roleToUse].associatedEntity][2] = relation.roles[Math.abs(roleToUse - 1)].associatedEntity
                }
              })
            }
            data.results[1][0].entities.forEach(function (element: any) { 
                if (!element.association && familyStack.length > 0) {
                  familyFlag = false
                  while (familyStack.length > 1) {
                    const poppedElement = familyStack.pop()
                    if(!diagnosis[poppedElement[1]][poppedElement[2]]){
                      diagnosis[poppedElement[1]][poppedElement[2]]=[];
                  }
                    diagnosis[poppedElement[1]][poppedElement[2]].push({
                      normalizedText: poppedElement[0].normalizedText,
                      family: familyStack[0],
                      text: poppedElement[0].text,
                      links: poppedElement[0].links
                    })
                  }
                  familyStack.pop()
                }
                if (element.category === "FamilyRelation") {
                  familyFlag = true
                  familyStack.push(element.text)
                }
                else if(elementId !== 'global-id'
                && element.isNegated === false
                && DiagnosisItems.filter(item => item.categories.filter(cat => cat.toLowerCase() === element.category.toLowerCase()).length > 0).length > 0){
                    const categoryName = DiagnosisItems.filter(item => item.categories.filter(cat => cat.toLowerCase() === element.category.toLowerCase()).length > 0)[0].name;
                    if (familyFlag) {
                      familyStack.push([element, elementId, categoryName])
                    } else {
                      if(!diagnosis[elementId][categoryName]){
                        diagnosis[elementId][categoryName]=[];
                    }
                    
                    const medicationDetails = relations[element.text];
                    if (element.category === "MedicationName") {
                      diagnosis[elementId][categoryName].push({
                        normalizedText: element.normalizedText,
                        text: element.text,
                        links: element.links,
                        dosage: medicationDetails && medicationDetails[0] ? medicationDetails[0] : "",
                        frequency: medicationDetails && medicationDetails[1] ? medicationDetails[1] : "",
                        route: medicationDetails && medicationDetails[2] ? medicationDetails[2] : ""
                    }); 
                    } else {
                      diagnosis[elementId][categoryName].push({
                        normalizedText: element.normalizedText,
                        text: element.text,
                        links: element.links
                    }); 
                    }
                  }
                }
            });
            if (familyStack.length > 1) {
              const poppedElement = familyStack.pop()
              if(!diagnosis[poppedElement[1]][poppedElement[2]]){
                diagnosis[poppedElement[1]][poppedElement[2]]=[];
            }
              diagnosis[poppedElement[1]][poppedElement[2]].push({
                normalizedText: poppedElement[0].normalizedText,
                family: familyStack[0],
                text: poppedElement[0].text,
                links: poppedElement[0].links
              })
          }}
        }
      }
    }

    const diagnosisString = JSON.stringify(diagnosis);
    if (diagnosisString !== "{}") {
      localStorage.setItem(storageKey, diagnosisString);
      window.dispatchEvent(new Event("diagnosischange"))
    }
}
