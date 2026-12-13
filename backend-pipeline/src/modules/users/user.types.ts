export interface User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
}

export interface CreateUserBody {
  name: string;
  email: string;
  password: string;
}

export type UpdateUserInput = Partial<Pick<CreateUserInput, "name" | "email">>;
