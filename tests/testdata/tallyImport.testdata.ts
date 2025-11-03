import { getTodaysDay } from './utils';
export interface TallyImportDetails {
  day: string;
  examinationPct: string;
  nopExamined: string;
  weightExamined: string;
  volumeExaminedPct: string;
  condition: string;
  remarks: string;
}

export interface TallyImportData {
  containerNo: string; // e.g., 'QMTF3404403'
  details: TallyImportDetails;
}

export const tallyImportData: TallyImportData = {
  containerNo: 'UGVF5633618',
  details: {
    day: getTodaysDay(),
    examinationPct: '20',
    nopExamined: '12',
    weightExamined: '19',
    volumeExaminedPct: '10',
    condition: 'Sound',
    remarks: 'Test',
  },
};
