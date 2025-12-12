// FIR Form Data Types
export interface Section {
  act: string;
  section: string;
  offenseSummary: string; // 1 word offense summary
}

export interface PoliceStationSelection {
  mainDivision: string;
  subdivision: string;
  station: string;
}

export interface ESakshayIdCreated {
  status: 'Yes' | 'NO';
  date?: string; // ISO date string
}

export interface AccusedArrested {
  status: 'Yes' | 'After Investigation' | 'Not Required';
  date?: string; // ISO date string
}

export interface Disposal {
  status: 'Yes' | 'No';
  date?: string; // ISO date string
  disposalStatus?: 'Registered' | 'Chargesheeted' | 'Finalized';
}

export interface FIRFormData {
  firNumber: string;
  sections: Section[];
  policeStationOfRegistration: PoliceStationSelection;
  filingDate: string; // datetime-local value
  seriousnessDays: 60 | 90;
  ioName: string;
  ioMobile: string;
  socVisit: 'Visited' | 'Not Visited';
  fslVisit: 'Yes' | 'No' | 'Not Required';
  esakshayIdCreated: ESakshayIdCreated;
  esakshayLinked: 'Yes' | 'No';
  accusedArrested: AccusedArrested;
  crpiCollected: 'Yes' | 'No';
  nafisCollected: 'Yes' | 'No';
  disposal: Disposal;
}

