export interface BodyPart {
  id: number;
  name: string;
}

export interface Measurement {
  id: number;
  size: number;
  date: string;
  bodyPart: BodyPart;
}
