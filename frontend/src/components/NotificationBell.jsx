import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../contexts/NotificationContext";
import { LoadingSpinner } from "./Skeleton";

export default function NotificationBell() {
  const navigate = useNavigate();
  const [aberta, setAberta] = useState(false);
  const [erroLimpeza, setErroLimpeza] = useState("");
  const [limpando, setLimpando] = useState(false);
  const containerRef = useRef(null);
  const {
    notificacoes,
    naoLidas,
    indisponivel,
    somAtivado,
    setSomAtivado,
    reproduzirPing,
    marcarComoLida,
    marcarTodasComoLidas,
    limparTodas,
  } = useNotifications();

  useEffect(() => {
    const handleClickFora = (evento) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(evento.target)
      ) {
        setAberta(false);
      }
    };
    const handleEscape = (evento) => {
      if (evento.key === "Escape") {
        setAberta(false);
      }
    };

    document.addEventListener("mousedown", handleClickFora);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickFora
      );
      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  const abrirNotificacao = async (notificacao) => {
    if (!notificacao.lida) {
      await marcarComoLida(notificacao._id);
    }
    setAberta(false);
    navigate("/notificacoes");
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setAberta((valor) => !valor)}
        className="relative grid h-10 w-10 cursor-pointer place-items-center rounded-[9px] bg-white text-[#111111] transition-colors hover:bg-gray-50"
        aria-label="Abrir notificações"
        aria-expanded={aberta}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-5 w-5"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>

        {naoLidas > 0 && (
          <span className="absolute -right-1.5 -top-1.5 min-w-[20px] rounded-full bg-[#ff6b5f] px-1.5 text-[11px] font-bold leading-[20px] text-white">
            {naoLidas > 99 ? "99+" : naoLidas}
          </span>
        )}
      </button>

      {aberta && (
        <div className="absolute right-0 top-[48px] z-50 w-[min(360px,calc(100vw-32px))] rounded-[18px] border-[1.5px] border-gray-300 bg-white p-3.5 shadow-xl">
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#deded9] pb-2.5">
            <strong className="text-sm font-bold text-[#111111]">
              Notificações
            </strong>
            <button
              type="button"
              onClick={() => {
                const novoEstado = !somAtivado;
                setSomAtivado(novoEstado);

                if (novoEstado) {
                  reproduzirPing().catch((error) => {
                    console.warn(
                      "Não foi possível reproduzir o som de prévia:",
                      error
                    );
                  });
                }
              }}
              className="cursor-pointer rounded-md px-2 py-1 text-xs font-semibold text-[#555555] transition-colors hover:bg-gray-50 hover:text-[#111111]"
            >
              Som {somAtivado ? "ativado" : "desativado"}
            </button>
          </div>

          {indisponivel && (
            <div className="mb-2 rounded-[10px] border border-[#ff6b5f]/40 bg-[#fff1ef] px-3 py-2 text-xs font-medium text-[#b9362d]">
              As notificações estão temporariamente indisponíveis.
            </div>
          )}

          {notificacoes.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm font-medium text-[#555555]">
              Você ainda não possui notificações.
            </p>
          ) : (
            <div className="max-h-[360px] space-y-1.5 overflow-y-auto">
              {notificacoes.slice(0, 5).map((notificacao) => (
                <button
                  type="button"
                  key={notificacao._id}
                  onClick={() => abrirNotificacao(notificacao)}
                  className={`block w-full cursor-pointer rounded-[12px] border p-3 text-left transition-colors ${
                    notificacao.lida
                      ? "border-transparent bg-white hover:bg-gray-50"
                      : "border-[#ffd84d] bg-[#fffbeb] hover:bg-[#fef3c7]/60"
                  }`}
                >
                  <strong className="block text-sm font-bold text-[#111111]">
                    {notificacao.titulo}
                  </strong>
                  <span className="mt-1 block line-clamp-2 text-xs font-medium text-[#555555]">
                    {notificacao.mensagem}
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="mt-2.5 flex items-center justify-between border-t border-[#deded9] pt-2.5">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={marcarTodasComoLidas}
                className="cursor-pointer text-xs font-semibold text-sky-600 transition-colors hover:text-sky-700"
              >
                Marcar todas como lidas
              </button>
              <button
                type="button"
                onClick={() => {
                  setErroLimpeza("");
                  setLimpando(true);
                  limparTodas()
                    .then(() => setAberta(false))
                    .catch((error) =>
                      setErroLimpeza(error.message)
                    )
                    .finally(() => setLimpando(false));
                }}
                disabled={limpando}
                className="cursor-pointer text-xs font-semibold text-[#b9362d] transition-colors hover:underline disabled:opacity-50"
              >
                <span className="inline-flex items-center gap-1.5">
                  {limpando && <LoadingSpinner className="h-3.5 w-3.5" />}
                  Limpar
                </span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setAberta(false);
                navigate("/notificacoes");
              }}
              className="cursor-pointer text-xs font-bold text-[#111111] transition-colors hover:text-sky-600"
            >
              Ver todas
            </button>
          </div>
          {erroLimpeza && (
            <p className="mt-2 text-xs font-medium text-[#b9362d]" role="alert">
              {erroLimpeza}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
