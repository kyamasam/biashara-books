"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin } from "@/hooks/auth/use-login";
import { getErrorMessage } from "@/hooks/use-api";
import { PasswordInput } from "./password-input";

interface Props {
  onSuccess?: () => void;
}

const digitsOnly = (value: string) => value.replace(/\D/g, "");

export function ManualForm({ onSuccess }: Props) {
  const { mutate: login, isPending, error } = useLogin(onSuccess);
  const [form, setForm] = useState({ phoneNumber: "", pin: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [e.target.name]: digitsOnly(e.target.value) }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    login(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="phoneNumber">Phone number</Label>
        <Input
          id="phoneNumber"
          name="phoneNumber"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="0712345678"
          pattern="[0-9]{7,15}"
          title="7 to 15 digits"
          value={form.phoneNumber}
          onChange={handleChange}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="pin">PIN</Label>
        <PasswordInput
          id="pin"
          name="pin"
          inputMode="numeric"
          autoComplete="current-password"
          placeholder="••••"
          pattern="[0-9]{4,6}"
          title="4 to 6 digits"
          maxLength={6}
          value={form.pin}
          onChange={handleChange}
          required
        />
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>
            {getErrorMessage(error, "Invalid phone number or PIN")}
          </AlertDescription>
        </Alert>
      )}

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isPending ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
