export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  verificationId: string;
  emailSent: boolean;
}

export interface VerificationBlock {
  id: string;
  name: string;
  description: string;
}

export interface VerificationChallenge {
  id: string;
  email: string;
  blocks: VerificationBlock[];
  attemptsLeft: number;
  expiresAt: string;
  solvable: boolean;
  resendAvailableAt: string | null;
}

export interface ResentVerification extends VerificationChallenge {
  emailSent: boolean;
}

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}
