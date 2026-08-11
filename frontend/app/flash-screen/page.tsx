"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";

const BG_VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260511_230229_7c9bc431-46cf-489a-948d-e8144d8eb5d4.mp4";

export default function FlashScreenPage() {
  const router = useRouter();

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <video
        className="absolute inset-0 w-full h-full object-cover"
        src={BG_VIDEO}
        autoPlay
        muted
        loop
        playsInline
        suppressHydrationWarning
      />

      <div className="absolute inset-0 z-10 flex items-center px-6 sm:px-12 lg:px-20">
        <div className="flex flex-col items-start text-left max-w-lg">
          <div className="liquid-glass flex h-20 w-20 items-center justify-center rounded-3xl overflow-hidden">
            <Image src="/logo.png" alt="BaathKaro" width={64} height={64} className="rounded-2xl" />
          </div>

          <h1
            className="text-white text-5xl sm:text-6xl lg:text-7xl font-medium leading-tight tracking-tight mt-8 mb-4"
            style={{ fontFamily: "'Share Tech', sans-serif" }}
          >
            BAATH Karo
          </h1>

          <p
            className="text-white/60 text-base sm:text-lg leading-relaxed max-w-md mb-10"
            style={{ fontFamily: "'Share Tech', sans-serif" }}
          >
            your friendly baath chiith karna app hai ye !
          </p>

          <button
            onClick={() => router.push("/login")}
            className="bg-white text-black text-base font-medium px-10 py-3.5 rounded-full hover:bg-white/90 transition-colors"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}
