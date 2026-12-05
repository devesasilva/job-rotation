import { Check, X } from "lucide-react";

export default function NotificationToast({ notificacao }) {
  const erro = notificacao.tipo === "erro";
  return (
    <div className="w-full rounded-[16px] border-[1.5px] border-gray-300 bg-white p-4 shadow-lg font-['DM_Sans',Arial,sans-serif]">
      <div className="flex items-start gap-3">
        <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${erro ? "bg-[#ffe4e1] text-[#b9362d]" : "bg-[#b7dc58]/25 text-[#4d7c0f]"}`}>
          {erro ? <X size={16} strokeWidth={2.5} aria-hidden="true" /> : <Check size={16} strokeWidth={2.5} aria-hidden="true" />}
        </div>
        <div className="min-w-0">
          <strong className="block text-sm font-bold text-[#111111]">
            {notificacao.titulo}
          </strong>
          <p className="mt-1 text-xs font-medium text-[#555555]">
            {notificacao.mensagem}
          </p>
        </div>
      </div>
    </div>
  );
}
