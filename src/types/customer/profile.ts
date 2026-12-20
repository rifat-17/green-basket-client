export interface CustomerProfile {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  phone: string | null;
  address: string | null;
}

export interface UpdateCustomerProfilePayload {
  name?: string;
  image?: string;
  phone?: string;
  address?: string;
}

/** Raw backend envelope returned by `GET /users/me`. */
export interface CustomerProfileResponse {
  success: boolean;
  message: string;
  data: CustomerProfile;
}

/** Raw backend envelope returned by `PATCH /users/me`. */
export interface UpdateCustomerProfileResponse {
  success: boolean;
  message: string;
  data: CustomerProfile;
}
