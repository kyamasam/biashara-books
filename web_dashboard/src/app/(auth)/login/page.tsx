"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthHeroLayout } from "@/components/auth/auth-hero-layout";
import { ManualForm } from "@/components/auth/manual-form";
import { useCurrentUser } from "@/hooks/auth/use-current-user";

/** Only allow same-origin relative redirects. */
const safeNext = (next: string | null) =>
  next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const { isAuthenticated } = useCurrentUser();

  useEffect(() => {
    if (isAuthenticated) router.replace(next);
  }, [isAuthenticated, next, router]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Sign in</h1>
        <p className="text-sm text-muted-foreground">
          Use your phone number and PIN to continue.
        </p>
      </div>
      <ManualForm onSuccess={() => router.replace(next)} />
    </div>
  );
}

export default function LoginPage() {
  return (
    <AuthHeroLayout
      heading="Books that open doors to credit."
      subheading="Merchants track their business health. Lenders see the numbers that matter."
    >
      <Suspense>
        <LoginContent />
      </Suspense>
    </AuthHeroLayout>
  );
}
