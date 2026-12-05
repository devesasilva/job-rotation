import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

function ButtonBack() {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate('/')}
      aria-label="Voltar para o início"
      className="fixed left-6 top-6 z-20 inline-flex cursor-pointer items-center gap-2 rounded-[9px] border-[1.5px] border-gray-300 bg-white px-3.5 py-2 text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50"
    >
      <ArrowLeft size={16} strokeWidth={2.2} aria-hidden="true" />
      <span>Voltar</span>
    </button>
  );
}

export default ButtonBack;
