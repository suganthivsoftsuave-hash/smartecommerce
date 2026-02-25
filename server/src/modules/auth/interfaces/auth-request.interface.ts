import { Request } from "express";
import { UserRole } from "../enums/user-role.enum";

export type AuthUser = {
  id: number;
  email: string;
  role: UserRole;
};

export interface AuthRequest extends Request {
  user?: AuthUser;
}
