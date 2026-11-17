"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useApiMutation } from "@/hooks/use-api";
import { setToken } from "@/lib/auth-tokens";
import type { AuthResponse, LoginPayload } from "@/types/auth";
import { CURRENT_USER_KEY } from "./use-current-user";

export const useLogin = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();

  return useApiMutation<AuthResponse, LoginPayload>({
    method: "POST",
    url: "/auth/login/pin",
    onSuccess: async (data) => {
      setToken(data.token);
      await queryClient.invalidateQueries({ queryKey: CURRENT_USER_KEY });
      onSuccess?.();
    },
  });
};
