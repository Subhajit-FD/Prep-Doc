"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Silk from "@/components/core/Silk";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";
import { EyeClosedIcon, EyeIcon } from "@phosphor-icons/react/dist/ssr";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginInputs = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInputs>({
    resolver: zodResolver(loginSchema as any),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginInputs) => {
    setLoading(true);
    setServerError("");

    try {
      const response = await authClient.signIn.email({
        email: data.email,
        password: data.password,
        callbackURL: "/dashboard",
      });

      if (response.error) {
        setServerError(response.error.message || "An error occurred during login.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setServerError(err?.message || "An error occurred during login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full min-h-dvh flex items-center justify-center py-20 px-4">
      {/* 3D Silk background */}
      <div className="fixed top-0 left-0 w-full h-full z-0">
        <Silk
          speed={3}
          scale={1.2}
          color="#062e21"
          noiseIntensity={1.2}
          rotation={0}
        />
      </div>

      {/* Login Form Card */}
      <Card className="relative z-10 w-full max-w-md p-2">
        <CardHeader className="flex flex-col items-center mb-4">
          <CardTitle className="text-2xl font-bold uppercase tracking-wider text-center">
            Login to PrepDoc
          </CardTitle>
          <CardDescription className="text-center mt-2">
            Welcome back! Sign in to resume your AIIMS preparation
          </CardDescription>
        </CardHeader>

        <CardContent>
          {serverError && (
            <div className="mb-6 p-3 text-xs bg-destructive/20 border border-destructive/30 rounded-lg text-destructive text-center font-medium">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-xs uppercase font-semibold text-white/60 tracking-wider">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                placeholder="rahul@example.com"
                disabled={loading}
                {...register("email")}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-white/20 focus:outline-none focus:border-primary transition-all disabled:opacity-50"
              />
              {errors.email && (
                <p className="text-[11px] text-destructive mt-0.5">{errors.email.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-xs uppercase font-semibold text-white/60 tracking-wider">
                Password
              </label>
              
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  disabled={loading}
                  maxLength={6}
                  {...register("password")}
                  className="w-full pl-4 pr-10 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-white/20 focus:outline-none focus:border-primary transition-all disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/80 transition-colors focus:outline-none cursor-pointer"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeIcon size={18} /> : <EyeClosedIcon size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[11px] text-destructive mt-0.5">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" disabled={loading} className="w-full py-5 bg-white text-black font-semibold rounded-lg hover:bg-white/90 mt-2 cursor-pointer">
              {loading ? "Signing In..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-8 text-center text-xs text-white/40">
            Don't have an account?{" "}
            <Link href="/register" className={buttonVariants({variant: "link"})}>
              Register
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
