"use client";

import { useState, useRef, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { authApi } from "@/lib/api/auth";
import { useAuthStore } from "@/lib/stores/authStore";
import { resolveUserType } from "@/lib/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>}>
      <VerifyOtpContent />
    </Suspense>
  );
}

function VerifyOtpContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get("email") || "";
  const { setAuth } = useAuthStore();

  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  // Focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleVerify = useCallback(
    async (otpString: string) => {
      if (otpString.length !== 6) return;
      setIsVerifying(true);
      setError(null);
      try {
        const response = await authApi.verifyOtp(email, otpString);
        const tokens = {
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
          tokenType: response.tokenType,
          expiresIn: response.expiresIn,
        };

        // Store tokens first so the profile fetch is authenticated
        if (typeof window !== "undefined") {
          localStorage.setItem("keza_tokens", JSON.stringify(tokens));
        }

        const redirectMap: Record<string, string> = {
          ADMIN: "/admin",
          SUPER_ADMIN: "/admin",
          ISSUER: "/issuer",
          INVESTOR: "/investor",
        };

        // Fetch full profile from /users/me for the definitive role
        try {
          const profile = await authApi.getProfile();
          setAuth(profile, tokens);
          router.push(redirectMap[profile.userType] || "/");
        } catch {
          // Fallback: use the verify-otp response
          const userType = resolveUserType(
            response.user as unknown as Record<string, unknown>
          );
          const user = { ...response.user, userType };
          setAuth(user, tokens);
          router.push(redirectMap[userType] || "/");
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Invalid OTP. Please try again."
        );
        setOtp(Array(6).fill(""));
        inputRefs.current[0]?.focus();
      } finally {
        setIsVerifying(false);
      }
    },
    [email, router, setAuth]
  );

  function handleChange(index: number, value: string) {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-advance to next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all digits are entered
    const otpString = newOtp.join("");
    if (otpString.length === 6) {
      handleVerify(otpString);
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pastedData) return;

    const newOtp = Array(6).fill("");
    for (let i = 0; i < pastedData.length; i++) {
      newOtp[i] = pastedData[i];
    }
    setOtp(newOtp);

    // Focus last filled input or submit
    const lastIndex = Math.min(pastedData.length, 5);
    inputRefs.current[lastIndex]?.focus();

    if (pastedData.length === 6) {
      handleVerify(pastedData);
    }
  }

  async function handleResend() {
    setIsResending(true);
    setError(null);
    try {
      await authApi.resendOtp(email);
      setCountdown(60);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to resend OTP. Please try again."
      );
    } finally {
      setIsResending(false);
    }
  }

  return (
    <Card className="overflow-hidden">
      <div className="h-1.5 bg-gradient-to-r from-[#2E7D32] to-[#4CAF50]" />
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Verify Your Email</CardTitle>
        <CardDescription>
          We&apos;ve sent a 6-digit code to{" "}
          <span className="font-medium text-foreground">{email}</span>. Enter it
          below to verify your account.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* OTP Input */}
        <div className="flex justify-center gap-2">
          {otp.map((digit, index) => (
            <Input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={index === 0 ? handlePaste : undefined}
              disabled={isVerifying}
              className="h-12 w-12 text-center text-lg font-semibold"
            />
          ))}
        </div>

        {isVerifying && (
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Verifying...
          </div>
        )}
      </CardContent>
      <CardFooter className="flex-col space-y-3">
        <p className="text-sm text-muted-foreground">
          Didn&apos;t receive the code?
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={handleResend}
          disabled={countdown > 0 || isResending}
        >
          {isResending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {countdown > 0
            ? `Resend OTP in ${countdown}s`
            : "Resend OTP"}
        </Button>
      </CardFooter>
    </Card>
  );
}
