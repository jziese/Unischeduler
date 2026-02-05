
export enum DurationType {
  FOUR_BY_FIFTY = '4 times/week for 50 mins',
  TWO_BY_ONE_FIFTY = '2 times/week for 1 hour 50 mins',
  OTHER = 'Other (specify duration)'
}

export interface GlobalConstraints {
  startHour: string;
  endHour: string;
  minuteOffset: number;
  additionalRules: string;
}

export interface Professor {
  id: string;
  name: string;
  department: string;
  constraints: string;
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
}

export interface Course {
  id: string;
  name: string;
  courseNumber: string; // e.g. "THEA 120"
  professorIds: string[]; // Co-taught support
  preferredRoomId: string;
  durationType: DurationType;
  customDuration?: string; // For "Other" type
  department: string;
  otherConstraints: string;
  conflictingCourseIds: string[]; // List of IDs this cannot overlap with
  isLocked: boolean;
  lockedRoomId?: string;
  lockedDays?: string[];
  lockedStartTime?: string;
  lockedEndTime?: string;
}

export interface ScheduledClass {
  courseId: string;
  courseName: string;
  courseNumber: string;
  professorNames: string[]; // Changed from single name
  roomName: string;
  days: string[];
  startTime: string;
  endTime: string;
  department: string;
}

export interface ScheduleResponse {
  classes: ScheduledClass[];
  generationSummary: string;
}
