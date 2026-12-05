import React from "react";
import RegisterForm from "./RegisterForm";

export default function RegisterCard() {
  return (
    <div className="relative w-full max-w-[470px] overflow-hidden rounded-[24px] border-[1.5px] border-gray-300 bg-white shadow-[0_12px_36px_rgba(17,17,17,0.06)]">
      <div className="flex h-1.5 w-full">
        <span className="flex-1 bg-[#ff6b5f]" />
        <span className="flex-1 bg-[#b7dc58]" />
        <span className="flex-1 bg-[#8eb9ff]" />
        <span className="flex-1 bg-[#ffd84d]" />
        <span className="flex-1 bg-[#c7a4f5]" />
      </div>

      <div className="px-7 pb-5 pt-8 sm:px-8">
        <div className="mb-4 text-xs font-extrabold uppercase tracking-[0.12em] text-[#111111]">
          Vamos começar
        </div>

        <h1 className="text-[clamp(36px,7vw,48px)] font-bold leading-[0.98] tracking-[-0.055em] text-[#111111]">
          Crie sua
          <br />
          <span className="relative inline z-[1] after:content-[''] after:absolute after:z-[-1] after:left-[-4px] after:right-[-4px] after:bottom-[2px] after:h-3 after:bg-[#b7dc58] after:rotate-[-1.2deg]">
            conta.
          </span>
        </h1>

        <p className="mt-4 max-w-[360px] text-sm font-medium leading-relaxed text-[#555555]">
          Dê o primeiro passo para organizar pessoas, funções e rodízios.
        </p>
      </div>

      <div className="border-t border-[#deded9] px-7 pb-8 pt-6 sm:px-8">
        <RegisterForm />
      </div>
    </div>
  );
}
