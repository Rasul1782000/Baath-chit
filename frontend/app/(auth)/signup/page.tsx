"use client";

import { useState } from "react";
import { motion } from "motion/react";
import Image from "next/image";
import {
  Chrome,
  Github,
  Eye,
  EyeOff,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

function StepItem({
  number,
  text,
  active = false,
}: {
  number: number;
  text: string;
  active?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-4 rounded-2xl border px-5 py-4 transition-all ${
        active
          ? "bg-brand-gray text-white border-white/20"
          : "bg-brand-gray text-white border-none"
      }`}
    >
      <div
        className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
          active ? "bg-white text-black" : "bg-white/10 text-white/40"
        }`}
      >
        {number}
      </div>
      <span className="text-sm font-medium">{text}</span>
    </div>
  );
}

function SocialButton({
  icon: Icon,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <button
      type="button"
      className="flex items-center justify-center gap-3 rounded-xl border border-white/10 bg-black h-12 text-sm font-medium text-white hover:bg-white/5 transition-colors"
    >
      <Icon className="h-5 w-5" />
      {label}
    </button>
  );
}

function InputGroup({
  label,
  placeholder,
  type = "text",
  value,
  onChange,
  helperText,
}: {
  label: string;
  placeholder: string;
  type?: string;
  value: string;
  onChange: (val: string) => void;
  helperText?: string;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-white">{label}</label>
      <div className="relative">
        <input
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border-none bg-brand-gray h-11 px-4 text-white placeholder:text-white/20 outline-none focus:ring-2 focus:ring-white/20 transition-all"
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/60 transition-colors"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        )}
      </div>
      {helperText && (
        <p className="text-xs text-white/30">{helperText}</p>
      )}
    </div>
  );
}

export default function SignupPage() {
  const router = useRouter();
  const { register, isLoading, error, setError } = useAuthStore();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError("");

    if (password.length < 8) {
      setLocalError("Password must be at least 8 characters");
      return;
    }

    if (firstName.length < 2) {
      setLocalError("First name must be at least 2 characters");
      return;
    }

    if (lastName.length < 2) {
      setLocalError("Last name must be at least 2 characters");
      return;
    }

    try {
      const username = `${firstName}${lastName}`.toLowerCase();
      await register(username, email, password);
      router.push("/channels");
    } catch {}
  };

  const displayError = localError || error;

  return (
    <main className="flex min-h-screen w-full bg-black selection:bg-white/30 p-2 transition-all duration-500 lg:h-screen lg:overflow-hidden lg:p-4">
      {/* Left Column - Hero */}
      <div className="hidden lg:flex w-[52%] relative flex-col items-center justify-center px-12 rounded-3xl overflow-hidden shadow-2xl h-full">
        {/* Background Video */}
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260506_081238_406ed0e3-5d83-436e-a512-0bbff7ec5b95.mp4"
            type="video/mp4"
          />
        </video>

        {/* Hero Content - Centered */}
        <motion.div
          className="relative z-10 w-full max-w-sm space-y-6"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          {/* Logo */}
          <motion.div variants={itemVariants} className="flex items-center justify-center gap-2">
            <Image src="/logo.png" alt="BaathKaro" width={32} height={32} className="rounded-full" />
            <span className="text-2xl font-semibold tracking-tight">BaathKaro</span>
          </motion.div>

          {/* Heading */}
          <motion.div variants={itemVariants} className="space-y-3 text-center">
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight">
              Join BaathKaro
            </h1>
            <p className="text-white/60 text-sm leading-relaxed max-w-xs mx-auto">
              Follow these 3 quick steps to start chatting and calling.
            </p>
          </motion.div>

          {/* Steps */}
          <motion.div variants={itemVariants} className="space-y-2.5">
            <StepItem number={1} text="Create your account" active />
            <StepItem number={2} text="Join or create channels" />
            <StepItem number={3} text="Start chatting & calling" />
          </motion.div>
        </motion.div>
      </div>

      {/* Right Column - Form */}
      <div className="flex-1 flex flex-col items-center justify-center py-12 lg:py-6 px-4 sm:px-12 lg:px-16 xl:px-24 overflow-y-auto lg:overflow-hidden">
        <motion.div
          className="w-full max-w-sm space-y-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-2">
            <Image src="/logo.png" alt="BaathKaro" width={28} height={28} className="rounded-full" />
            <span className="text-xl font-semibold tracking-tight">BaathKaro</span>
          </div>

          {/* Header */}
          <div className="space-y-1.5 text-center">
            <h2 className="text-2xl font-semibold tracking-tight">
              Create Account
            </h2>
            <p className="text-white/40 text-sm">
              Sign up to start chatting and voice calling with friends.
            </p>
          </div>

          {/* Social Buttons */}
          <div className="grid grid-cols-2 gap-4">
            <SocialButton icon={Chrome} label="Google" />
            <SocialButton icon={Github} label="Github" />
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="border-t border-white/10" />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-black px-4 text-xs font-medium text-white/40 uppercase tracking-widest">
              Or
            </span>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {displayError && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl text-sm">
                {displayError}
              </div>
            )}

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
              <InputGroup
                label="First Name"
                placeholder="John"
                value={firstName}
                onChange={(val) => {
                  setFirstName(val);
                  setError(null);
                  setLocalError("");
                }}
              />
              <InputGroup
                label="Last Name"
                placeholder="Doe"
                value={lastName}
                onChange={(val) => {
                  setLastName(val);
                  setError(null);
                  setLocalError("");
                }}
              />
            </div>

            {/* Email */}
            <InputGroup
              label="Email"
              placeholder="john@example.com"
              type="email"
              value={email}
              onChange={(val) => {
                setEmail(val);
                setError(null);
                setLocalError("");
              }}
            />

            {/* Password */}
            <InputGroup
              label="Password"
              placeholder="Enter password"
              type="password"
              value={password}
              onChange={(val) => {
                setPassword(val);
                setError(null);
                setLocalError("");
              }}
              helperText="Requires at least 8 symbols."
            />

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-14 bg-white text-black font-semibold rounded-xl hover:bg-white/90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  Creating account...
                </span>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          {/* Footer */}
          <p className="text-sm text-white/40 text-center">
            Already have an account?{" "}
            <Link href="/login" className="text-white hover:underline">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </main>
  );
}
