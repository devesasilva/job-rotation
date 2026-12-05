import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import AppHeader from "../components/AppHeader";
import Skeleton, { LoadingSpinner } from "../components/Skeleton";
import { useNotifications } from "../contexts/NotificationContext";
import {
  obterAvatar,
  cadastrarAvatar,
  substituirAvatar,
  excluirAvatar,
} from "../services/avatarService";

const API = import.meta.env.VITE_BACKEND_API || "http://localhost:3000";
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function Perfil() {
  const navigate = useNavigate();
  const { adicionarToast } = useNotifications();
  const fileInputRef = useRef(null);

  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [fotoCarregadaUrl, setFotoCarregadaUrl] = useState(null);
  const [fotoFalhouUrl, setFotoFalhouUrl] = useState(null);

  // Foto persistida e prévia
  const [avatarPersistido, setAvatarPersistido] = useState(null); // { avatarUrl, contentType, size, updatedAt }
  const [arquivoSelecionado, setArquivoSelecionado] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  // Status do Azure Blob Storage
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [storageReason, setStorageReason] = useState("");

  // Modais e feedbacks
  const [modalExcluirAberto, setModalExcluirAberto] = useState(false);

  // Logout
  const [saindo, setSaindo] = useState(false);

  // Cleanup de object URL ao desmontar
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    carregarPerfil();
  }, []);

  const carregarPerfil = async () => {
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      // 1. Carrega dados do usuário
      const usuarioRes = await axios.get(`${API}/auth/me`, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsuario(usuarioRes.data);

      // 2. Carrega foto de perfil e status do Azure
      try {
        const avatarRes = await obterAvatar();
        setAvatarPersistido(avatarRes.avatar || null);
        setStorageAvailable(avatarRes.storageAvailable !== false);
        setStorageReason(avatarRes.storageReason || "");
      } catch (err) {
        if (err.response?.status === 503) {
          setStorageAvailable(false);
          setStorageReason(
            err.response?.data?.mensagem ||
              "Armazenamento de fotos temporariamente indisponível."
          );
        } else {
          console.warn("Não foi possível obter dados do avatar:", err);
        }
      }
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      adicionarToast(
        error.response?.data?.mensagem || "Não foi possível carregar o perfil.",
        "erro"
      );
    } finally {
      setLoading(false);
    }
  };

  const renovarSasUrl = async () => {
    try {
      const avatarRes = await obterAvatar();
      if (avatarRes.avatar?.avatarUrl) {
        setAvatarPersistido(avatarRes.avatar);
      }
    } catch (err) {
      console.warn("Falha ao renovar URL SAS do avatar:", err);
    }
  };

  const obterIniciais = (nome = "") => {
    const partes = nome.trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return "?";
    if (partes.length === 1) return partes[0].substring(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validação imediata no navegador
    if (!ACCEPTED_TYPES.includes(file.type)) {
      adicionarToast(
        "Formato não suportado. Por favor, envie uma imagem JPEG, PNG ou WebP.",
        "erro"
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      adicionarToast(
        "A imagem selecionada excede o limite máximo permitido de 5 MB.",
        "erro"
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    setArquivoSelecionado(file);
    setPreviewUrl(objectUrl);
  };

  const handleCancelarSelecao = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setArquivoSelecionado(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSalvarFoto = async () => {
    if (!arquivoSelecionado) return;
    if (!storageAvailable) {
      adicionarToast("O serviço de fotos está desabilitado no momento.", "erro");
      return;
    }

    setSaving(true);

    try {
      let resultado;
      const temFotoPrevia = Boolean(avatarPersistido && (avatarPersistido.avatarUrl || avatarPersistido.contentType));

      try {
        if (temFotoPrevia) {
          resultado = await substituirAvatar(arquivoSelecionado);
        } else {
          resultado = await cadastrarAvatar(arquivoSelecionado);
        }
      } catch (reqError) {
        // Se tentou POST e deu 409 (já existe foto no banco), faz fallback para PUT
        if (reqError.response?.status === 409) {
          resultado = await substituirAvatar(arquivoSelecionado);
        } else if (reqError.response?.status === 404) {
          // Se tentou PUT e deu 404 (não existe foto no banco), faz fallback para POST
          resultado = await cadastrarAvatar(arquivoSelecionado);
        } else {
          throw reqError;
        }
      }

      setAvatarPersistido(resultado.avatar || resultado);
      adicionarToast("Foto de perfil atualizada com sucesso!");
      handleCancelarSelecao();
    } catch (error) {
      const msg =
        error.response?.data?.mensagem ||
        "Não foi possível salvar a foto de perfil.";
      adicionarToast(msg, "erro");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmarExclusao = async () => {
    setDeleting(true);

    try {
      await excluirAvatar();
      setAvatarPersistido(null);
      handleCancelarSelecao();
      setModalExcluirAberto(false);
      adicionarToast("Foto de perfil removida com sucesso!");
    } catch (error) {
      adicionarToast(
        error.response?.data?.mensagem ||
          "Não foi possível remover a foto.",
        "erro"
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleLogout = async () => {
    if (saindo) return;
    setSaindo(true);

    try {
      const token = localStorage.getItem("token");
      if (token) {
        await axios.post(
          `${API}/auth/logout`,
          {},
          {
            withCredentials: true,
            headers: { Authorization: `Bearer ${token}` },
          }
        );
      }
    } catch (error) {
      console.error("Erro ao realizar logout:", error);
    } finally {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  const fotoExibida = previewUrl || avatarPersistido?.avatarUrl;
  const fotoCarregada = fotoCarregadaUrl === fotoExibida;
  const fotoFalhou = fotoFalhouUrl === fotoExibida;

  return (
    <div className="min-h-screen bg-white font-['DM_Sans',Arial,sans-serif] text-[#111111] text-base leading-[1.5]">
      <AppHeader
        usuario={usuario}
        saindo={saindo}
        onLogout={handleLogout}
        showNotifications={false}
        subtitle={usuario?.email || "Minha conta"}
        backTo="/main"
        backLabel="Painel"
        backBorderless
      />

      {/* CONTEÚDO PRINCIPAL */}
      <main className="mx-auto w-[min(800px,calc(100%-40px))] py-12 sm:py-16 max-[620px]:w-[min(calc(100%-28px),800px)]">
        {/* TÍTULO */}
        <section className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ffd84d]" />
            Configurações da conta
          </div>

          <h1 className="text-[clamp(36px,5vw,56px)] font-bold leading-[0.98] tracking-[-0.055em]">
            Meu{" "}
            <span className="relative inline z-[1] after:content-[''] after:absolute after:z-[-1] after:left-[-5px] after:right-[-5px] after:bottom-[2px] after:h-3.5 after:bg-[#ffd84d] after:rotate-[-1.2deg]">
              Perfil.
            </span>
          </h1>
          <p className="mt-4 text-base font-medium text-[#555555]">
            Gerencie sua foto de perfil armazenada de forma segura na nuvem.
          </p>
        </section>

        {/* AVISO DE STORAGE DESABILITADO */}
        {!storageAvailable && (
          <div
            role="alert"
            className="mb-6 rounded-[14px] border-[1.5px] border-[#ffd84d] bg-[#fffbeb] p-4 text-[#111111]"
          >
            <div>
              <p className="font-bold">Armazenamento em nuvem temporariamente indisponível</p>
              <p className="mt-1 text-xs font-medium text-[#555555]">
                {storageReason ||
                  "A conexão com o serviço de upload de imagens não está configurada ou está offline. O envio e a alteração de fotos de perfil foram desabilitados temporariamente."}
              </p>
            </div>
          </div>
        )}

        {/* CARD PRINCIPAL */}
        <div className="rounded-[24px] border-[1.5px] border-gray-300 bg-white p-6 shadow-sm sm:p-8">
          {loading ? (
            <div className="flex min-h-[220px] flex-col gap-8 md:flex-row md:items-start">
              <div className="flex flex-col items-center gap-4 sm:flex-shrink-0">
                <Skeleton className="h-32 w-32 rounded-full" />
                <Skeleton className="h-4 w-28" />
              </div>
              <div className="flex flex-1 flex-col gap-5">
                <div className="w-full">
                  <Skeleton className="h-6 w-40" />
                  <Skeleton className="mt-2 h-4 w-52" />
                </div>
                <Skeleton className="h-px w-full" />
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-8 w-40" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-8 md:flex-row md:items-start">
              {/* ÁREA DA FOTO / AVATAR */}
              <div className="flex flex-col items-center gap-4 sm:flex-shrink-0">
                <div className="relative">
                  {fotoExibida && !fotoFalhou ? (
                    <>
                      {!fotoCarregada && (
                        <Skeleton className="absolute inset-0 z-0 h-32 w-32 rounded-full" />
                      )}
                      <img
                        src={fotoExibida}
                        alt={`Foto de perfil de ${usuario?.nome || "usuário"}`}
                        onLoad={() => setFotoCarregadaUrl(fotoExibida)}
                        onError={() => {
                          setFotoFalhouUrl(fotoExibida);
                          renovarSasUrl();
                        }}
                        className={`relative z-10 h-32 w-32 rounded-full border-2 border-gray-200 object-cover shadow-sm ${
                          fotoCarregada ? "" : "invisible"
                        }`}
                      />
                    </>
                  ) : (
                    <div
                      role="img"
                      aria-label={`Avatar com iniciais de ${usuario?.nome || "usuário"}`}
                      className="grid h-32 w-32 place-items-center rounded-full bg-[#ffd84d] text-4xl font-bold text-[#111111] ring-1 ring-gray-300"
                    >
                      {obterIniciais(usuario?.nome)}
                    </div>
                  )}

                  {previewUrl && (
                    <span className="absolute -bottom-1 -right-1 rounded-full bg-[#ff6b5f] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                      Prévia
                    </span>
                  )}
                </div>

                <div className="text-center">
                  <p className="text-xs font-semibold text-[#555555]">
                    {previewUrl
                      ? "Prévia selecionada"
                      : avatarPersistido?.avatarUrl
                      ? "Foto salva"
                      : "Sem foto cadastrada"}
                  </p>
                  {avatarPersistido?.updatedAt && !previewUrl && (
                    <p className="mt-0.5 text-[11px] text-[#777777]">
                      Atualizada em:{" "}
                      {new Date(avatarPersistido.updatedAt).toLocaleDateString("pt-BR")}
                    </p>
                  )}
                </div>
              </div>

              {/* CONTROLES E FORMULÁRIO */}
              <div className="flex flex-1 flex-col gap-5">
                <div>
                  <h2 className="text-xl font-bold tracking-[-0.03em] text-[#111111]">
                    {usuario?.nome || "Usuário"}
                  </h2>
                  <p className="text-sm font-medium text-[#555555]">{usuario?.email}</p>
                </div>

                <hr className="border-t border-[#deded9]" />

                {/* SELETOR DE IMAGEM */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="avatar-file-input"
                    className="text-xs font-bold uppercase tracking-wider text-[#111111]"
                  >
                    Selecionar nova imagem
                  </label>

                  <input
                    id="avatar-file-input"
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={!storageAvailable || saving || deleting}
                    onChange={handleFileChange}
                    className="block w-full cursor-pointer text-xs font-medium text-[#555555] file:mr-4 file:cursor-pointer file:rounded-[9px] file:border-0 file:bg-sky-100 file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-sky-700 hover:file:bg-sky-200 disabled:cursor-not-allowed disabled:opacity-50"
                  />

                  <p className="text-[11px] font-medium text-[#555555]">
                    Formatos aceitos: <strong>JPEG, PNG ou WebP</strong>. Tamanho máximo:{" "}
                    <strong>5 MB</strong>.
                  </p>
                </div>

                {/* BOTÕES DE AÇÃO */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {/* SALVAR */}
                  {previewUrl && (
                    <>
                      <button
                        type="button"
                        onClick={handleSalvarFoto}
                        disabled={saving || !storageAvailable}
                        className="flex cursor-pointer items-center gap-2 rounded-[9px] bg-sky-600 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <span className="inline-flex items-center gap-2">
                          {saving && <LoadingSpinner />}
                          Salvar foto
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCancelarSelecao}
                        disabled={saving}
                        className="cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#111111] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Cancelar
                      </button>
                    </>
                  )}

                  {/* REMOVER FOTO */}
                  {!previewUrl && avatarPersistido?.avatarUrl && (
                    <button
                      type="button"
                      onClick={() => setModalExcluirAberto(true)}
                      disabled={deleting || !storageAvailable}
                      className="cursor-pointer rounded-[9px] border-[1.5px] border-[#ff6b5f]/50 bg-[#fff1ef] px-4 py-2.5 text-xs font-bold text-[#b9362d] transition-colors hover:bg-[#ffe4e1] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span className="inline-flex items-center gap-2">
                        {deleting && <LoadingSpinner />}
                        Remover foto
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* MODAL DE CONFIRMAÇÃO DE EXCLUSÃO */}
      {modalExcluirAberto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-excluir"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/40 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-[440px] rounded-[24px] border-[1.5px] border-gray-300 bg-white p-7 shadow-xl">
            <div className="mb-4 inline-flex items-center rounded-full bg-[#ff6b5f] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-white">
              Excluir foto
            </div>

            <h3
              id="titulo-modal-excluir"
              className="text-2xl font-bold tracking-[-0.04em] text-[#111111]"
            >
              Remover foto de perfil?
            </h3>

            <p className="mt-3 text-sm font-medium leading-relaxed text-[#555555]">
              Esta ação excluirá permanentemente o arquivo e sua conta
              voltará a exibir o avatar com suas iniciais. Deseja continuar?
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalExcluirAberto(false)}
                disabled={deleting}
                className="cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#111111] transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleConfirmarExclusao}
                disabled={deleting}
                className="cursor-pointer rounded-[9px] bg-[#ff6b5f] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#e85a4f] disabled:opacity-50"
              >
                <span className="inline-flex items-center gap-2">
                  {deleting && <LoadingSpinner />}
                  Sim, remover
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
