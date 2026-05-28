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

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type RegisterInputs = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterInputs>({
    resolver: zodResolver(registerSchema as any),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const passwordVal = watch("password") || "";
  const passwordLengthLeft = Math.max(0, 6 - passwordVal.length);

  const onSubmit = async (data: RegisterInputs) => {
    setLoading(true);
    setServerError("");

    try {
      const response = await authClient.signUp.email({
        email: data.email,
        password: data.password,
        name: data.name,
        callbackURL: "/dashboard",
      });

      if (response.error) {
        setServerError(response.error.message || "An error occurred during signup.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setServerError(err?.message || "An error occurred during registration.");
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

      {/* Register Form Card */}
      <Card className="relative z-10 w-full max-w-md p-2">
        <CardHeader className="flex flex-col items-center mb-4">
          <CardTitle className="text-2xl font-bold uppercase tracking-wider text-center">
            Join PrepDoc AI
          </CardTitle>
          <CardDescription className="text-center mt-2">
            Create an account to start preparing for the AIIMS exam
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
              <label htmlFor="name" className="text-xs uppercase font-semibold text-white/60 tracking-wider">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                placeholder="e.g. Rahul Sharma"
                disabled={loading}
                {...register("name")}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-white/20 focus:outline-none focus:border-primary transition-all disabled:opacity-50"
              />
              {errors.name && (
                <p className="text-[11px] text-destructive mt-0.5">{errors.name.message}</p>
              )}
            </div>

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
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="text-xs uppercase font-semibold text-white/60 tracking-wider">
                  Password
                </label>
                {/* Password length remaining counter */}
                <span className={`text-[10px] font-medium tracking-wide ${
                  passwordLengthLeft > 0 ? "text-yellow-500/80" : "text-emerald-400"
                }`}>
                  {passwordLengthLeft > 0 
                    ? `${passwordVal.length}/6 characters (${passwordLengthLeft} left)`
                    : `${passwordVal.length} characters (Requirement met)`}
                </span>
              </div>
              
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
              {loading ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          <div className="mt-8 text-center text-xs text-white/40">
            Already have an account?{" "}
            <Link href="/login" className={buttonVariants({variant: "link"})}>
              Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
