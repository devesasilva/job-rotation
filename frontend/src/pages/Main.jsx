import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import AppHeader from "../components/AppHeader";
import Skeleton, { LoadingSpinner } from "../components/Skeleton";
import { useNotifications } from "../contexts/NotificationContext";

const API = import.meta.env.VITE_BACKEND_API;

export default function Main() {
  const navigate = useNavigate();
  const { adicionarToast } = useNotifications();

  const [organizacoes, setOrganizacoes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal de criação/edição
  const [modalAberto, setModalAberto] = useState(false);
  const [nomeOrganizacao, setNomeOrganizacao] = useState("");
  const [organizacaoParaEditar, setOrganizacaoParaEditar] =
    useState(null);

  const [criando, setCriando] = useState(false);
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");

  const [menuAberto, setMenuAberto] = useState(null);
  const [usuario, setUsuario] = useState(null);

  // Exclusão de organização
  const [organizacaoParaExcluir, setOrganizacaoParaExcluir] =
    useState(null);

  const [excluindo, setExcluindo] = useState(false);

  // Logout
  const [saindo, setSaindo] = useState(false);

  useEffect(() => {
    carregarDados();
  }, []);

  useEffect(() => {
    if (!menuAberto) {
      return undefined;
    }

    const fecharMenuAoClicarFora = (evento) => {
      if (!evento.target.closest("[data-menu-organizacao]")) {
        setMenuAberto(null);
      }
    };

    document.addEventListener("mousedown", fecharMenuAoClicarFora);
    return () =>
      document.removeEventListener("mousedown", fecharMenuAoClicarFora);
  }, [menuAberto]);

  const carregarDados = async ({ silencioso = false } = {}) => {
    if (!silencioso) {
      setLoading(true);
    }
    setErrorMsg("");

    try {
      const token = localStorage.getItem("token");

      const config = {
        withCredentials: true,
        headers: token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {},
      };

      const organizacoesResponse = await axios.get(
        `${API}/organizacoes/me`,
        config
      );

      setOrganizacoes(organizacoesResponse.data || []);

      const usuarioResponse = await axios.get(
        `${API}/auth/me`,
        config
      );

      setUsuario(usuarioResponse.data);
    } catch (error) {
      console.error(
        "Erro ao carregar a Main:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorMsg(
        error.response?.data?.mensagem ||
          "Não foi possível carregar seus dados."
      );
    } finally {
      if (!silencioso) {
        setLoading(false);
      }
    }
  };

  /*
   * Logout
   */
  const handleLogout = async () => {
    if (saindo) {
      return;
    }

    setSaindo(true);

    try {
      const token = localStorage.getItem("token");

      if (token) {
        await axios.post(
          `${API}/auth/logout`,
          {},
          {
            withCredentials: true,
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      }
    } catch (error) {
      console.error(
        "Erro ao realizar logout:",
        error
      );
    } finally {
      /*
       * Mesmo se o servidor apresentar algum erro,
       * removemos o token localmente para encerrar
       * a sessão no navegador.
       */
      localStorage.removeItem("token");

      setUsuario(null);
      setSaindo(false);

      navigate("/login");
    }
  };

  /*
   * Abre o modal para criar uma organização
   */
  const abrirModalCriacao = () => {
    setOrganizacaoParaEditar(null);
    setNomeOrganizacao("");
    setErrorMsg("");
    setModalAberto(true);
  };

  /*
   * Criar organização
   */
  const handleCriarOrganizacao = async (e) => {
    e.preventDefault();

    if (!nomeOrganizacao.trim()) {
      setErrorMsg(
        "Digite o nome da organização."
      );
      return;
    }

    setCriando(true);
    setErrorMsg("");

    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        `${API}/organizacoes/criar`,
        {
          nome: nomeOrganizacao.trim(),
        },
        {
          withCredentials: true,
          headers: token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : {},
        }
      );

      const novaOrganizacao =
        response.data.organizacao;

      if (novaOrganizacao?._id) {
        adicionarToast("Organização criada com sucesso.");
        navigate(
          `/organizacao/${novaOrganizacao._id}`
        );
        return;
      }

      await carregarDados({ silencioso: true });

      setModalAberto(false);
      setNomeOrganizacao("");
      adicionarToast("Organização criada com sucesso.");
    } catch (error) {
      console.error(
        "Erro ao criar organização:",
        error
      );

      setErrorMsg(
        error.response?.data?.mensagem ||
          "Não foi possível criar a organização."
      );
      adicionarToast(
        error.response?.data?.mensagem || "Não foi possível criar a organização.",
        "erro"
      );
    } finally {
      setCriando(false);
    }
  };

  /*
   * Editar organização
   */
  const handleEditar = (organizacao) => {
    setMenuAberto(null);
    setErrorMsg("");

    setOrganizacaoParaEditar(organizacao);
    setNomeOrganizacao(
      organizacao.nome || ""
    );
    setModalAberto(true);
  };

  /*
   * Salvar edição da organização
   */
  const handleSalvarEdicao = async (e) => {
    e.preventDefault();

    if (!nomeOrganizacao.trim()) {
      setErrorMsg(
        "Digite o nome da organização."
      );
      return;
    }

    if (!organizacaoParaEditar?._id) {
      setErrorMsg(
        "Organização não encontrada."
      );
      return;
    }

    setSalvandoEdicao(true);
    setErrorMsg("");

    try {
      const token = localStorage.getItem("token");

      const response = await axios.put(
        `${API}/organizacoes/${organizacaoParaEditar._id}`,
        {
          nome: nomeOrganizacao.trim(),
        },
        {
          withCredentials: true,
          headers: token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : {},
        }
      );

      const organizacaoAtualizada =
        response.data.organizacao;

      setOrganizacoes(
        (organizacoesAtuais) =>
          organizacoesAtuais.map(
            (organizacao) =>
              organizacao._id ===
              organizacaoParaEditar._id
                ? {
                    ...organizacao,
                    nome:
                      organizacaoAtualizada?.nome ||
                      nomeOrganizacao.trim(),
                  }
                : organizacao
          )
      );

      setModalAberto(false);
      setOrganizacaoParaEditar(null);
      setNomeOrganizacao("");
      setErrorMsg("");

      adicionarToast("Organização atualizada com sucesso.");
    } catch (error) {
      console.error(
        "Erro ao editar organização:",
        error
      );

      setErrorMsg(
        error.response?.data?.mensagem ||
          "Não foi possível editar a organização."
      );
      adicionarToast(
        error.response?.data?.mensagem || "Não foi possível editar a organização.",
        "erro"
      );
    } finally {
      setSalvandoEdicao(false);
    }
  };

  /*
   * Visualizar organização
   */
  const handleVisualizar = (organizacaoId) => {
    setMenuAberto(null);

    navigate(
      `/organizacao/${organizacaoId}`
    );
  };

  /*
   * Abre o modal de confirmação de exclusão
   */
  const handleExcluir = (organizacao) => {
    setMenuAberto(null);
    setOrganizacaoParaExcluir(organizacao);
    setErrorMsg("");
  };

  /*
   * Confirma a exclusão da organização
   */
  const confirmarExclusao = async () => {
    if (!organizacaoParaExcluir?._id) {
      return;
    }

    setExcluindo(true);
    setErrorMsg("");

    try {
      const token = localStorage.getItem("token");

      await axios.delete(
        `${API}/organizacoes/${organizacaoParaExcluir._id}`,
        {
          withCredentials: true,
          headers: token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : {},
        }
      );

      setOrganizacoes(
        (organizacoesAtuais) =>
          organizacoesAtuais.filter(
            (organizacao) =>
              organizacao._id !==
              organizacaoParaExcluir._id
          )
      );

      setOrganizacaoParaExcluir(null);
      adicionarToast("Organização excluída com sucesso!");
    } catch (error) {
      console.error(
        "Erro ao excluir organização:",
        error
      );

      setErrorMsg(
        error.response?.data?.mensagem ||
          "Não foi possível excluir a organização."
      );
      adicionarToast(
        error.response?.data?.mensagem || "Não foi possível excluir a organização.",
        "erro"
      );
    } finally {
      setExcluindo(false);
    }
  };

  /*
   * Fecha o modal de criação/edição
   */
  const fecharModalOrganizacao = () => {
    if (criando || salvandoEdicao) {
      return;
    }

    setModalAberto(false);
    setNomeOrganizacao("");
    setOrganizacaoParaEditar(null);
    setErrorMsg("");
  };

  return (
    <div className="min-h-screen bg-white font-['DM_Sans',Arial,sans-serif] text-[#111111] text-base leading-[1.5]">
      <AppHeader
        usuario={usuario}
        saindo={saindo}
        onLogout={handleLogout}
      />

      <main className="mx-auto w-[min(1160px,calc(100%-40px))] py-12 sm:py-16 max-[620px]:w-[min(calc(100%-28px),1160px)]">
        <section className="mb-12">
          <div className="mb-3 text-xs font-extrabold uppercase tracking-[0.12em] text-[#111111]">
            Painel
          </div>

          <h1 className="max-w-[700px] text-[clamp(42px,6vw,68px)] font-bold leading-[0.98] tracking-[-0.055em]">
            Minhas
            <br />
            <span className="relative inline z-[1] after:content-[''] after:absolute after:z-[-1] after:left-[-5px] after:right-[-5px] after:bottom-[2px] after:h-4 after:bg-[#ffd84d] after:rotate-[-1.2deg]">
              organizações.
            </span>
          </h1>

          <p className="mt-5 max-w-[600px] text-[17px] font-medium leading-relaxed text-[#3f3f3c]">
            Acesse suas organizações ou crie uma nova para começar
            a organizar pessoas, funções e rodízios.
          </p>
        </section>

        {errorMsg &&
          !modalAberto &&
          !organizacaoParaExcluir && (
            <div
              role="alert"
              className="mb-6 rounded-[12px] border-[1.5px] border-[#ff6b5f]/60 bg-[#fff1ef] px-4 py-3 text-sm font-medium text-[#b9362d]"
            >
              {errorMsg}
            </div>
          )}

        {loading ? (
          <div
            className="grid gap-4 md:grid-cols-2"
            role="status"
            aria-label="Carregando organizações"
          >
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="rounded-[18px] border-[1.5px] border-gray-200 bg-white p-6"
              >
                <Skeleton className="mb-6 h-12 w-12 rounded-full" />
                <Skeleton className="h-7 w-2/3" />
                <Skeleton className="mt-3 h-4 w-1/3" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {organizacoes.length === 0 && (
              <section className="rounded-[24px] border-[1.5px] border-gray-300 bg-gray-50/70 p-8 sm:p-12">
                <div className="max-w-[620px]">
                  <div className="mb-6 grid h-12 w-12 place-items-center rounded-full bg-[#8eb9ff] text-2xl font-bold text-[#111111]">
                    +
                  </div>

                  <h2 className="text-3xl font-bold tracking-[-0.045em] sm:text-4xl">
                    Nenhuma organização no momento.
                  </h2>

                  <p className="mt-4 max-w-[520px] text-[15px] font-medium leading-relaxed text-[#555555]">
                    Crie sua primeira organização para começar a
                    adicionar pessoas, funções e montar seus rodízios.
                  </p>

                  <button
                    type="button"
                    onClick={abrirModalCriacao}
                    className="mt-7 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[9px] bg-sky-600 px-5 font-bold text-white transition-colors hover:bg-sky-700"
                  >
                    + Criar organização
                  </button>
                </div>
              </section>
            )}

            {organizacoes.length > 0 && (
              <section>
                <div className="mb-6 flex items-center justify-between gap-4">
                  <h2 className="text-2xl font-bold tracking-[-0.04em]">
                    Suas organizações
                  </h2>

                  <button
                    type="button"
                    onClick={abrirModalCriacao}
                    className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[9px] bg-sky-600 px-4 text-sm font-bold text-white transition-colors hover:bg-sky-700"
                  >
                    + Criar
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {organizacoes.map(
                    (organizacao, index) => (
                      <article
                        key={organizacao._id}
                        className={`relative rounded-[18px] border-[1.5px] border-gray-300 bg-white p-6 transition-all duration-200 hover:border-gray-400 hover:shadow-md ${
                          menuAberto === organizacao._id
                            ? "z-30"
                            : "z-0 hover:-translate-y-1"
                        }`}
                      >
                        <div
                          className={`mb-6 grid h-12 w-12 place-items-center rounded-full text-lg font-bold text-[#111111] ${
                            index % 3 === 0
                              ? "bg-[#ff6b5f]"
                              : index % 3 === 1
                              ? "bg-[#b7dc58]"
                              : "bg-[#8eb9ff]"
                          }`}
                        >
                          {organizacao.nome
                            ?.charAt(0)
                            .toUpperCase()}
                        </div>

                        <div className="flex items-start justify-between gap-4">
                          <button
                            type="button"
                            onClick={() =>
                              handleVisualizar(
                                organizacao._id
                              )
                            }
                            className="cursor-pointer text-left"
                          >
                            <h3 className="text-2xl font-semibold leading-tight tracking-[-0.04em] hover:text-sky-600 transition-colors">
                              {organizacao.nome}
                            </h3>

                            <p className="mt-2 text-sm font-medium text-[#555555]">
                              Clique para acessar
                            </p>
                          </button>

                          <div className="relative" data-menu-organizacao>
                            <button
                              type="button"
                              onClick={() =>
                                setMenuAberto(
                                  menuAberto ===
                                    organizacao._id
                                    ? null
                                    : organizacao._id
                                )
                              }
                              className="grid h-9 w-9 cursor-pointer place-items-center border-0 bg-transparent text-xl font-bold leading-none transition-colors hover:text-sky-600"
                              aria-label={`Opções de ${organizacao.nome}`}
                            >
                              ⋮
                            </button>

                            {menuAberto ===
                              organizacao._id && (
                              <div className="absolute right-0 top-11 z-40 w-40 overflow-hidden rounded-[14px] border-[1.5px] border-gray-300 bg-white shadow-lg">

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleVisualizar(
                                      organizacao._id
                                    )
                                  }
                                  className="block w-full cursor-pointer px-4 py-3 text-left text-sm font-semibold text-[#111111] hover:bg-gray-50"
                                >
                                  Visualizar
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleEditar(
                                      organizacao
                                    )
                                  }
                                  className="block w-full cursor-pointer border-t border-[#deded9] px-4 py-3 text-left text-sm font-semibold text-[#111111] hover:bg-gray-50"
                                >
                                  Editar
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleExcluir(
                                      organizacao
                                    )
                                  }
                                  className="block w-full cursor-pointer border-t border-[#deded9] px-4 py-3 text-left text-sm font-semibold text-[#b9362d] hover:bg-[#fff1ef]"
                                >
                                  Excluir
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    )
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* MODAL DE CRIAÇÃO / EDIÇÃO */}
      {modalAberto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/40 px-5 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              fecharModalOrganizacao();
            }
          }}
        >
          <div className="w-full max-w-[500px] rounded-[24px] border-[1.5px] border-gray-300 bg-white p-7 shadow-xl sm:p-8">
            <div className="mb-7">
              <div
                className={`mb-4 inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-[#111111] ${
                  organizacaoParaEditar
                    ? "bg-[#b7dc58]"
                    : "bg-[#ffd84d]"
                }`}
              >
                {organizacaoParaEditar
                  ? "Editar organização"
                  : "Nova organização"}
              </div>

              <h2 className="text-3xl font-bold leading-[1.02] tracking-[-0.045em] sm:text-4xl">
                {organizacaoParaEditar ? (
                  <>
                    Edite sua
                    <br />
                    organização.
                  </>
                ) : (
                  <>
                    Crie sua
                    <br />
                    organização.
                  </>
                )}
              </h2>

              <p className="mt-3 text-sm font-medium leading-relaxed text-[#555555]">
                {organizacaoParaEditar
                  ? "Altere o nome da sua organização."
                  : "Escolha um nome para identificar sua organização dentro do Job Rotation."}
              </p>
            </div>

            <form
              onSubmit={
                organizacaoParaEditar
                  ? handleSalvarEdicao
                  : handleCriarOrganizacao
              }
            >
              <label
                htmlFor="nome-organizacao"
                className="mb-2 block text-xs font-bold uppercase tracking-[0.08em]"
              >
                Nome da organização
              </label>

              <input
                id="nome-organizacao"
                type="text"
                value={nomeOrganizacao}
                onChange={(e) => {
                  setNomeOrganizacao(
                    e.target.value
                  );
                  setErrorMsg("");
                }}
                placeholder="Ex.: Equipe de Comunicação"
                autoFocus
                disabled={
                  criando || salvandoEdicao
                }
                className="w-full rounded-[9px] border-[1.5px] border-gray-300 bg-white px-3.5 py-3 text-[15px] text-[#111111] outline-none transition-colors placeholder:text-[#9ca3af] focus:border-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
              />

              {errorMsg && (
                <div className="mt-4 rounded-[10px] border border-[#ff6b5f]/60 bg-[#fff1ef] px-3.5 py-2.5 text-sm font-medium text-[#b9362d]">
                  {errorMsg}
                </div>
              )}

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={fecharModalOrganizacao}
                  disabled={
                    criando || salvandoEdicao
                  }
                  className="min-h-11 cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={
                    criando || salvandoEdicao
                  }
                  className="min-h-11 cursor-pointer rounded-[9px] bg-sky-600 px-5 text-sm font-bold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    {(salvandoEdicao || criando) && <LoadingSpinner />}
                    {organizacaoParaEditar
                      ? "Salvar alterações"
                      : "Criar organização"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE EXCLUSÃO */}
      {organizacaoParaExcluir && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/40 px-5 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !excluindo
            ) {
              setOrganizacaoParaExcluir(
                null
              );
              setErrorMsg("");
            }
          }}
        >
          <div className="w-full max-w-[500px] rounded-[24px] border-[1.5px] border-gray-300 bg-white p-7 shadow-xl sm:p-8">
            <div className="mb-7">
              <div className="mb-4 inline-flex items-center rounded-full bg-[#ff6b5f] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-white">
                Excluir organização
              </div>

              <h2 className="text-3xl font-bold leading-[1.02] tracking-[-0.045em] sm:text-4xl">
                Excluir esta
                <br />
                organização?
              </h2>

              <p className="mt-4 text-sm font-medium leading-relaxed text-[#555555]">
                Deseja realmente excluir a organização{" "}
                <strong className="font-bold text-[#111111]">
                  {
                    organizacaoParaExcluir.nome
                  }
                </strong>
                ?
              </p>

              <p className="mt-3 text-sm font-medium leading-relaxed text-[#b9362d]">
                Essa ação removerá a organização e
                seus membros.
              </p>
            </div>

            {errorMsg && (
              <div className="mb-5 rounded-[10px] border border-[#ff6b5f]/60 bg-[#fff1ef] px-3.5 py-2.5 text-sm font-medium text-[#b9362d]">
                {errorMsg}
              </div>
            )}

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={excluindo}
                onClick={() => {
                  setOrganizacaoParaExcluir(
                    null
                  );
                  setErrorMsg("");
                }}
                className="min-h-11 cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarExclusao}
                disabled={excluindo}
                className="min-h-11 cursor-pointer rounded-[9px] bg-[#ff6b5f] px-5 text-sm font-bold text-white transition-colors hover:bg-[#e85a4f] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="inline-flex items-center gap-2">
                  {excluindo && <LoadingSpinner />}
                  Excluir organização
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}