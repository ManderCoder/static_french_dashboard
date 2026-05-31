export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  address1: string;
  city: string;
  country: string;
  postalCode: string;
}

export interface RegisterResponse {
  token: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  message: string;
}

export type LoginData = Pick<RegisterData, "email" | "password">;

export interface ForgotPasswordData {
  email: string;
}

export interface ForgotPasswordResponse {
  message?: string;
}

export interface ResetPasswordData {
  email: string;
  otpCode: string;
  newPassword: string;
}

export interface ResetPasswordResponse {
  message?: string;
}

export interface VerifyEmailData {
  email: string;
  otpCode: string;
}

export interface VerifyEmailResponse {
  message?: string;
}

export interface ResendVerificationData {
  email: string;
}

export interface ResendVerificationResponse {
  message?: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}

export type UserStatus = "Active" | "Suspended" | "Banned" | string;

export interface AuthMeUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  address1: string;
  city: string;
  country: string;
  postalCode: string;
  role: string;
  createdAt: string;
  isActive: boolean;
  status: UserStatus;
  suspendReason: string | null;
  banReason: string | null;
  statusChangedAtUtc: string | null;
}

export interface AuthMeAccount {
  id: string;
  rithmicAccountId: string;
  planCode: string;
  initialBalance: number;
  isActive: boolean;
  provisioningStatus: string;
  createdAt: string;
  lifecycleStatus: string;
}

export interface AuthMeResponse {
  user: AuthMeUser;
  accounts: AuthMeAccount[];
}

export interface StoredUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}
