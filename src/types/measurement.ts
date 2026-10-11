export interface BodyPart {
  id: number;
  name: string;
  sortOrder?: number;
  isMeasurable?: boolean;
}

export interface Measurement {
  id: number;
  size: number;
  date: string;
  bodyPart: BodyPart;
}
