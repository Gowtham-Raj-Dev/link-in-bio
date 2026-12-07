"use client";

import { useSearchParams } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";

export function LoginContent() {
  const params = useSearchParams();
  // Only same-site paths, so the link can't bounce people to another site.
  const asked = params.get("redirect") || "";
  const redirect = asked.startsWith("/") && !asked.startsWith("//") ? asked : "/dashboard";
  const tab = params.get("tab") === "signup" ? "signup" : "signin";
  return <AuthForm redirectTo={redirect} defaultTab={tab} showLogo={false} />;
}
