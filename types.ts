export enum ClassName {
  SY_A = 'SY-A',
  SY_B = 'SY-B',
  TY_A = 'TY-A',
  TY_B = 'TY-B',
}

export enum Batch {
  B1 = 'B1',
  B2 = 'B2',
  B3 = 'B3',
}

export enum SubjectType {
  THEORY = 'THEORY',
  PRACTICAL = 'PRACTICAL',
}

export enum LabType {
  HIGH_SPEC = 'HIGH_SPEC',
  NETWORK = 'NETWORK',
  HARDWARE = 'HARDWARE',
  BASIC = 'BASIC',
}

export interface Resource {
  id: string;
  name: string;
  type: 'LAB' | 'CLASSROOM';
  capacity: number;
  subType?: LabType[];
}

export interface Course {
  code: string;
  abbr: string;
  name: string;
  scheme: 'K';
  load: {
    theory: number;
    practical: number;
  };
  labReq?: LabType;
}

export interface Faculty {
  id: string;
  name: string;
  skills: string[]; // Subject abbrs
}

// A scheduled session
export interface Session {
  id: string;
  courseAbbr: string;
  facultyId: string;
  resourceId: string;
  batch?: Batch; // If practical
  type: SubjectType;
}

// The grid structure: Time -> Class -> Session(s)
export interface ScheduleSlot {
  timeStart: string;
  timeEnd: string;
  label: string; // e.g., "Morning Practical"
  type: 'ACADEMIC' | 'BREAK';
  // Map class name to their session(s) for this slot
  allocations: Record<string, Session[]>; 
}

export enum DayOfWeek {
  MONDAY = 'MONDAY',
  TUESDAY = 'TUESDAY',
  WEDNESDAY = 'WEDNESDAY',
  THURSDAY = 'THURSDAY',
  FRIDAY = 'FRIDAY',
}

export type WeeklySchedule = Record<DayOfWeek, ScheduleSlot[]>;

export interface GenerationStats {
  conflicts: number;
  labUtilization: number;
  facultyLoad: number;
  unassignedSlots: number;
}

export interface Conflict {
  type: 'FACULTY' | 'RESOURCE' | 'CONSTRAINT';
  message: string;
  severity: 'CRITICAL' | 'WARNING';
}