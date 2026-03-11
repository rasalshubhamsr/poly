import { ClassName, Course, Faculty, LabType, Resource, ScheduleSlot } from "./types";

export const APP_NAME = "PolySched AI";

export const RESOURCES: Resource[] = [
  { id: 'L1', name: 'Software Lab 1', type: 'LAB', capacity: 20, subType: [LabType.HIGH_SPEC, LabType.BASIC] },
  { id: 'L2', name: 'Software Lab 2', type: 'LAB', capacity: 20, subType: [LabType.HIGH_SPEC] },
  { id: 'L3', name: 'Programming Lab', type: 'LAB', capacity: 20, subType: [LabType.HIGH_SPEC] },
  { id: 'L4', name: 'IoT/Micro Lab', type: 'LAB', capacity: 20, subType: [LabType.HARDWARE] },
  { id: 'L5', name: 'Digital Lab', type: 'LAB', capacity: 20, subType: [LabType.HARDWARE] },
  { id: 'L6', name: 'Network Lab', type: 'LAB', capacity: 20, subType: [LabType.NETWORK] },
  { id: 'L7', name: 'Project Lab', type: 'LAB', capacity: 20, subType: [LabType.BASIC] },
  { id: 'CR_SYA', name: 'Classroom SY-A', type: 'CLASSROOM', capacity: 60 },
  { id: 'CR_SYB', name: 'Classroom SY-B', type: 'CLASSROOM', capacity: 60 },
  { id: 'CR_TYA', name: 'Classroom TY-A', type: 'CLASSROOM', capacity: 60 },
  { id: 'CR_TYB', name: 'Classroom TY-B', type: 'CLASSROOM', capacity: 60 },
];

export const COURSES: Course[] = [
  { code: '314317', abbr: 'JPR', name: 'Java Programming', scheme: 'K', load: { theory: 4, practical: 4 }, labReq: LabType.HIGH_SPEC },
  { code: '314318', abbr: 'MIC', name: 'Microprocessors', scheme: 'K', load: { theory: 3, practical: 2 }, labReq: LabType.HARDWARE },
  { code: '314319', abbr: 'DCN', name: 'Data Comm & Net', scheme: 'K', load: { theory: 3, practical: 2 }, labReq: LabType.NETWORK },
  { code: '314320', abbr: 'SEN', name: 'Software Eng', scheme: 'K', load: { theory: 3, practical: 0 } },
  { code: '22516', abbr: 'OSY', name: 'Operating System', scheme: 'K', load: { theory: 3, practical: 2 }, labReq: LabType.BASIC },
];

export const FACULTY: Faculty[] = [
  { id: 'F1', name: 'Mr. R. A. Hatgine', skills: ['JPR', 'OSY'] },
  { id: 'F2', name: 'Mr. M. J. Kanase', skills: ['JPR', 'MIC'] }, // Conflict prone
  { id: 'F3', name: 'Ms. S. S. Patil', skills: ['DCN', 'SEN'] },
  { id: 'F4', name: 'Mr. A. B. Chavan', skills: ['MIC', 'OSY'] },
  { id: 'F5', name: 'Mrs. K. L. Deshmukh', skills: ['SEN', 'JPR'] },
  { id: 'F6', name: 'Mr. V. V. Shinde', skills: ['DCN', 'MIC'] },
];

export const INITIAL_SLOTS: ScheduleSlot[] = [
  {
    timeStart: '09:40',
    timeEnd: '11:40',
    label: 'Morning Slot (P1)',
    type: 'ACADEMIC',
    allocations: {
      [ClassName.SY_A]: [],
      [ClassName.SY_B]: [],
      [ClassName.TY_A]: [],
      [ClassName.TY_B]: [],
    }
  },
  {
    timeStart: '11:40',
    timeEnd: '12:40',
    label: 'Theory Slot (T1)',
    type: 'ACADEMIC',
    allocations: {
        [ClassName.SY_A]: [],
        [ClassName.SY_B]: [],
        [ClassName.TY_A]: [],
        [ClassName.TY_B]: [],
      }
  },
  {
    timeStart: '12:40',
    timeEnd: '13:20',
    label: 'Lunch Break',
    type: 'BREAK',
    allocations: {}
  },
  {
    timeStart: '13:20',
    timeEnd: '15:20',
    label: 'Afternoon Slot (P2)',
    type: 'ACADEMIC',
    allocations: {
        [ClassName.SY_A]: [],
        [ClassName.SY_B]: [],
        [ClassName.TY_A]: [],
        [ClassName.TY_B]: [],
      }
  },
  {
    timeStart: '15:20',
    timeEnd: '15:30',
    label: 'Short Break',
    type: 'BREAK',
    allocations: {}
  },
  {
    timeStart: '15:30',
    timeEnd: '17:10',
    label: 'Evening Slot (P3)',
    type: 'ACADEMIC',
    allocations: {
        [ClassName.SY_A]: [],
        [ClassName.SY_B]: [],
        [ClassName.TY_A]: [],
        [ClassName.TY_B]: [],
      }
  },
];