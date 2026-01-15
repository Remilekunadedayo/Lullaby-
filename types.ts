
export type Parent = 'Parent A' | 'Parent B';

export interface ParentNames {
  a: string;
  b: string;
}

export interface EmergencyContacts {
  emergencyServices: string;
  pediatrician: string;
  partner: string;
}

export interface NightSchedule {
  day: string;
  primary: Parent;
  secondary: Parent;
  earlyShift: Parent;
  lateShift: Parent;
  feeding: string;
  soothing: string;
  recovery: string;
  handoverNotes: string;
}

export interface EmotionalCheckIn {
  feeling: 'exhausted' | 'okay' | 'good' | 'bonded';
  note: string;
}

export type AppTab = 'today' | 'schedule' | 'handover' | 'support';
