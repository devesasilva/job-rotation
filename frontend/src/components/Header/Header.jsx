import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleMenuItemClick = (item) => {
    if (item === 'Sair') {
      localStorage.removeItem('token');
      navigate('/login');
    } else if (item === 'Cadastro') {
      navigate('/register');
    } else if (item === 'Perfil') {
      navigate('/perfil');
    } else {
      alert(`Navegando para: ${item}`);
      setTimeout(() => setIsMenuOpen(false), 100);
    }
  };

  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isMenuOpen) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  return (
    <>
      {isMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#111111]/35 backdrop-blur-[2px]"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed right-0 top-0 z-50 h-full w-72 border-l-[1.5px] border-gray-300 bg-white p-6 shadow-xl transition-transform duration-300 font-['DM_Sans',Arial,sans-serif] ${
          isMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="mb-6 flex items-center justify-between border-b border-[#deded9] pb-4">
          <span className="text-base font-bold tracking-[-0.04em] text-[#111111]">
            Menu
          </span>
          <button
            type="button"
            onClick={() => setIsMenuOpen(false)}
            aria-label="Fechar menu"
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border-[1.5px] border-gray-300 bg-white text-[#111111] transition-colors hover:bg-gray-50"
          >
            <X size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>

        <ul className="space-y-1.5">
          <li>
            <button
              type="button"
              onClick={() => handleMenuItemClick('Perfil')}
              className="block w-full cursor-pointer rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50"
            >
              Meu Perfil
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => handleMenuItemClick('Cadastro')}
              className="block w-full cursor-pointer rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50"
            >
              Cadastro
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => handleMenuItemClick('Histórico')}
              className="block w-full cursor-pointer rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50"
            >
              Histórico de Rotações
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => handleMenuItemClick('Ajuda')}
              className="block w-full cursor-pointer rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50"
            >
              Ajuda
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => handleMenuItemClick('Sobre')}
              className="block w-full cursor-pointer rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50"
            >
              Sobre
            </button>
          </li>
          <li className="border-t border-[#deded9] pt-2">
            <button
              type="button"
              onClick={() => handleMenuItemClick('Sair')}
              className="block w-full cursor-pointer rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#b9362d] transition-colors hover:bg-[#fff1ef]"
            >
              Sair
            </button>
          </li>
        </ul>
      </aside>

      <header className="sticky top-0 z-30 border-b border-[#deded9] bg-white/[0.94] backdrop-blur-[10px]">
        <div className="mx-auto flex h-[74px] w-[min(1160px,calc(100%-40px))] items-center justify-between gap-[30px] max-[620px]:h-16">
          <div className="flex items-center gap-[10px] text-[18px] font-bold tracking-[-0.04em] text-[#111111]">
            <img src="/logo.png" alt="" className="h-[24px] w-[24px] object-contain" />
            <span>Job Rotation</span>
          </div>

          <button
            type="button"
            onClick={toggleMenu}
            aria-label="Abrir menu"
            aria-expanded={isMenuOpen}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-lg border-[1.5px] border-gray-300 bg-white text-[#111111] transition-colors hover:bg-gray-50"
          >
            {isMenuOpen ? (
              <X size={20} strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Menu size={20} strokeWidth={2.2} aria-hidden="true" />
            )}
          </button>
        </div>
      </header>
    </>
  );
};

export default Header;
