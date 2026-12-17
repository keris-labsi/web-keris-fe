"use client";

import { useMutation } from "@tanstack/react-query";
import { loginAccount, loginAdmin, logoutAdmin, registerUser } from "./api";
import type { LoginPayload, RegisterPayload } from "./types";

export function useLoginMutation() {
  return useMutation<string, Error, LoginPayload>({
    mutationFn: loginAdmin,
  });
}

export function useAccountLoginMutation() {
  return useMutation<string, Error, LoginPayload>({
    mutationFn: loginAccount,
  });
}

export function useLogoutMutation() {
  return useMutation<void, Error, void>({
    mutationFn: logoutAdmin,
  });
}

export function useRegisterMutation() {
  return useMutation<void, Error, RegisterPayload>({
    mutationFn: registerUser,
  });
}
