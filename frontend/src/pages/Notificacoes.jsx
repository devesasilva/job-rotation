import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import AppHeader from "../components/AppHeader";
import Skeleton, { LoadingSpinner } from "../components/Skeleton";
import { useNotifications } from "../contexts/NotificationContext";
import { listarNotificacoes } from "../services/notificacaoService";

export default function Notificacoes() {
  const navigate = useNavigate();
  const {
    marcarComoLida,
    marcarTodasComoLidas,
    limparTodas,
    indisponivel,
  } = useNotifications();
  const [itens, setItens] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [filtro, setFiltro] = useState("todas");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [limpandoTodas, setLimpandoTodas] = useState(false);

  const carregar = async (paginaAtual = pagina) => {
    setCarregando(true);
    setErro("");

    try {
      const dados = await listarNotificacoes(
        paginaAtual,
        20,
        filtro === "nao-lidas"
      );
      setItens(dados.itens || []);
      setPagina(dados.pagina || 1);
      setTotalPaginas(dados.totalPaginas || 1);
    } catch {
      setErro(
        "Não foi possível carregar as notificações agora."
      );
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregar(1);
  }, [filtro]);

  const marcarIndividual = async (notificacao) => {
    await marcarComoLida(notificacao._id);
    await carregar(pagina);
  };

  const marcarTodas = async () => {
    await marcarTodasComoLidas();
    await carregar(pagina);
  };

  const limparTodasPermanentemente = async () => {
    setErro("");
    setLimpandoTodas(true);

    try {
      await limparTodas();
      setPagina(1);
      await carregar(1);
    } catch (error) {
      setErro(
        error.message ||
          "Não foi possível limpar as notificações."
      );
    } finally {
      setLimpandoTodas(false);
    }
  };

  const mudarPagina = async (novaPagina) => {
    if (novaPagina < 1) {
      return;
    }

    if (novaPagina > totalPaginas) {
      return;
    }

    await carregar(novaPagina);
  };

  return (
    <div className="min-h-screen bg-white font-['DM_Sans',Arial,sans-serif] text-[#111111] text-base leading-[1.5]">
      <AppHeader
        showUserSection={false}
        showNotifications={true}
      />

      <main className="mx-auto w-[min(1160px,calc(100%-40px))] py-10 sm:py-14 max-[620px]:w-[min(calc(100%-28px),1160px)]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="mb-5 inline-flex cursor-pointer items-center gap-2 rounded-[9px] border-[1.5px] border-gray-300 bg-white px-3.5 py-2 text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50"
            >
              <ArrowLeft size={16} strokeWidth={2.2} aria-hidden="true" />
              <span>Voltar</span>
            </button>
            <h1 className="text-[clamp(36px,5vw,56px)] font-bold leading-[0.98] tracking-[-0.055em]">
              <span className="relative inline z-[1] after:content-[''] after:absolute after:z-[-1] after:left-[-5px] after:right-[-5px] after:bottom-[2px] after:h-3.5 after:bg-[#ffd84d] after:rotate-[-1.2deg]">
                Notificações.
              </span>
            </h1>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={marcarTodas}
              className="cursor-pointer rounded-[9px] bg-sky-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-sky-700"
            >
              Marcar todas como lidas
            </button>
            <button
              type="button"
              onClick={limparTodasPermanentemente}
              disabled={limpandoTodas}
              className="cursor-pointer rounded-[9px] border-[1.5px] border-[#ff6b5f]/50 bg-[#fff1ef] px-4 py-2.5 text-sm font-bold text-[#b9362d] transition-colors hover:bg-[#ffe4e1] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="inline-flex items-center gap-2">
                {limpandoTodas && <LoadingSpinner />}
                Limpar todas
              </span>
            </button>
          </div>
        </div>

        <div className="mb-6 flex gap-2">
          <button
            type="button"
            onClick={() => setFiltro("todas")}
            className={`cursor-pointer rounded-[9px] px-4 py-2 text-sm font-bold transition-colors ${
              filtro === "todas"
                ? "bg-[#111111] text-white"
                : "border-[1.5px] border-gray-300 bg-white text-[#111111] hover:bg-gray-50"
            }`}
          >
            Todas
          </button>
          <button
            type="button"
            onClick={() => setFiltro("nao-lidas")}
            className={`cursor-pointer rounded-[9px] px-4 py-2 text-sm font-bold transition-colors ${
              filtro === "nao-lidas"
                ? "bg-[#111111] text-white"
                : "border-[1.5px] border-gray-300 bg-white text-[#111111] hover:bg-gray-50"
            }`}
          >
            Não lidas
          </button>
        </div>

        {indisponivel && (
          <p role="status" className="mb-4 text-sm font-medium text-[#b9362d]">
            As notificações estão temporariamente indisponíveis.
          </p>
        )}

        {carregando ? (
          <div
            className="space-y-3"
            role="status"
            aria-label="Carregando notificações"
          >
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="rounded-[18px] border-[1.5px] border-gray-300 p-5"
              >
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="mt-3 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-2/3" />
              </div>
            ))}
          </div>
        ) : erro ? (
          <div className="rounded-[18px] border-[1.5px] border-gray-300 bg-white p-8 text-center">
            <p className="font-medium text-[#555555]">{erro}</p>
            <button
              type="button"
              onClick={() => carregar(pagina)}
              className="mt-4 cursor-pointer rounded-[9px] bg-sky-100 px-4 py-2 text-sm font-bold text-sky-600 transition-colors hover:bg-sky-50"
            >
              Tentar novamente
            </button>
          </div>
        ) : itens.length === 0 ? (
          <div className="rounded-[18px] border-[1.5px] border-gray-300 bg-gray-50/70 p-10 text-center">
            <p className="font-semibold text-[#555555]">
              Nenhuma notificação encontrada.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {itens.map((notificacao) => (
              <article
                key={notificacao._id}
                className={`rounded-[18px] border-[1.5px] p-5 transition-colors ${
                  notificacao.lida
                    ? "border-gray-300 bg-white"
                    : "border-[#ffd84d] bg-[#fffbeb]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold tracking-[-0.02em] text-[#111111]">
                      {notificacao.titulo}
                    </h2>
                    <p className="mt-1 text-sm font-medium text-[#555555]">
                      {notificacao.mensagem}
                    </p>
                    <p className="mt-2 text-xs font-medium text-[#777777]">
                      {new Date(
                        notificacao.createdAt
                      ).toLocaleString("pt-BR")}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    {!notificacao.lida && (
                      <button
                        type="button"
                        onClick={() =>
                          marcarIndividual(notificacao)
                        }
                        className="cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-3.5 py-2 text-xs font-bold text-[#111111] transition-colors hover:bg-gray-50"
                      >
                        Marcar como lida
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {itens.length > 0 && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => mudarPagina(pagina - 1)}
              disabled={pagina <= 1}
              className="cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Anterior
            </button>
            <span className="text-sm font-medium text-[#555555]">
              Página {pagina} de {totalPaginas}
            </span>
            <button
              type="button"
              onClick={() => mudarPagina(pagina + 1)}
              disabled={pagina >= totalPaginas}
              className="cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Próxima
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
