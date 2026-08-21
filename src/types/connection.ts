export interface UserDTO {
  id: number;
  email: string;
  roles: string[];
  name?: string;
  surrname?: string;
  firstName?: string;
  lastName?: string;
  profilePicture?: string;
}

export interface Connection {
  id: number;
  trainer: UserDTO;
  trainee: UserDTO;
  status: string; // 'PENDING', 'ACCEPTED', 'REJECTED'
  isMain: boolean;
  createdAt: string;
}
