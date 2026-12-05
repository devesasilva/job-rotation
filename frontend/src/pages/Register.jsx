import React from "react";
import { Link } from "react-router-dom";
import RegisterCard from "../components/auth/RegisterCard";

function Register() {
  return (
    <div className="flex min-h-screen flex-col bg-white font-['DM_Sans',Arial,sans-serif] text-[#111111] text-base leading-[1.5]">
      <header className="sticky top-0 z-20 border-b border-[#deded9] bg-white/[0.94] backdrop-blur-[10px]">
        <div className="mx-auto flex h-[74px] w-[min(1160px,calc(100%-40px))] items-center justify-between gap-[30px] max-[620px]:h-16">
          <Link
            to="/"
            aria-label="Job Rotation"
            className="flex items-center gap-[10px] text-[18px] font-bold tracking-[-0.04em] text-[#111111] no-underline"
          >
            <img src="/logo.png" alt="" className="h-[24px] w-[24px] object-contain" />
            <span>Job Rotation</span>
          </Link>

          <Link
            to="/login"
            className="rounded-lg bg-sky-100 px-[17px] py-[8px] text-sm font-semibold text-sky-600 transition-colors hover:bg-sky-50"
          >
            Entrar
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-[470px]">
          <RegisterCard />
        </div>
      </main>
    </div>
  );
}

export default Register;
