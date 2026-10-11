export interface ProfileFormData {
  name: string;
  surrname: string;
  age: string;
  gender: number | null; // 1 = Male, 2 = Female
  height: string;
  weight: string;
  profilePictureBase64: string;
}

export interface ProfileUpdatePayload {
  name?: string;
  surrname?: string;
  age?: number;
  gender?: number;
  height?: number;
  weight?: number;
  profilePictureBase64?: string;
}

export interface BmiCategory {
  value: number;
  label: string;
  color: string;
  bgColor: string;
  description: string;
}
