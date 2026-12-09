import type { User } from "../types/user";
import { client } from "./client";

export interface LoginResponse {
  token: string;
  user: User;
}

/** POST /auth/register -> 201 kullanıcı (token vermez; ardından login yapılır). */
export async function register(name: string, email: string, password: string): Promise<User> {
  const response = await client.post<User>("/auth/register", { name, email, password });
  return response.data;
}

/** POST /auth/login -> { token, user } */
export async function login(email: string, password: string): Promise<LoginResponse> {
  const response = await client.post<LoginResponse>("/auth/login", { email, password });
  return response.data;
}

/** GET /auth/me: elimdeki token hâlâ geçerli mi, kim olarak girişliyim? */
export async function getCurrentUser(): Promise<User> {
  const response = await client.get<User>("/auth/me");
  return response.data;
}
