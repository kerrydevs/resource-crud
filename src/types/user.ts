export interface User {
  id: string;
  email: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  created_at: Date;
  updated_at: Date;
}

export interface LoginInput {
  email: string;
  password: string;
}
