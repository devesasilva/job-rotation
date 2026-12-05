import React from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, LogOut } from "lucide-react";
import NotificationBell from "./NotificationBell";
import Skeleton, { LoadingSpinner } from "./Skeleton";

const API = import.meta.env.VITE_BACKEND_API || "http://localhost:3000";

const obterIniciais = (nome = "") => {
  const partes = nome
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (partes.length === 0) {
    return "?";
  }

  if (partes.length === 1) {
    return partes[0].substring(0, 2).toUpperCase();
  }

  return (
    partes[0][0] + partes[partes.length - 1][0]
  ).toUpperCase();
};

export default function AppHeader({
  usuario = null,
  saindo = false,
  onLogout,
  showNotifications = true,
  showUserSection = true,
  showAvatar = true,
  subtitle = "Minha conta",
  backTo = "",
  backLabel = "Voltar",
  backBorderless = false,
  onLogoClick,
}) {
  const navigate = useNavigate();
  const [usuarioHeader, setUsuarioHeader] = React.useState(null);
  const [avatarUrlAtualizado, setAvatarUrlAtualizado] =
    React.useState(undefined);
  const [avatarCarregadoUrl, setAvatarCarregadoUrl] = React.useState(null);
  const [avatarFalhouUrl, setAvatarFalhouUrl] = React.useState(null);
  const [avatarRenovadoUrl, setAvatarRenovadoUrl] = React.useState(null);
  const usuarioExibido = usuario || usuarioHeader;
  const avatarUrl =
    avatarUrlAtualizado !== undefined
      ? avatarUrlAtualizado
      : usuario?.avatarUrl || usuarioHeader?.avatarUrl;
  const avatarCarregado = avatarCarregadoUrl === avatarUrl;
  const avatarFalhou = avatarFalhouUrl === avatarUrl;

  React.useEffect(() => {
    if (!showUserSection || !showAvatar) {
      return undefined;
    }

    let cancelado = false;
    const carregarUsuarioHeader = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        return;
      }

      try {
        const response = await axios.get(`${API}/auth/me`, {
          withCredentials: true,
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!cancelado) {
          setUsuarioHeader(response.data);
          setAvatarUrlAtualizado(response.data.avatarUrl || null);
        }
      } catch (error) {
        if (error.response?.status !== 401) {
          console.error("Erro ao carregar usuário no cabeçalho:", error);
        }
      }
    };

    carregarUsuarioHeader();
    return () => {
      cancelado = true;
    };
  }, [showAvatar, showUserSection]);

  const renovarAvatar = async () => {
    if (!avatarUrl || avatarRenovadoUrl === avatarUrl) {
      setAvatarFalhouUrl(avatarUrl);
      return;
    }

    setAvatarRenovadoUrl(avatarUrl);
    const token = localStorage.getItem("token");
    if (!token) {
      setAvatarFalhouUrl(avatarUrl);
      return;
    }

    try {
      const response = await axios.get(`${API}/auth/me`, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${token}` },
      });
      const novoUsuario = response.data;
      const novaUrl = novoUsuario.avatarUrl || null;
      setUsuarioHeader(novoUsuario);
      setAvatarUrlAtualizado(novaUrl);
      if (!novaUrl || novaUrl === avatarUrl) {
        setAvatarFalhouUrl(avatarUrl);
      }
    } catch (error) {
      console.error("Erro ao renovar foto de perfil no cabeçalho:", error);
      setAvatarFalhouUrl(avatarUrl);
    }
  };

  const handleLogo = () => {
    if (onLogoClick) {
      onLogoClick();
      return;
    }

    navigate("/main");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#deded9] bg-white/[0.94] backdrop-blur-[10px] transition-all duration-300">
      <div className="mx-auto flex h-[74px] w-[min(1160px,calc(100%-40px))] items-center justify-between gap-4 max-[620px]:h-16 max-[620px]:w-[min(calc(100%-28px),1160px)]">
        <div className="flex items-center gap-3">
          {backTo && (
            <button
              type="button"
              onClick={() => navigate(backTo)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#111111] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                backBorderless
                  ? "border border-transparent hover:bg-gray-100"
                  : "border-[1.5px] border-gray-300 hover:bg-gray-50"
              }`}
              title={`Voltar para ${backLabel}`}
            >
              <ArrowLeft size={14} strokeWidth={2.2} aria-hidden="true" />
              <span>{backLabel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleLogo}
            aria-label="Job Rotation"
            className="flex cursor-pointer items-center gap-[10px] border-0 bg-transparent p-0 text-[18px] font-bold tracking-[-0.04em] text-[#111111]"
          >
            <img
              src="/logo.png"
              alt=""
              className="h-[24px] w-[24px] object-contain"
            />
            <span>Job Rotation</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {showNotifications && <NotificationBell />}

          {showUserSection && (
            <>
              <div className="hidden text-right sm:block">
                <p className="text-xs font-bold text-[#111111]">
                  {usuarioExibido?.nome || "Usuário"}
                </p>

                <p className="text-[11px] font-medium text-[#555555]">
                  {subtitle}
                </p>
              </div>

              {showAvatar && (
                <button
                  type="button"
                  onClick={() => navigate("/perfil")}
                  className="relative grid h-10 w-10 cursor-pointer place-items-center overflow-hidden rounded-full bg-[#ffd84d] text-xs font-bold text-[#111111] ring-1 ring-gray-300 transition-transform duration-200 hover:scale-105"
                  title={
                    usuarioExibido?.nome
                      ? `Perfil de ${usuarioExibido.nome}`
                      : "Meu perfil"
                  }
                >
                  {avatarUrl && !avatarFalhou ? (
                    <>
                      {!avatarCarregado && (
                        <Skeleton className="absolute inset-0 z-0 h-full w-full rounded-full" />
                      )}
                      <img
                        key={avatarUrl}
                        src={avatarUrl}
                        alt={usuarioExibido?.nome || "Foto de perfil"}
                        onLoad={() => setAvatarCarregadoUrl(avatarUrl)}
                        onError={renovarAvatar}
                        className={`relative z-10 h-full w-full rounded-full object-cover ${
                          avatarCarregado ? "" : "invisible"
                        }`}
                      />
                    </>
                  ) : (
                    obterIniciais(usuarioExibido?.nome)
                  )}
                </button>
              )}

              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  disabled={saindo}
                  aria-busy={saindo}
                  title="Sair"
                  className="flex h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[#b9362d] transition-colors hover:bg-[#fff1ef] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LogOut size={18} strokeWidth={2.2} aria-hidden="true" />
                  <span className="hidden sm:inline">
                    <span className="inline-flex items-center gap-2">
                      {saindo && <LoadingSpinner />}
                      Sair
                    </span>
                  </span>
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
