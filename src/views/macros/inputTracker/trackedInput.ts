export enum InputSource {
  ManualUpdate,
  Normals,
  PriorEncounter,
  None
}

export interface TrackedInputDictionary {
  [key: string]: TrackedInput
}

export class TrackedInput {
  sectionId: string;
  functionId: string;
  encounterId: string;
  value: string;
  normalId: string | null;
  priorEncounterId: string | null;

  constructor(sectionId?: string, functionId?: string, encounterId?: string, value?: string, normalId?: string, priorEncounterId?: string){
    this.sectionId = sectionId ?? '';
    this.functionId = functionId ?? '';
    this.encounterId = encounterId ?? '';
    this.value = value ?? '';
    this.normalId = normalId ?? null;
    this.priorEncounterId = priorEncounterId ?? null;
  }
}
