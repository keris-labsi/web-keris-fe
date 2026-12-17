import {
  apiClient,
  clearAccessToken,
  decodeJwtClaims,
  refreshAccessToken,
  setAccessToken,
} from "@/shared/services/api-client";
import { clearAdminSession, writeAdminSession } from "@/shared/lib/admin-auth";
import type { LoginPayload, RegisterPayload } from "./types";

export async function loginAdmin(payload: LoginPayload): Promise<string> {
  const accessToken = await apiClient.postText("/auth/login", payload);
  const claims = decodeJwtClaims(accessToken);

  if (claims?.role && claims.role !== "admin") {
    clearAccessToken();
    throw new Error("Akun ini tidak memiliki akses Admin Data.");
  }

  setAccessToken(accessToken);
  writeAdminSession({
    email: payload.email,
    name: "Admin Data",
    loggedInAt: new Date().toISOString(),
  });

  return accessToken;
}

export async function loginAccount(payload: LoginPayload): Promise<string> {
  const accessToken = await apiClient.postText("/auth/login", payload);
  const claims = decodeJwtClaims(accessToken);

  setAccessToken(accessToken);
  if (claims?.role === "admin") {
    writeAdminSession({
      email: payload.email,
      name: "Admin Data",
      loggedInAt: new Date().toISOString(),
    });
  }

  return accessToken;
}

export async function registerUser(payload: RegisterPayload): Promise<void> {
  await apiClient.post("/auth/register", payload);
}

export async function refreshAuthToken(): Promise<string | null> {
  return refreshAccessToken();
}

export async function logoutAdmin(): Promise<void> {
  try {
    await apiClient.post("/auth/logout");
  } finally {
    clearAccessToken();
    clearAdminSession();
  }
}
