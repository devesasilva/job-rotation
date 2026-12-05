import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { createPortal } from "react-dom";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  CalendarCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import AppHeader from "../components/AppHeader";
import Skeleton, { LoadingSpinner } from "../components/Skeleton";
import { useNotifications } from "../contexts/NotificationContext";

const API = import.meta.env.VITE_BACKEND_API;

function SeletorEditavel({
  id,
  valor,
  opcoes,
  obterTexto,
  placeholder,
  ariaLabel,
  desabilitado,
  aoSelecionar,
  aoAdicionar,
  className = "relative min-w-[190px]",
  compacto = false,
}) {
  const [editando, setEditando] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [texto, setTexto] = useState("");
  const [posicaoDropdown, setPosicaoDropdown] = useState(null);
  const campoRef = useRef(null);
  const selecionada = opcoes.find((opcao) => opcao._id === valor);

  useEffect(() => {
    if (!editando) {
      setTexto(selecionada ? obterTexto(selecionada) : "");
    }
  }, [editando, selecionada, obterTexto]);

  const opcoesFiltradas = opcoes.filter((opcao) =>
    obterTexto(opcao).toLowerCase().includes(texto.trim().toLowerCase())
  );

  useEffect(() => {
    if (!aberto) {
      setPosicaoDropdown(null);
      return undefined;
    }

    const atualizarPosicao = () => {
      const campo = campoRef.current;
      if (!campo) {
        return;
      }

      const retangulo = campo.getBoundingClientRect();
      const abaixo = window.innerHeight - retangulo.bottom - 8;
      const acima = retangulo.top - 8;
      const abrirAcima = abaixo < 180 && acima > abaixo;
      const espacoDisponivel = abrirAcima ? acima : abaixo;
      const largura = Math.min(retangulo.width, window.innerWidth - 16);
      const esquerda = Math.max(
        8,
        Math.min(retangulo.left, window.innerWidth - largura - 8)
      );

      setPosicaoDropdown({
        left: esquerda,
        top: abrirAcima ? retangulo.top - 6 : retangulo.bottom + 6,
        width: largura,
        maxHeight: Math.max(100, Math.min(224, espacoDisponivel)),
        transform: abrirAcima ? "translateY(-100%)" : undefined,
      });
    };

    atualizarPosicao();
    window.addEventListener("resize", atualizarPosicao);
    window.addEventListener("scroll", atualizarPosicao, true);

    return () => {
      window.removeEventListener("resize", atualizarPosicao);
      window.removeEventListener("scroll", atualizarPosicao, true);
    };
  }, [aberto]);

  const encerrarEdicao = () => {
    const encontrada = opcoes.find(
      (opcao) =>
        obterTexto(opcao).toLowerCase() === texto.trim().toLowerCase()
    );
    if (encontrada && encontrada._id !== valor) {
      aoSelecionar(encontrada._id);
    }
    setEditando(false);
    setAberto(false);
  };

  const selecionar = (opcao) => {
    setTexto(obterTexto(opcao));
    setEditando(false);
    setAberto(false);
    if (opcao._id !== valor) {
      aoSelecionar(opcao._id);
    }
  };

  useEffect(() => {
    if (!aberto) {
      return undefined;
    }

    const fecharAoClicarFora = (evento) => {
      const lista = document.getElementById(`${id}-opcoes`);
      if (
        campoRef.current?.contains(evento.target) ||
        lista?.contains(evento.target)
      ) {
        return;
      }

      const encontrada = opcoes.find(
        (opcao) =>
          obterTexto(opcao).toLowerCase() === texto.trim().toLowerCase()
      );
      if (encontrada && encontrada._id !== valor) {
        aoSelecionar(encontrada._id);
      }
      setEditando(false);
      setAberto(false);
    };

    document.addEventListener("mousedown", fecharAoClicarFora);
    return () =>
      document.removeEventListener("mousedown", fecharAoClicarFora);
  }, [aberto, aoSelecionar, id, obterTexto, opcoes, texto, valor]);

  return (
    <div
      ref={campoRef}
      className={className}
      onBlur={(evento) => {
        if (!evento.currentTarget.contains(evento.relatedTarget)) {
          encerrarEdicao();
        }
      }}
    >
      {editando ? (
        <div className="relative rounded-[9px] border border-sky-600 bg-white shadow-sm focus-within:ring-2 focus-within:ring-sky-100">
          <input
            id={id}
            autoFocus
            value={texto}
            placeholder={placeholder}
            disabled={desabilitado}
            aria-label={ariaLabel}
            aria-expanded={aberto}
            aria-controls={`${id}-opcoes`}
            onFocus={() => setAberto(true)}
            onChange={(evento) => {
              setTexto(evento.target.value);
              setAberto(true);
            }}
            onKeyDown={(evento) => {
              if (evento.key === "Escape") {
                setTexto(selecionada ? obterTexto(selecionada) : "");
                setEditando(false);
                setAberto(false);
              }
            }}
            className={`w-full rounded-[9px] bg-transparent py-2 pl-3 pr-11 ${compacto ? "text-xs" : "text-sm"} font-medium outline-none disabled:cursor-not-allowed disabled:opacity-60`}
          />
          {aoAdicionar && (
            <button
              type="button"
              onClick={() => {
                setEditando(false);
                setAberto(false);
                aoAdicionar();
              }}
              aria-label={`Adicionar ${ariaLabel.toLowerCase()}`}
              title={`Adicionar ${ariaLabel.toLowerCase()}`}
              className="absolute right-1 top-1 grid h-8 w-8 cursor-pointer place-items-center rounded-[7px] text-sky-600 transition-colors hover:bg-sky-50"
            >
              <Plus size={17} strokeWidth={2.5} aria-hidden="true" />
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          disabled={desabilitado}
          aria-label={`${ariaLabel}: ${selecionada ? obterTexto(selecionada) : placeholder}`}
          onClick={() => {
            setTexto("");
            setEditando(true);
            setAberto(true);
          }}
          className={`group flex min-h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] border border-transparent px-2 text-left ${compacto ? "text-xs" : "text-sm"} font-semibold text-[#111111] transition-colors hover:bg-gray-50 focus:border-sky-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <span className="flex min-w-0 items-center gap-2">
            {selecionada && (selecionada.usuario || selecionada.avatarUrl) ? (
              <AvatarMembro membro={selecionada} tamanho="h-7 w-7" />
            ) : null}
            <span className={selecionada ? "truncate" : "truncate text-[#999999]"}>
              {selecionada ? obterTexto(selecionada) : placeholder}
            </span>
          </span>
          <ChevronDown
            size={15}
            className="shrink-0 text-[#777777] transition-transform group-hover:text-sky-600"
            aria-hidden="true"
          />
        </button>
      )}
      {aberto &&
        posicaoDropdown &&
        createPortal(
          <div
            id={`${id}-opcoes`}
            role="listbox"
            style={{
              position: "fixed",
              left: posicaoDropdown.left,
              top: posicaoDropdown.top,
              width: posicaoDropdown.width,
              maxHeight: posicaoDropdown.maxHeight,
              transform: posicaoDropdown.transform,
              zIndex: 110,
            }}
            className="overflow-y-auto rounded-[10px] border border-gray-200 bg-white p-1.5 shadow-xl"
          >
            {opcoesFiltradas.length ? (
              opcoesFiltradas.map((opcao) => (
                <button
                  key={opcao._id}
                  type="button"
                  role="option"
                  aria-selected={opcao._id === valor}
                  onMouseDown={(evento) => evento.preventDefault()}
                  onClick={() => selecionar(opcao)}
                  className={`flex w-full cursor-pointer items-center gap-2 rounded-[7px] px-2.5 py-2 text-left ${compacto ? "text-xs" : "text-sm"} font-medium text-[#111111] transition-colors hover:bg-sky-50`}
                >
                  {opcao.usuario ? (
                    <AvatarMembro membro={opcao} tamanho="h-7 w-7" />
                  ) : null}
                  <span className="truncate">{obterTexto(opcao)}</span>
                </button>
              ))
            ) : (
              <p className="px-2.5 py-2 text-xs font-medium text-[#777777]">
                Nenhuma opção encontrada.
              </p>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}

function AvatarMembro({ membro, tamanho = "h-11 w-11" }) {
  const [urlFalhou, setUrlFalhou] = useState(null);
  const nome =
    membro?.usuario?.nome ||
    membro?.nome ||
    membro?.usuario?.email ||
    membro?.email ||
    "Usuário";
  const avatarUrl =
    membro?.usuario?.avatarUrl ||
    membro?.usuario?.avatar?.avatarUrl ||
    membro?.avatarUrl ||
    membro?.avatar?.avatarUrl;
  const iniciais = nome
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();

  return (
    <span
      className={`inline-grid ${tamanho} shrink-0 place-items-center overflow-hidden rounded-full bg-[#8eb9ff]/40 text-xs font-extrabold text-[#111111]`}
      aria-hidden="true"
    >
      {avatarUrl && urlFalhou !== avatarUrl ? (
        <img
          src={avatarUrl}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setUrlFalhou(avatarUrl)}
        />
      ) : (
        iniciais || "?"
      )}
    </span>
  );
}

function SeletorCicloRodizio({ valor, aoAlterar }) {
  const [aberto, setAberto] = useState(false);
  const seletorRef = useRef(null);
  const opcoes = [
    { valor: "Diário", descricao: "A cada dia" },
    { valor: "Semanal", descricao: "A cada semana" },
    { valor: "Quinzenal", descricao: "A cada duas semanas" },
    { valor: "Mensal", descricao: "A cada mês" },
    { valor: "Anual", descricao: "A cada ano" },
  ];

  useEffect(() => {
    if (!aberto) {
      return undefined;
    }

    const fecharSeExterno = (evento) => {
      if (!seletorRef.current?.contains(evento.target)) {
        setAberto(false);
      }
    };
    const fecharComEscape = (evento) => {
      if (evento.key === "Escape") {
        setAberto(false);
      }
    };

    document.addEventListener("mousedown", fecharSeExterno);
    document.addEventListener("keydown", fecharComEscape);
    return () => {
      document.removeEventListener("mousedown", fecharSeExterno);
      document.removeEventListener("keydown", fecharComEscape);
    };
  }, [aberto]);

  return (
    <div
      ref={seletorRef}
      className="relative"
      onBlur={(evento) => {
        if (!evento.currentTarget.contains(evento.relatedTarget)) {
          setAberto(false);
        }
      }}
    >
      <button
        type="button"
        id="ciclo-rodizio"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls="opcoes-ciclo-rodizio"
        onClick={() => setAberto((atual) => !atual)}
        className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] border-[1.5px] border-gray-300 bg-white px-3.5 py-2.5 text-left shadow-sm outline-none transition-all hover:border-sky-300 focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
      >
        <span className="flex items-center gap-3">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-sky-50 text-sky-600">
            <Calendar size={17} aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold text-[#111111]">
            {valor}
          </span>
        </span>
        <ChevronDown
          size={17}
          aria-hidden="true"
          className={`text-sky-600 transition-transform ${
            aberto ? "rotate-180" : ""
          }`}
        />
      </button>

      {aberto && (
        <div
          id="opcoes-ciclo-rodizio"
          role="listbox"
          aria-label="Tipo de rodízio"
          className="absolute left-0 right-0 top-full z-[70] mt-2 overflow-hidden rounded-[12px] border border-gray-200 bg-white p-1.5 shadow-xl"
        >
          {opcoes.map((opcao) => (
            <button
              key={opcao.valor}
              type="button"
              role="option"
              aria-selected={valor === opcao.valor}
              onClick={() => {
                aoAlterar(opcao.valor);
                setAberto(false);
              }}
              className={`flex w-full cursor-pointer items-center justify-between rounded-[8px] px-3 py-2.5 text-left transition-colors ${
                valor === opcao.valor
                  ? "bg-sky-50 text-sky-700"
                  : "text-[#111111] hover:bg-gray-50"
              }`}
            >
              <span>
                <span className="block text-sm font-semibold">
                  {opcao.valor}
                </span>
                <span className="mt-0.5 block text-xs font-medium text-[#777777]">
                  {opcao.descricao}
                </span>
              </span>
              {valor === opcao.valor && (
                <span className="h-2 w-2 rounded-full bg-sky-600" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SeletorDataHora({ id, valor, aoAlterar, placeholder }) {
  const [aberto, setAberto] = useState(false);
  const [mesExibido, setMesExibido] = useState(new Date());
  const [hora, setHora] = useState("00");
  const [minuto, setMinuto] = useState("00");
  const [posicao, setPosicao] = useState(null);
  const seletorRef = useRef(null);
  const painelRef = useRef(null);
  const horaSelecionadaRef = useRef(null);
  const minutoSelecionadoRef = useRef(null);
  const [dataSelecionada, horarioSelecionado] = valor
    ? valor.split("T")
    : ["", ""];
  const [anoSelecionado, mesSelecionado, diaSelecionado] =
    dataSelecionada.split("-").map(Number);
  const dataValida =
    anoSelecionado && mesSelecionado && diaSelecionado
      ? new Date(anoSelecionado, mesSelecionado - 1, diaSelecionado)
      : null;
  const diaAtual = new Date();
  const dataFormatada = dataValida
    ? `${String(diaSelecionado).padStart(2, "0")}/${String(
        mesSelecionado
      ).padStart(2, "0")}/${anoSelecionado}`
    : "";
  const horaFormatada = horarioSelecionado || `${hora}:${minuto}`;
  const rotulo = dataValida
    ? `${dataFormatada} · ${horaFormatada}`
    : placeholder;
  const primeiroDiaMes = new Date(
    mesExibido.getFullYear(),
    mesExibido.getMonth(),
    1
  );
  const diasNoMes = new Date(
    mesExibido.getFullYear(),
    mesExibido.getMonth() + 1,
    0
  ).getDate();
  const quantidadeDias = Math.ceil(
    (primeiroDiaMes.getDay() + diasNoMes) / 7
  ) * 7;
  const diasCalendario = Array.from({ length: quantidadeDias }, (_, indice) =>
    new Date(
      mesExibido.getFullYear(),
      mesExibido.getMonth(),
      indice - primeiroDiaMes.getDay() + 1
    )
  );

  const formatarDataLocal = (data) =>
    `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(data.getDate()).padStart(2, "0")}`;

  const abrirSeletor = () => {
    const dataInicial = dataValida || new Date();
    setMesExibido(
      new Date(dataInicial.getFullYear(), dataInicial.getMonth(), 1)
    );
    if (horarioSelecionado) {
      const [horaAtual, minutoAtual] = horarioSelecionado.split(":");
      setHora(horaAtual);
      setMinuto(minutoAtual);
    } else {
      setHora("00");
      setMinuto("00");
    }
    setAberto(true);
  };

  useEffect(() => {
    if (!aberto) {
      setPosicao(null);
      return undefined;
    }

    const atualizarPosicao = () => {
      const campo = seletorRef.current;
      if (!campo) {
        return;
      }

      const retangulo = campo.getBoundingClientRect();
      const largura = Math.min(500, window.innerWidth - 16);
      const esquerda = Math.max(
        8,
        Math.min(retangulo.left, window.innerWidth - largura - 8)
      );

      setPosicao({
        left: esquerda,
        top: retangulo.bottom + 6,
        width: largura,
        maxHeight: Math.max(
          120,
          window.innerHeight - retangulo.bottom - 16
        ),
      });
    };
    const fecharSeExterno = (evento) => {
      if (
        !seletorRef.current?.contains(evento.target) &&
        !painelRef.current?.contains(evento.target)
      ) {
        setAberto(false);
      }
    };
    const fecharComEscape = (evento) => {
      if (evento.key === "Escape") {
        setAberto(false);
      }
    };

    atualizarPosicao();
    document.addEventListener("mousedown", fecharSeExterno);
    document.addEventListener("keydown", fecharComEscape);
    window.addEventListener("resize", atualizarPosicao);
    window.addEventListener("scroll", atualizarPosicao, true);
    return () => {
      document.removeEventListener("mousedown", fecharSeExterno);
      document.removeEventListener("keydown", fecharComEscape);
      window.removeEventListener("resize", atualizarPosicao);
      window.removeEventListener("scroll", atualizarPosicao, true);
    };
  }, [aberto]);

  useEffect(() => {
    if (aberto) {
      horaSelecionadaRef.current?.scrollIntoView({ block: "center" });
      minutoSelecionadoRef.current?.scrollIntoView({ block: "center" });
    }
  }, [aberto, hora, minuto]);

  const selecionarData = (data) => {
    aoAlterar(`${formatarDataLocal(data)}T${hora}:${minuto}`);
  };

  const selecionarHora = (novaHora) => {
    setHora(novaHora);
    if (dataValida) {
      aoAlterar(`${dataSelecionada}T${novaHora}:${minuto}`);
    }
  };

  const selecionarMinuto = (novoMinuto) => {
    setMinuto(novoMinuto);
    if (dataValida) {
      aoAlterar(`${dataSelecionada}T${hora}:${novoMinuto}`);
    }
  };

  return (
    <div ref={seletorRef}>
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={aberto}
        aria-controls={`${id}-painel`}
        aria-label={`${placeholder}: ${dataValida ? rotulo : "selecionar"}`}
        onClick={() => (aberto ? setAberto(false) : abrirSeletor())}
        className="flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-3 rounded-[9px] border-[1.5px] border-gray-300 bg-white px-3.5 py-2.5 text-left text-sm font-medium text-[#111111] outline-none transition-colors hover:border-sky-300 focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
      >
        <span className={dataValida ? "truncate" : "truncate text-[#8b8b8b]"}>
          {rotulo}
        </span>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-sky-50 text-sky-600">
          <Calendar size={16} aria-hidden="true" />
        </span>
      </button>

      {aberto &&
        posicao &&
        createPortal(
          <div
            ref={painelRef}
            id={`${id}-painel`}
            role="dialog"
            aria-label={`Selecionar ${placeholder.toLowerCase()}`}
            style={{
              position: "fixed",
              left: posicao.left,
              top: posicao.top,
              width: posicao.width,
              maxHeight: posicao.maxHeight,
              zIndex: 120,
            }}
            className="grid gap-4 overflow-y-auto rounded-[14px] border border-gray-200 bg-white p-4 shadow-2xl sm:grid-cols-[minmax(0,1fr)_142px]"
          >
            <section aria-label="Calendário">
              <div className="mb-3 flex items-center justify-between">
                <button
                  type="button"
                  aria-label="Mês anterior"
                  onClick={() =>
                    setMesExibido(
                      new Date(
                        mesExibido.getFullYear(),
                        mesExibido.getMonth() - 1,
                        1
                      )
                    )
                  }
                  className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-gray-600 transition-colors hover:bg-sky-50 hover:text-sky-700"
                >
                  <ChevronLeft size={17} aria-hidden="true" />
                </button>
                <p className="text-sm font-bold capitalize text-[#111111]">
                  {mesExibido.toLocaleDateString("pt-BR", {
                    month: "long",
                    year: "numeric",
                  })}
                </p>
                <button
                  type="button"
                  aria-label="Próximo mês"
                  onClick={() =>
                    setMesExibido(
                      new Date(
                        mesExibido.getFullYear(),
                        mesExibido.getMonth() + 1,
                        1
                      )
                    )
                  }
                  className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-gray-600 transition-colors hover:bg-sky-50 hover:text-sky-700"
                >
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-7 text-center text-[11px] font-bold text-gray-500">
                {["D", "S", "T", "Q", "Q", "S", "S"].map((dia, indice) => (
                  <span key={`${dia}-${indice}`} className="py-1.5">
                    {dia}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-y-1">
                {diasCalendario.map((dia) => {
                  const dataDia = formatarDataLocal(dia);
                  const selecionado = dataDia === dataSelecionada;
                  const noMesAtual =
                    dia.getMonth() === mesExibido.getMonth();
                  const hoje = dataDia === formatarDataLocal(diaAtual);
                  return (
                    <button
                      key={dataDia}
                      type="button"
                      aria-label={dia.toLocaleDateString("pt-BR", {
                        dateStyle: "full",
                      })}
                      aria-pressed={selecionado}
                      onClick={() => selecionarData(dia)}
                      className={`mx-auto grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-xs font-medium transition-colors ${
                        selecionado
                          ? "bg-sky-600 font-bold text-white"
                          : noMesAtual
                          ? "text-[#111111] hover:bg-sky-50 hover:text-sky-700"
                          : "text-gray-400 hover:bg-gray-100"
                      } ${hoje && !selecionado ? "ring-1 ring-sky-300" : ""}`}
                    >
                      {dia.getDate()}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="border-t border-gray-100 pt-3 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
              <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-600">
                <Clock3 size={15} className="text-sky-600" aria-hidden="true" />
                Horário
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div
                  aria-label="Horas"
                  className="h-52 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-1"
                >
                  {Array.from({ length: 24 }, (_, indice) =>
                    String(indice).padStart(2, "0")
                  ).map((opcaoHora) => (
                    <button
                      key={opcaoHora}
                      ref={
                        hora === opcaoHora ? horaSelecionadaRef : undefined
                      }
                      type="button"
                      aria-pressed={hora === opcaoHora}
                      onClick={() => selecionarHora(opcaoHora)}
                      className={`mb-1 h-8 w-full cursor-pointer rounded-md text-xs transition-colors last:mb-0 ${
                        hora === opcaoHora
                          ? "bg-sky-600 font-bold text-white"
                          : "text-[#111111] hover:bg-sky-50"
                      }`}
                    >
                      {opcaoHora}
                    </button>
                  ))}
                </div>
                <div
                  aria-label="Minutos"
                  className="h-52 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-1"
                >
                  {Array.from({ length: 60 }, (_, indice) =>
                    String(indice).padStart(2, "0")
                  ).map((opcaoMinuto) => (
                    <button
                      key={opcaoMinuto}
                      ref={
                        minuto === opcaoMinuto
                          ? minutoSelecionadoRef
                          : undefined
                      }
                      type="button"
                      aria-pressed={minuto === opcaoMinuto}
                      onClick={() => selecionarMinuto(opcaoMinuto)}
                      className={`mb-1 h-8 w-full cursor-pointer rounded-md text-xs transition-colors last:mb-0 ${
                        minuto === opcaoMinuto
                          ? "bg-sky-600 font-bold text-white"
                          : "text-[#111111] hover:bg-sky-50"
                      }`}
                    >
                      {opcaoMinuto}
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-2 text-center text-xs font-semibold text-gray-500">
                Hora · minuto
              </p>
            </section>
          </div>,
          document.body
        )}
    </div>
  );
}

export default function Organizacao() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { adicionarToast } = useNotifications();

  const [organizacao, setOrganizacao] = useState(null);
  const [membros, setMembros] = useState([]);
  const [funcoes, setFuncoes] = useState([]);
  const [rodizios, setRodizios] = useState([]);
  const [minhaRotacaoAtual, setMinhaRotacaoAtual] = useState([]);
  const [rodizioSelecionado, setRodizioSelecionado] = useState(null);
  const [usuario, setUsuario] = useState(null);

  const [abaAtiva, setAbaAtiva] = useState("membros");

  const [loading, setLoading] = useState(true);
  const [loadingMembros, setLoadingMembros] = useState(false);
  const [loadingFuncoes, setLoadingFuncoes] = useState(false);
  const [loadingRodizios, setLoadingRodizios] = useState(false);
  const [loadingMinhaRotacao, setLoadingMinhaRotacao] = useState(false);
  const [loadingRodizioDetalhe, setLoadingRodizioDetalhe] =
    useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [errorMembros, setErrorMembros] = useState("");
  const [errorFuncoes, setErrorFuncoes] = useState("");
  const [errorRodizios, setErrorRodizios] = useState("");
  const [errorMinhaRotacao, setErrorMinhaRotacao] = useState("");

  const [saindo, setSaindo] = useState(false);

  const [modalAdicionarAberto, setModalAdicionarAberto] =
    useState(false);
  const [emailMembro, setEmailMembro] = useState("");
  const [perfilMembro, setPerfilMembro] = useState("Membro");
  const [adicionandoMembro, setAdicionandoMembro] = useState(false);

  const [modalEditarAberto, setModalEditarAberto] =
    useState(false);
  const [membroSelecionado, setMembroSelecionado] =
    useState(null);
  const [perfilEditado, setPerfilEditado] = useState("");
  const [editandoMembro, setEditandoMembro] = useState(false);

  const [membroParaExcluir, setMembroParaExcluir] =
    useState(null);
  const [excluindoMembro, setExcluindoMembro] =
    useState(false);

  const [modalAdicionarFuncaoAberto, setModalAdicionarFuncaoAberto] =
    useState(false);
  const [modalEditarFuncaoAberto, setModalEditarFuncaoAberto] =
    useState(false);
  const [funcaoSelecionada, setFuncaoSelecionada] = useState(null);
  const [nomeFuncao, setNomeFuncao] = useState("");
  const [descricaoFuncao, setDescricaoFuncao] = useState("");
  const [adicionandoFuncao, setAdicionandoFuncao] = useState(false);
  const [editandoFuncao, setEditandoFuncao] = useState(false);

  const [funcaoParaExcluir, setFuncaoParaExcluir] = useState(null);
  const [excluindoFuncao, setExcluindoFuncao] = useState(false);

  const [modalAgendarRodizioAberto, setModalAgendarRodizioAberto] =
    useState(false);
  const [cicloRodizio, setCicloRodizio] = useState("Mensal");
  const [dataInicioRodizio, setDataInicioRodizio] = useState("");
  const [dataFimRodizio, setDataFimRodizio] = useState("");
  const [agendandoRodizio, setAgendandoRodizio] =
    useState(false);
  const [alterandoAtribuicoes, setAlterandoAtribuicoes] =
    useState(false);
  const [errorAtribuicoes, setErrorAtribuicoes] =
    useState("");
  const [cicloEditado, setCicloEditado] = useState("Mensal");
  const [dataInicioEditada, setDataInicioEditada] =
    useState("");
  const [dataFimEditada, setDataFimEditada] = useState("");
  const [salvandoDetalhesRodizio, setSalvandoDetalhesRodizio] =
    useState(false);
  const [errorDetalhesRodizio, setErrorDetalhesRodizio] =
    useState("");
  const [rodizioParaRotacionar, setRodizioParaRotacionar] =
    useState(null);
  const [rotacionandoRodizioId, setRotacionandoRodizioId] =
    useState(null);
  const [errorRotacionarRodizio, setErrorRotacionarRodizio] =
    useState("");
  const [rodizioParaExcluir, setRodizioParaExcluir] =
    useState(null);
  const [excluindoRodizioId, setExcluindoRodizioId] =
    useState(null);
  const [errorExcluirRodizio, setErrorExcluirRodizio] =
    useState("");

  useEffect(() => {
    carregarOrganizacao();
    carregarMembros();
    carregarFuncoes();
    carregarUsuario();
  }, [id]);

  useEffect(() => {
    if (abaAtiva === "rodizios") {
      carregarRodizios();
      carregarMinhaRotacaoAtual();
    }
  }, [abaAtiva, id]);

  const getConfig = () => {
    const token = localStorage.getItem("token");

    return {
      withCredentials: true,
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    };
  };

  const carregarUsuario = async () => {
    try {
      const response = await axios.get(
        `${API}/auth/me`,
        getConfig()
      );

      setUsuario(response.data);
    } catch (error) {
      console.error(
        "Erro ao carregar usuário:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    }
  };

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
      localStorage.removeItem("token");
      setUsuario(null);
      setSaindo(false);
      navigate("/login");
    }
  };

  const carregarOrganizacao = async () => {
    setLoading(true);
    setErrorMsg("");

    try {
      const response = await axios.get(
        `${API}/organizacoes/${id}`,
        getConfig()
      );

      setOrganizacao(response.data);
    } catch (error) {
      console.error(
        "Erro ao carregar organização:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorMsg(
        error.response?.data?.mensagem ||
          "Não foi possível carregar a organização."
      );
    } finally {
      setLoading(false);
    }
  };

  const carregarMembros = async ({ silencioso = false } = {}) => {
    if (!silencioso) {
      setLoadingMembros(true);
    }
    setErrorMembros("");

    try {
      const response = await axios.get(
        `${API}/organizacoes/${id}/membros`,
        getConfig()
      );

      setMembros(response.data || []);
    } catch (error) {
      console.error(
        "Erro ao carregar membros:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorMembros(
        error.response?.data?.mensagem ||
          "Não foi possível carregar os membros."
      );
    } finally {
      if (!silencioso) {
        setLoadingMembros(false);
      }
    }
  };

  const carregarFuncoes = async ({ silencioso = false } = {}) => {
    if (!silencioso) {
      setLoadingFuncoes(true);
    }
    setErrorFuncoes("");

    try {
      const response = await axios.get(
        `${API}/organizacoes/${id}/funcoes`,
        getConfig()
      );

      setFuncoes(response.data || []);
    } catch (error) {
      console.error(
        "Erro ao carregar funções:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorFuncoes(
        error.response?.data?.mensagem ||
          "Não foi possível carregar as funções."
      );
    } finally {
      if (!silencioso) {
        setLoadingFuncoes(false);
      }
    }
  };

  const carregarRodizios = async ({ silencioso = false } = {}) => {
    if (!silencioso) {
      setLoadingRodizios(true);
    }
    setErrorRodizios("");

    try {
      const response = await axios.get(
        `${API}/organizacoes/${id}/rodizios`,
        getConfig()
      );

      setRodizios(response.data || []);
    } catch (error) {
      console.error(
        "Erro ao carregar rodízios:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorRodizios(
        error.response?.data?.mensagem ||
          "Não foi possível carregar os rodízios."
      );
    } finally {
      if (!silencioso) {
        setLoadingRodizios(false);
      }
    }
  };

  const carregarMinhaRotacaoAtual = async ({ silencioso = false } = {}) => {
    if (!silencioso) {
      setLoadingMinhaRotacao(true);
    }
    setErrorMinhaRotacao("");

    try {
      const response = await axios.get(
        `${API}/organizacoes/${id}/rodizios/minha`,
        getConfig()
      );

      setMinhaRotacaoAtual(response.data || []);
    } catch (error) {
      console.error(
        "Erro ao carregar minha rotação atual:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorMinhaRotacao(
        error.response?.data?.mensagem ||
          "Não foi possível consultar sua rotação atual."
      );
    } finally {
      if (!silencioso) {
        setLoadingMinhaRotacao(false);
      }
    }
  };

  const abrirDetalhesRodizio = async (rodizioId) => {
    if (!rodizioId) {
      return;
    }

    setLoadingRodizioDetalhe(true);
    setErrorRodizios("");
    setErrorAtribuicoes("");

    try {
      const response = await axios.get(
        `${API}/organizacoes/${id}/rodizios/${rodizioId}`,
        getConfig()
      );

      setRodizioSelecionado(response.data);
      setCicloEditado(response.data.ciclo || "Mensal");
      setDataInicioEditada(
        converterParaDataHoraLocal(response.data.dataInicio)
      );
      setDataFimEditada(
        converterParaDataHoraLocal(response.data.dataFim)
      );
      setErrorDetalhesRodizio("");
    } catch (error) {
      console.error(
        "Erro ao buscar rodízio:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorRodizios(
        error.response?.data?.mensagem ||
          "Não foi possível carregar os detalhes do rodízio."
      );
    } finally {
      setLoadingRodizioDetalhe(false);
    }
  };

  const salvarAtribuicoes = async (
    rodizioId,
    metodo,
    caminho = "",
    dados
  ) => {
    if (alterandoAtribuicoes) {
      return;
    }

    setAlterandoAtribuicoes(true);
    setErrorAtribuicoes("");

    try {
      const response = await axios({
        method: metodo,
        url: `${API}/organizacoes/${id}/rodizios/${rodizioId}/atribuicoes${caminho}`,
        data: dados,
        ...getConfig(),
      });
      const rodizioAtualizado = response.data.rodizio;

      setRodizioSelecionado((atual) =>
        atual?._id === rodizioAtualizado._id
          ? rodizioAtualizado
          : atual
      );
      setRodizios((atuais) =>
        atuais.map((rodizio) =>
          rodizio._id === rodizioAtualizado._id
            ? rodizioAtualizado
            : rodizio
        )
      );
      await carregarMinhaRotacaoAtual({ silencioso: true });
      adicionarToast("Tabela do rodízio atualizada com sucesso.");
    } catch (error) {
      console.error(
        "Erro ao atualizar a tabela do rodízio:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorAtribuicoes(
        error.response?.data?.mensagem ||
          "Não foi possível atualizar a tabela do rodízio."
      );
      adicionarToast(
        error.response?.data?.mensagem ||
          "Não foi possível atualizar a tabela do rodízio.",
        "erro"
      );
    } finally {
      setAlterandoAtribuicoes(false);
    }
  };

  const adicionarLinhaAtribuicao = (
    rodizioId = rodizioSelecionado?._id
  ) => {
    if (!rodizioId) {
      return;
    }

    salvarAtribuicoes(
      rodizioId,
      "post",
      "",
      {}
    );
  };

  const atualizarCelulaAtribuicao = (
    atribuicaoId,
    campo,
    valor,
    rodizioId = rodizioSelecionado?._id
  ) => {
    if (!rodizioId) {
      return;
    }

    salvarAtribuicoes(
      rodizioId,
      "patch",
      `/${atribuicaoId}`,
      { [campo]: valor || null }
    );
  };

  const removerLinhaAtribuicao = (
    atribuicaoId,
    rodizioId = rodizioSelecionado?._id
  ) => {
    if (!rodizioId) {
      return;
    }

    salvarAtribuicoes(
      rodizioId,
      "delete",
      `/${atribuicaoId}`
    );
  };

  const salvarDetalhesRodizio = async (e) => {
    e.preventDefault();

    if (!dataInicioEditada || !dataFimEditada) {
      setErrorDetalhesRodizio(
        "Informe as datas de início e término."
      );
      return;
    }

    const inicio = new Date(dataInicioEditada);
    const fim = new Date(dataFimEditada);

    if (
      Number.isNaN(inicio.getTime()) ||
      Number.isNaN(fim.getTime()) ||
      inicio >= fim
    ) {
      setErrorDetalhesRodizio(
        "A data de início deve ser anterior à data de término."
      );
      return;
    }

    setSalvandoDetalhesRodizio(true);
    setErrorDetalhesRodizio("");

    try {
      const response = await axios.patch(
        `${API}/organizacoes/${id}/rodizios/${rodizioSelecionado._id}`,
        {
          ciclo: cicloEditado,
          dataInicio: inicio.toISOString(),
          dataFim: fim.toISOString(),
        },
        getConfig()
      );
      const rodizioAtualizado = response.data.rodizio;

      setRodizioSelecionado(rodizioAtualizado);
      setRodizios((atuais) =>
        atuais.map((rodizio) =>
          rodizio._id === rodizioAtualizado._id
            ? rodizioAtualizado
            : rodizio
        )
      );
      setErrorAtribuicoes("");
      setErrorDetalhesRodizio("");
      await carregarMinhaRotacaoAtual({ silencioso: true });
      setRodizioSelecionado(null);
      adicionarToast("Rodízio atualizado com sucesso.");
    } catch (error) {
      console.error(
        "Erro ao atualizar os dados do rodízio:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorDetalhesRodizio(
        error.response?.data?.mensagem ||
          error.message ||
          "Não foi possível atualizar os dados do rodízio."
      );
    } finally {
      setSalvandoDetalhesRodizio(false);
    }
  };

  const confirmarRotacaoManual = async () => {
    if (!rodizioParaRotacionar || rotacionandoRodizioId) {
      return;
    }

    const { _id: rodizioId } = rodizioParaRotacionar;
    setRotacionandoRodizioId(rodizioId);
    setErrorRotacionarRodizio("");

    try {
      const response = await axios.post(
        `${API}/organizacoes/${id}/rodizios/${rodizioId}/rotacionar`,
        {},
        getConfig()
      );
      const rodizioAtualizado = response.data.rodizio;

      setRodizios((atuais) =>
        atuais.map((rodizio) =>
          rodizio._id === rodizioAtualizado._id
            ? rodizioAtualizado
            : rodizio
        )
      );
      setRodizioSelecionado((atual) =>
        atual?._id === rodizioAtualizado._id
          ? rodizioAtualizado
          : atual
      );
      await carregarMinhaRotacaoAtual({ silencioso: true });
      setRodizioParaRotacionar(null);
      adicionarToast("Rodízio rotacionado com sucesso.");
    } catch (error) {
      console.error(
        "Erro ao rotacionar rodízio:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorRotacionarRodizio(
        error.response?.data?.mensagem ||
          "Não foi possível rotacionar o rodízio."
      );
    } finally {
      setRotacionandoRodizioId(null);
    }
  };

  const confirmarExclusaoRodizio = async () => {
    if (!rodizioParaExcluir || excluindoRodizioId) {
      return;
    }

    const { _id: rodizioId } = rodizioParaExcluir;
    setExcluindoRodizioId(rodizioId);
    setErrorExcluirRodizio("");

    try {
      await axios.delete(
        `${API}/organizacoes/${id}/rodizios/${rodizioId}`,
        getConfig()
      );

      setRodizios((atuais) =>
        atuais.filter((rodizio) => rodizio._id !== rodizioId)
      );
      setRodizioSelecionado((atual) =>
        atual?._id === rodizioId ? null : atual
      );
      await carregarMinhaRotacaoAtual({ silencioso: true });
      setRodizioParaExcluir(null);
      adicionarToast("Rodízio excluído com sucesso.");
    } catch (error) {
      console.error("Erro ao excluir rodízio:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorExcluirRodizio(
        error.response?.data?.mensagem ||
          "Não foi possível excluir o rodízio."
      );
    } finally {
      setExcluindoRodizioId(null);
    }
  };

  const formatarData = (data) => {
    if (!data) {
      return "Data não informada";
    }

    const dataFormatada = new Date(data);

    if (Number.isNaN(dataFormatada.getTime())) {
      return "Data inválida";
    }

    return dataFormatada.toLocaleDateString(
      "pt-BR",
      {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }
    );
  };

  const converterParaDataHoraLocal = (data) => {
    if (!data) {
      return "";
    }

    const dataFormatada = new Date(data);

    if (Number.isNaN(dataFormatada.getTime())) {
      return "";
    }

    const dataLocal = new Date(
      dataFormatada.getTime() -
        dataFormatada.getTimezoneOffset() * 60000
    );

    return dataLocal.toISOString().slice(0, 16);
  };

  const obterMinhasFuncoes = () => {
    const obterId = (valor) =>
      String(valor?._id || valor?.id || valor || "");
    const usuarioId = obterId(usuario);
    const meusMembrosIds = new Set(
      membros
        .filter(
          (membro) => obterId(membro.usuario) === usuarioId
        )
        .map((membro) => obterId(membro))
    );
    const minhasFuncoesAtuais = minhaRotacaoAtual.flatMap((rodizio) =>
      (rodizio.atribuicoes || [])
        .filter(
          (atribuicao) => {
            const membroId = obterId(atribuicao.membro);
            const usuarioDoMembroId = obterId(
              atribuicao.membro?.usuario
            );

            return (
              meusMembrosIds.has(membroId) ||
              (usuarioId && usuarioDoMembroId === usuarioId)
            );
          }
        )
        .map((atribuicao) => {
          const funcaoId = obterId(atribuicao.funcao);
          return (
            atribuicao.funcao?.nome ||
            funcoes.find(
              (funcao) => obterId(funcao) === funcaoId
            )?.nome
          );
        })
        .filter(Boolean)
    );

    return [...new Set(minhasFuncoesAtuais)].join(", ") || "não definida";
  };

  const usuarioPodeGerenciarRodizios = membros.some((membro) => {
    const usuarioId = usuario?._id || usuario?.id;
    const usuarioDoMembroId =
      membro.usuario?._id || membro.usuario?.id || membro.usuario;

    return (
      String(usuarioDoMembroId || "") === String(usuarioId || "") &&
      ["Administrador", "Moderador"].includes(membro.perfil)
    );
  });
  const obterIdUsuario = (valor) =>
    String(valor?._id || valor?.id || valor || "");
  const membroEhUsuarioAtual = (membro) => {
    const idUsuarioAtual = obterIdUsuario(usuario);
    const idUsuarioMembro = obterIdUsuario(membro.usuario);
    if (
      idUsuarioAtual &&
      idUsuarioMembro &&
      idUsuarioAtual === idUsuarioMembro
    ) {
      return true;
    }

    const emailAtual = usuario?.email?.trim().toLowerCase();
    const emailMembro = (
      membro.usuario?.email ||
      membro.email ||
      ""
    )
      .trim()
      .toLowerCase();
    return Boolean(emailAtual && emailMembro && emailAtual === emailMembro);
  };
  const perfilUsuarioAtual = membros.find(membroEhUsuarioAtual)?.perfil;
  const usuarioPodeGerenciarMembros = [
    "Administrador",
    "Moderador",
  ].includes(perfilUsuarioAtual);
  const podeEditarMembro = (membro) => {
    if (!usuarioPodeGerenciarMembros) {
      return false;
    }

    if (
      membroEhUsuarioAtual(membro) ||
      (perfilUsuarioAtual === "Moderador" &&
        membro.perfil === "Administrador")
    ) {
      return false;
    }

    return true;
  };
  const podeExcluirMembro = (membro) =>
    usuarioPodeGerenciarMembros &&
    !membroEhUsuarioAtual(membro) &&
    !(
      perfilUsuarioAtual === "Moderador" &&
      membro.perfil === "Administrador"
    );

  const obterEstiloCiclo = (ciclo = "Mensal") => {
    const mapa = {
      Diário: "bg-[#ff6b5f]/20 text-[#b9362d]",
      Semanal: "bg-[#ffd84d]/40 text-[#111111]",
      Quinzenal: "bg-[#c7a4f5]/35 text-[#111111]",
      Mensal: "bg-[#8eb9ff]/35 text-[#111111]",
      Anual: "bg-[#b7dc58]/35 text-[#4d7c0f]",
    };

    return mapa[ciclo] || "bg-gray-100 text-[#111111]";
  };

  const abrirModalAgendarRodizio = () => {
    setCicloRodizio("Mensal");
    setDataInicioRodizio("");
    setDataFimRodizio("");
    setErrorRodizios("");
    setModalAgendarRodizioAberto(true);
  };

  const fecharModalAgendarRodizio = () => {
    if (agendandoRodizio) {
      return;
    }

    setModalAgendarRodizioAberto(false);
    setCicloRodizio("Mensal");
    setDataInicioRodizio("");
    setDataFimRodizio("");
  };

  const handleAgendarRodizio = async (e) => {
    e.preventDefault();

    if (!dataInicioRodizio) {
      setErrorRodizios(
        "Informe a data de início."
      );
      return;
    }

    if (!dataFimRodizio) {
      setErrorRodizios(
        "Informe a data de término."
      );
      return;
    }

    const inicio = new Date(dataInicioRodizio);
    const fim = new Date(dataFimRodizio);

    if (inicio >= fim) {
      setErrorRodizios(
        "A data de início deve ser anterior à data de término."
      );
      return;
    }

    setAgendandoRodizio(true);
    setErrorRodizios("");

    try {
      await axios.post(
        `${API}/organizacoes/${id}/rodizios`,
        {
          ciclo: cicloRodizio,
          dataInicio: inicio.toISOString(),
          dataFim: fim.toISOString(),
        },
        getConfig()
      );

      await carregarRodizios({ silencioso: true });
      await carregarMinhaRotacaoAtual({ silencioso: true });
      setModalAgendarRodizioAberto(false);
      setCicloRodizio("Mensal");
      setDataInicioRodizio("");
      setDataFimRodizio("");
      adicionarToast("Rodízio criado com sucesso.");
    } catch (error) {
      console.error(
        "Erro ao agendar rodízio:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorRodizios(
        error.response?.data?.mensagem ||
          "Não foi possível agendar o rodízio."
      );
    } finally {
      setAgendandoRodizio(false);
    }
  };

  const abrirModalAdicionarFuncao = () => {
    setNomeFuncao("");
    setDescricaoFuncao("");
    setErrorFuncoes("");
    setModalAdicionarFuncaoAberto(true);
  };

  const fecharModalAdicionarFuncao = () => {
    if (adicionandoFuncao) {
      return;
    }

    setModalAdicionarFuncaoAberto(false);
    setNomeFuncao("");
    setDescricaoFuncao("");
  };

  const handleAdicionarFuncao = async (e) => {
    e.preventDefault();

    if (!nomeFuncao.trim()) {
      setErrorFuncoes(
        "O nome da função é obrigatório."
      );
      return;
    }

    setAdicionandoFuncao(true);
    setErrorFuncoes("");

    try {
      await axios.post(
        `${API}/organizacoes/${id}/funcoes`,
        {
          nome: nomeFuncao.trim(),
          descricao:
            descricaoFuncao.trim() || undefined,
        },
        getConfig()
      );

      await carregarFuncoes({ silencioso: true });
      setModalAdicionarFuncaoAberto(false);
      setNomeFuncao("");
      setDescricaoFuncao("");
      adicionarToast("Função adicionada com sucesso.");
    } catch (error) {
      console.error(
        "Erro ao adicionar função:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorFuncoes(
        error.response?.data?.mensagem ||
          "Não foi possível cadastrar a função."
      );
      adicionarToast(
        error.response?.data?.mensagem || "Não foi possível cadastrar a função.",
        "erro"
      );
    } finally {
      setAdicionandoFuncao(false);
    }
  };

  const abrirModalEditarFuncao = (funcao) => {
    setFuncaoSelecionada(funcao);
    setNomeFuncao(funcao.nome || "");
    setDescricaoFuncao(funcao.descricao || "");
    setErrorFuncoes("");
    setModalEditarFuncaoAberto(true);
  };

  const fecharModalEditarFuncao = () => {
    if (editandoFuncao) {
      return;
    }

    setModalEditarFuncaoAberto(false);
    setFuncaoSelecionada(null);
    setNomeFuncao("");
    setDescricaoFuncao("");
  };

  const handleEditarFuncao = async (e) => {
    e.preventDefault();

    if (!nomeFuncao.trim()) {
      setErrorFuncoes("O nome da função é obrigatório.");
      return;
    }

    if (!funcaoSelecionada?._id) {
      setErrorFuncoes("Função não encontrada.");
      return;
    }

    setEditandoFuncao(true);
    setErrorFuncoes("");

    try {
      await axios.put(
        `${API}/organizacoes/${id}/funcoes/${funcaoSelecionada._id}`,
        {
          nome: nomeFuncao.trim(),
          descricao: descricaoFuncao.trim() || undefined,
        },
        getConfig()
      );

      await carregarFuncoes({ silencioso: true });
      setModalEditarFuncaoAberto(false);
      setFuncaoSelecionada(null);
      setNomeFuncao("");
      setDescricaoFuncao("");
      adicionarToast("Função atualizada com sucesso.");
    } catch (error) {
      console.error("Erro ao editar função:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorFuncoes(
        error.response?.data?.mensagem ||
          "Não foi possível editar a função."
      );
      adicionarToast(
        error.response?.data?.mensagem || "Não foi possível editar a função.",
        "erro"
      );
    } finally {
      setEditandoFuncao(false);
    }
  };

  const handleExcluirFuncao = (funcao) => {
    setFuncaoParaExcluir(funcao);
    setErrorFuncoes("");
  };

  const confirmarExclusaoFuncao = async () => {
    if (!funcaoParaExcluir?._id) {
      return;
    }

    setExcluindoFuncao(true);
    setErrorFuncoes("");

    try {
      await axios.delete(
        `${API}/organizacoes/${id}/funcoes/${funcaoParaExcluir._id}`,
        getConfig()
      );

      await carregarFuncoes({ silencioso: true });
      setFuncaoParaExcluir(null);
      adicionarToast("Função excluída com sucesso.");
    } catch (error) {
      console.error("Erro ao excluir função:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorFuncoes(
        error.response?.data?.mensagem ||
          "Não foi possível excluir a função."
      );
      adicionarToast(
        error.response?.data?.mensagem || "Não foi possível excluir a função.",
        "erro"
      );
    } finally {
      setExcluindoFuncao(false);
    }
  };

  const abrirModalAdicionar = () => {
    setEmailMembro("");
    setPerfilMembro("Membro");
    setErrorMembros("");
    setModalAdicionarAberto(true);
  };

  const fecharModalAdicionar = () => {
    if (adicionandoMembro) {
      return;
    }

    setModalAdicionarAberto(false);
    setEmailMembro("");
    setPerfilMembro("Membro");
  };

  const handleAdicionarMembro = async (e) => {
    e.preventDefault();

    if (!emailMembro.trim()) {
      setErrorMembros(
        "Digite o email do membro."
      );
      return;
    }

    setAdicionandoMembro(true);
    setErrorMembros("");

    try {
      await axios.post(
        `${API}/organizacoes/${id}/membros`,
        {
          email: emailMembro.trim(),
          perfil: perfilMembro,
        },
        getConfig()
      );

      await carregarMembros({ silencioso: true });
      setModalAdicionarAberto(false);
      setEmailMembro("");
      setPerfilMembro("Membro");
      adicionarToast("Membro adicionado com sucesso.");
    } catch (error) {
      console.error(
        "Erro ao adicionar membro:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorMembros(
        error.response?.data?.mensagem ||
          "Não foi possível adicionar o membro."
      );
      adicionarToast(
        error.response?.data?.mensagem || "Não foi possível adicionar o membro.",
        "erro"
      );
    } finally {
      setAdicionandoMembro(false);
    }
  };

  const abrirModalEditar = (membro) => {
    setMembroSelecionado(membro);

    setPerfilEditado(
      membro.perfil || "Membro"
    );

    setErrorMembros("");
    setModalEditarAberto(true);
  };

  const fecharModalEditar = () => {
    if (editandoMembro) {
      return;
    }

    setModalEditarAberto(false);
    setMembroSelecionado(null);
    setPerfilEditado("");
  };

  const handleEditarMembro = async (e) => {
    e.preventDefault();

    if (!perfilEditado) {
      setErrorMembros(
        "Selecione um perfil."
      );
      return;
    }

    if (!membroSelecionado?._id) {
      setErrorMembros(
        "Membro não encontrado."
      );
      return;
    }

    setEditandoMembro(true);
    setErrorMembros("");

    try {
      await axios.put(
        `${API}/organizacoes/${id}/membros/${membroSelecionado._id}`,
        {
          perfil: perfilEditado,
        },
        getConfig()
      );

      await carregarMembros({ silencioso: true });
      setModalEditarAberto(false);
      setMembroSelecionado(null);
      setPerfilEditado("");
      adicionarToast("Perfil do membro atualizado com sucesso.");
    } catch (error) {
      console.error(
        "Erro ao editar membro:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorMembros(
        error.response?.data?.mensagem ||
          "Não foi possível editar o membro."
      );
      adicionarToast(
        error.response?.data?.mensagem || "Não foi possível editar o membro.",
        "erro"
      );
    } finally {
      setEditandoMembro(false);
    }
  };

  const handleRemoverMembro = (membro) => {
    setMembroParaExcluir(membro);
    setErrorMembros("");
  };

  const confirmarRemocaoMembro = async () => {
    if (!membroParaExcluir?._id) {
      return;
    }

    setExcluindoMembro(true);
    setErrorMembros("");

    try {
      await axios.delete(
        `${API}/organizacoes/${id}/membros/${membroParaExcluir._id}`,
        getConfig()
      );

      await carregarMembros({ silencioso: true });
      setMembroParaExcluir(null);
      adicionarToast("Membro removido com sucesso.");
    } catch (error) {
      console.error(
        "Erro ao remover membro:",
        error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setErrorMembros(
        error.response?.data?.mensagem ||
          "Não foi possível remover o membro."
      );
      adicionarToast(
        error.response?.data?.mensagem || "Não foi possível remover o membro.",
        "erro"
      );
    } finally {
      setExcluindoMembro(false);
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-white font-['DM_Sans',Arial,sans-serif] text-[#111111] text-base leading-[1.5]">
        <AppHeader
          usuario={usuario}
          saindo={saindo}
          onLogout={handleLogout}
        />

        <main className="mx-auto flex min-h-[calc(100vh-74px)] w-[min(1160px,calc(100%-40px))] items-center justify-center max-[620px]:w-[min(calc(100%-28px),1160px)]">
          <div
            className="w-full space-y-6"
            role="status"
            aria-label="Carregando organização"
          >
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-14 w-2/3" />
            <Skeleton className="h-5 w-1/2" />
            <div className="mt-10 space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-20 w-full rounded-[14px]" />
              <Skeleton className="h-20 w-full rounded-[14px]" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-['DM_Sans',Arial,sans-serif] text-[#111111] text-base leading-[1.5]">
      <AppHeader
        usuario={usuario}
        saindo={saindo}
        onLogout={handleLogout}
      />

      <main className="mx-auto w-[min(1160px,calc(100%-40px))] py-10 sm:py-14 max-[620px]:w-[min(calc(100%-28px),1160px)]">
        <button
          type="button"
          onClick={() => navigate("/main")}
          className="mb-8 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[9px] bg-white text-[#111111] transition-colors hover:bg-gray-100"
          aria-label="Voltar para minhas organizações"
          title="Voltar"
        >
          <ArrowLeft size={20} strokeWidth={2.2} aria-hidden="true" />
        </button>

        {errorMsg ? (
          <div className="rounded-[18px] border-[1.5px] border-[#ff6b5f]/60 bg-[#fff1ef] p-6">
            <p className="font-semibold text-[#b9362d]">
              {errorMsg}
            </p>
          </div>
        ) : (
          <>
            <section className="mb-10">
              <div className="mb-4 text-xs font-extrabold uppercase tracking-[0.12em]">
                Organização
              </div>

              <h1 className="text-[clamp(38px,6vw,64px)] font-bold leading-[0.98] tracking-[-0.055em]">
                {organizacao?.nome}
              </h1>

              <p className="mt-4 max-w-[600px] text-[17px] font-medium leading-relaxed text-[#3f3f3c]">
                Gerencie as pessoas, funções e rodízios da sua organização.
              </p>
            </section>

            <section>
              <div className="border-b border-[#deded9]">
                <div className="flex gap-2 overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => setAbaAtiva("membros")}
                    className={`inline-flex min-w-[110px] cursor-pointer items-center justify-center px-5 py-3.5 text-sm font-bold transition-colors ${
                      abaAtiva === "membros"
                        ? "border-b-2 border-[#ff6b5f] text-[#111111]"
                        : "text-[#555555] hover:bg-gray-50 hover:text-[#111111]"
                    }`}
                  >
                    Membros
                  </button>

                  <button
                    type="button"
                    onClick={() => setAbaAtiva("funcoes")}
                    className={`inline-flex min-w-[110px] cursor-pointer items-center justify-center px-5 py-3.5 text-sm font-bold transition-colors ${
                      abaAtiva === "funcoes"
                        ? "border-b-2 border-[#b7dc58] text-[#111111]"
                        : "text-[#555555] hover:bg-gray-50 hover:text-[#111111]"
                    }`}
                  >
                    Funções
                  </button>

                  <button
                    type="button"
                    onClick={() => setAbaAtiva("rodizios")}
                    className={`inline-flex min-w-[110px] cursor-pointer items-center justify-center px-5 py-3.5 text-sm font-bold transition-colors ${
                      abaAtiva === "rodizios"
                        ? "border-b-2 border-[#8eb9ff] text-[#111111]"
                        : "text-[#555555] hover:bg-gray-50 hover:text-[#111111]"
                    }`}
                  >
                    Rodízios
                  </button>
                </div>
              </div>

              <div className="pt-8">
                {abaAtiva === "membros" && (
                  <section>
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="text-3xl font-bold tracking-[-0.04em]">
                          Membros
                        </h2>

                        <p className="mt-1.5 text-sm font-medium text-[#555555]">
                          Pessoas que fazem parte desta organização.
                        </p>
                      </div>

                      {usuarioPodeGerenciarMembros && (
                        <button
                          type="button"
                          onClick={abrirModalAdicionar}
                          className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[9px] bg-sky-600 px-4 text-sm font-bold text-white transition-colors hover:bg-sky-700"
                        >
                          + Adicionar membro
                        </button>
                      )}
                    </div>

                    {errorMembros && (
                      <p role="alert" className="mb-4 text-sm font-medium text-[#b9362d]">
                        {errorMembros}
                      </p>
                    )}

                    {loadingMembros ? (
                      <div className="space-y-3" role="status" aria-label="Carregando membros">
                        {[0, 1, 2].map((item) => (
                          <div key={item} className="flex items-center gap-4 rounded-[14px] border border-gray-200 p-4">
                            <Skeleton className="h-11 w-11 rounded-full" />
                            <div className="flex-1">
                              <Skeleton className="h-4 w-1/3" />
                              <Skeleton className="mt-2 h-3 w-1/2" />
                            </div>
                            <Skeleton className="h-8 w-20" />
                          </div>
                        ))}
                      </div>
                    ) : membros.length === 0 ? (
                      <div className="rounded-[18px] border-[1.5px] border-gray-300 bg-gray-50/70 p-8 sm:p-10">
                        <div className="grid h-12 w-12 place-items-center rounded-full bg-[#b7dc58] text-xl font-bold text-[#111111]">
                          +
                        </div>

                        <h3 className="mt-5 text-2xl font-bold tracking-[-0.04em]">
                          Nenhum membro
                        </h3>

                        <p className="mt-2 max-w-[500px] text-sm font-medium leading-relaxed text-[#555555]">
                          Ainda não há membros cadastrados nesta organização.
                        </p>

                        {usuarioPodeGerenciarMembros && (
                          <button
                            type="button"
                            onClick={abrirModalAdicionar}
                            className="mt-6 min-h-10 cursor-pointer rounded-[9px] bg-sky-600 px-4 text-sm font-bold text-white transition-colors hover:bg-sky-700"
                          >
                            + Adicionar membro
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="overflow-hidden rounded-[18px] border-[1.5px] border-gray-300 bg-white">
                        <div
                          className={`hidden border-b border-[#deded9] bg-gray-50 px-5 py-3.5 text-xs font-bold uppercase tracking-[0.08em] text-[#555555] sm:grid ${
                            usuarioPodeGerenciarMembros
                              ? "grid-cols-[minmax(0,1fr)_160px_120px]"
                              : "grid-cols-[minmax(0,1fr)_160px]"
                          }`}
                        >
                          <span>Membro</span>
                          <span>Perfil</span>
                          {usuarioPodeGerenciarMembros && <span>Ações</span>}
                        </div>

                        {membros.map((membro) => (
                          <div
                            key={membro._id}
                            className={`grid gap-4 border-b border-[#deded9] px-5 py-4 transition-colors last:border-b-0 hover:bg-gray-50/50 sm:items-center ${
                              usuarioPodeGerenciarMembros
                                ? "sm:grid-cols-[minmax(0,1fr)_160px_120px]"
                                : "sm:grid-cols-[minmax(0,1fr)_160px]"
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <AvatarMembro membro={membro} />
                              <div className="min-w-0">
                                <p className="truncate font-bold text-[#111111]">
                                  {membro.usuario?.nome ||
                                    membro.nome ||
                                    "Usuário"}
                                </p>

                                <p className="mt-0.5 truncate text-sm font-medium text-[#555555]">
                                  {membro.usuario?.email ||
                                    membro.email ||
                                    "Email não informado"}
                                </p>
                              </div>
                            </div>

                            <div>
                              <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-[#111111]">
                                {membro.perfil || "Membro"}
                              </span>
                            </div>

                            {usuarioPodeGerenciarMembros && (
                              <div className="flex gap-2">
                                {podeEditarMembro(membro) && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      abrirModalEditar(membro)
                                    }
                                    aria-label="Editar membro"
                                    title="Editar"
                                    className="grid h-9 w-9 cursor-pointer place-items-center rounded-[9px] bg-sky-50 text-sky-600 transition-colors hover:bg-sky-100"
                                  >
                                    <Pencil size={16} strokeWidth={2.2} aria-hidden="true" />
                                  </button>
                                )}

                                {podeExcluirMembro(membro) && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoverMembro(membro)
                                    }
                                    aria-label="Remover membro"
                                    title="Remover"
                                    className="grid h-9 w-9 cursor-pointer place-items-center rounded-[9px] bg-[#fff1ef] text-[#b9362d] transition-colors hover:bg-[#ffe4e1]"
                                  >
                                    <Trash2 size={16} strokeWidth={2.2} aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                )}

                {abaAtiva === "funcoes" && (
                  <section>
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="text-3xl font-bold tracking-[-0.04em]">
                          Funções
                        </h2>

                        <p className="mt-1.5 text-sm font-medium text-[#555555]">
                          Funções disponíveis dentro da organização.
                        </p>
                      </div>

                      {usuarioPodeGerenciarMembros && (
                        <button
                          type="button"
                          onClick={abrirModalAdicionarFuncao}
                          className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[9px] bg-sky-600 px-4 text-sm font-bold text-white transition-colors hover:bg-sky-700"
                        >
                          + Adicionar função
                        </button>
                      )}
                    </div>

                    {errorFuncoes && (
                      <p role="alert" className="mb-4 text-sm font-medium text-[#b9362d]">
                        {errorFuncoes}
                      </p>
                    )}

                    {loadingFuncoes ? (
                      <div className="grid gap-3 sm:grid-cols-2" role="status" aria-label="Carregando funções">
                        {[0, 1, 2, 3].map((item) => (
                          <div key={item} className="rounded-[14px] border border-gray-200 p-5">
                            <Skeleton className="h-5 w-1/2" />
                            <Skeleton className="mt-3 h-3 w-full" />
                            <Skeleton className="mt-2 h-3 w-2/3" />
                          </div>
                        ))}
                      </div>
                    ) : funcoes.length === 0 ? (
                      <div className="rounded-[18px] border-[1.5px] border-gray-300 bg-gray-50/70 p-8 sm:p-10">
                        <div className="grid h-12 w-12 place-items-center rounded-full bg-[#b7dc58] text-xl font-bold text-[#111111]">
                          +
                        </div>

                        <h3 className="mt-5 text-2xl font-bold tracking-[-0.04em]">
                          Nenhuma função
                        </h3>

                        <p className="mt-2 max-w-[500px] text-sm font-medium leading-relaxed text-[#555555]">
                          Ainda não há funções cadastradas nesta organização.
                        </p>

                        {usuarioPodeGerenciarMembros && (
                          <button
                            type="button"
                            onClick={abrirModalAdicionarFuncao}
                            className="mt-6 min-h-10 cursor-pointer rounded-[9px] bg-sky-600 px-4 text-sm font-bold text-white transition-colors hover:bg-sky-700"
                          >
                            + Adicionar função
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {funcoes.map((funcao) => (
                          <article
                            key={funcao._id}
                            className="flex min-w-0 items-start justify-between gap-4 rounded-[14px] border border-gray-200 bg-white p-5 transition-shadow hover:shadow-sm"
                          >
                            <div className="min-w-0">
                              <p className="font-bold text-[#111111]">
                                {funcao.nome}
                              </p>
                              <p className="mt-2 text-sm font-medium leading-relaxed text-[#555555]">
                                {funcao.descricao ||
                                  "Nenhuma descrição informada."}
                              </p>
                            </div>
                            {usuarioPodeGerenciarMembros && (
                              <div className="flex shrink-0 gap-2">
                                <button
                                  type="button"
                                  onClick={() => abrirModalEditarFuncao(funcao)}
                                  aria-label="Editar função"
                                  title="Editar"
                                  className="grid h-9 w-9 cursor-pointer place-items-center rounded-[9px] bg-sky-50 text-sky-600 transition-colors hover:bg-sky-100"
                                >
                                  <Pencil size={16} strokeWidth={2.2} aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleExcluirFuncao(funcao)}
                                  aria-label="Excluir função"
                                  title="Excluir"
                                  className="grid h-9 w-9 cursor-pointer place-items-center rounded-[9px] bg-[#fff1ef] text-[#b9362d] transition-colors hover:bg-[#ffe4e1]"
                                >
                                  <Trash2 size={16} strokeWidth={2.2} aria-hidden="true" />
                                </button>
                              </div>
                            )}
                          </article>
                        ))}
                      </div>

                    )}
                  </section>
                )}

                {abaAtiva === "rodizios" && (
                  <section>
                    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="text-3xl font-bold tracking-[-0.04em]">
                          Olá, {usuario?.nome || "você"}!
                        </h2>

                        <p className="mt-1.5 text-sm font-medium text-[#555555]">
                          Sua função atual é{" "}
                          {loadingMinhaRotacao ? (
                            <Skeleton className="inline-block h-4 w-24 align-middle" />
                          ) : errorMinhaRotacao ? (
                            <span className="font-semibold text-[#b9362d]">
                              indisponível
                            </span>
                          ) : (
                            <strong className="font-bold text-[#111111]">
                              {obterMinhasFuncoes()}
                            </strong>
                          )}
                          .
                        </p>

                        {errorMinhaRotacao && (
                          <p className="mt-1 text-sm text-[#b9362d]">
                            {errorMinhaRotacao}
                          </p>
                        )}
                      </div>

                      {usuarioPodeGerenciarRodizios && (
                        <button
                          type="button"
                          onClick={abrirModalAgendarRodizio}
                          className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[9px] bg-sky-600 px-4 text-sm font-bold text-white transition-colors hover:bg-sky-700"
                        >
                          + Criar rodízio
                        </button>
                      )}
                    </div>

                    {errorRodizios && (
                      <p role="alert" className="mb-4 text-sm font-medium text-[#b9362d]">
                        {errorRodizios}
                      </p>
                    )}

                    {errorAtribuicoes && !rodizioSelecionado && (
                      <p role="alert" className="mb-4 text-sm font-medium text-[#b9362d]">
                        {errorAtribuicoes}
                      </p>
                    )}

                    {loadingRodizios ? (
                      <div className="grid gap-5" role="status" aria-label="Carregando rodízios">
                        {[0, 1].map((item) => (
                          <article key={item} className="overflow-hidden rounded-[18px] border border-gray-200 p-5">
                            <Skeleton className="h-5 w-1/3" />
                            <Skeleton className="mt-5 h-10 w-full" />
                            <Skeleton className="mt-3 h-10 w-full" />
                          </article>
                        ))}
                      </div>
                    ) : rodizios.length === 0 ? (
                      <div className="rounded-[18px] border-[1.5px] border-gray-300 bg-gray-50/70 p-8 sm:p-10">
                        <div className="grid h-12 w-12 place-items-center rounded-full bg-[#8eb9ff] text-xl font-bold text-[#111111]">
                          ↻
                        </div>

                        <h3 className="mt-5 text-2xl font-bold tracking-[-0.04em]">
                          Nenhum rodízio
                        </h3>

                        <p className="mt-2 max-w-[550px] text-sm font-medium leading-relaxed text-[#555555]">
                          Ainda não há rotações cadastradas nesta organização.
                        </p>

                        {usuarioPodeGerenciarRodizios && (
                          <button
                            type="button"
                            onClick={abrirModalAgendarRodizio}
                            className="mt-6 min-h-10 cursor-pointer rounded-[9px] bg-sky-600 px-4 text-sm font-bold text-white transition-colors hover:bg-sky-700"
                          >
                            + Criar rodízio
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="grid gap-5">
                        {rodizios.map((rodizio) => (
                          <article
                            key={rodizio._id}
                            className="overflow-hidden rounded-[18px] border-[1.5px] border-gray-300 bg-white"
                          >
                            <div className="flex flex-col gap-4 border-b border-[#deded9] bg-gray-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                              <div className="flex flex-wrap items-center gap-3">
                                <span
                                  className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-[0.08em] ${obterEstiloCiclo(
                                    rodizio.ciclo || "Mensal"
                                  )}`}
                                >
                                  {rodizio.ciclo || "Mensal"}
                                </span>

                                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#555555]">
                                  <span className="inline-flex items-center gap-1.5">
                                    <Calendar
                                      size={14}
                                      strokeWidth={2.2}
                                      className="text-sky-600"
                                      aria-hidden="true"
                                    />
                                    <span>{formatarData(rodizio.dataInicio)}</span>
                                  </span>

                                  <span className="inline-flex items-center gap-1.5">
                                    <CalendarCheck
                                      size={14}
                                      strokeWidth={2.2}
                                      className="text-[#4d7c0f]"
                                      aria-hidden="true"
                                    />
                                    <span>{formatarData(rodizio.dataFim)}</span>
                                  </span>
                                </div>
                              </div>

                              {usuarioPodeGerenciarRodizios && (
                                <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setErrorRotacionarRodizio("");
                                    setRodizioParaRotacionar(rodizio);
                                  }}
                                  disabled={
                                    rotacionandoRodizioId ===
                                    rodizio._id
                                  }
                                  aria-label="Rotacionar rodízio"
                                  title="Rotacionar"
                                  className="grid h-9 w-9 cursor-pointer place-items-center rounded-[9px] bg-[#b7dc58]/30 text-[#4d7c0f] transition-colors hover:bg-[#b7dc58]/50 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  <RefreshCw
                                    size={16}
                                    strokeWidth={2.2}
                                    className={
                                      rotacionandoRodizioId === rodizio._id
                                        ? "animate-spin"
                                        : ""
                                    }
                                    aria-hidden="true"
                                  />
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    abrirDetalhesRodizio(
                                      rodizio._id
                                    )
                                  }
                                  disabled={loadingRodizioDetalhe}
                                  aria-label="Ver detalhes do rodízio"
                                  title="Ver detalhes"
                                  className="grid h-9 w-9 cursor-pointer place-items-center rounded-[9px] bg-sky-50 text-sky-600 transition-colors hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  <MoreHorizontal size={18} strokeWidth={2.2} aria-hidden="true" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setErrorExcluirRodizio("");
                                    setRodizioParaExcluir(rodizio);
                                  }}
                                  disabled={
                                    excluindoRodizioId === rodizio._id
                                  }
                                  aria-label="Excluir rodízio"
                                  title="Excluir"
                                  className="grid h-9 w-9 cursor-pointer place-items-center rounded-[9px] bg-[#fff1ef] text-[#b9362d] transition-colors hover:bg-[#ffe4e1] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  <Trash2 size={16} strokeWidth={2.2} aria-hidden="true" />
                                </button>
                                </div>
                              )}
                            </div>

                            <div className="hidden overflow-x-auto sm:block">
                              <table className="w-full min-w-[460px] border-collapse">
                                <thead>
                                  <tr className="border-b border-[#deded9] bg-white text-left text-xs font-bold uppercase tracking-[0.08em] text-[#555555]">
                                    <th className="px-5 py-3">
                                      Função
                                    </th>
                                    <th className="px-5 py-3">
                                      Membro
                                    </th>
                                    {usuarioPodeGerenciarRodizios && (
                                      <th className="w-[80px] px-5 py-3 text-right">
                                        Ação
                                      </th>
                                    )}
                                  </tr>
                                </thead>

                                <tbody>
                                  {rodizio.atribuicoes?.length ? (
                                    rodizio.atribuicoes.map(
                                      (atribuicao) => (
                                        <tr
                                          key={atribuicao._id}
                                          className="border-b border-[#deded9] last:border-b-0"
                                        >
                                          <td className="px-5 py-3 text-sm font-semibold text-[#111111]">
                                            {usuarioPodeGerenciarRodizios ? (
                                              <SeletorEditavel
                                                id={`funcao-${rodizio._id}-${atribuicao._id}`}
                                                valor={atribuicao.funcao?._id || atribuicao.funcao || ""}
                                                opcoes={funcoes}
                                                obterTexto={(funcao) => funcao.nome}
                                                placeholder="Selecione uma função"
                                                ariaLabel="Função da linha"
                                                desabilitado={alterandoAtribuicoes}
                                                aoAdicionar={abrirModalAdicionarFuncao}
                                                aoSelecionar={(valor) =>
                                                  atualizarCelulaAtribuicao(
                                                    atribuicao._id,
                                                    "funcaoId",
                                                    valor,
                                                    rodizio._id
                                                  )
                                                }
                                              />
                                            ) : (
                                              atribuicao.funcao?.nome || "—"
                                            )}
                                          </td>
                                          <td className="px-5 py-3 text-sm font-semibold text-[#111111]">
                                            {usuarioPodeGerenciarRodizios ? (
                                              <SeletorEditavel
                                                id={`membro-${rodizio._id}-${atribuicao._id}`}
                                                valor={atribuicao.membro?._id || atribuicao.membro || ""}
                                                opcoes={membros}
                                                obterTexto={(membro) =>
                                                  membro.usuario?.nome ||
                                                  membro.nome ||
                                                  membro.usuario?.email ||
                                                  membro.email ||
                                                  "Usuário"
                                                }
                                                placeholder="Selecione um membro"
                                                ariaLabel="Membro da linha"
                                                desabilitado={alterandoAtribuicoes}
                                                aoAdicionar={abrirModalAdicionar}
                                                aoSelecionar={(valor) =>
                                                  atualizarCelulaAtribuicao(
                                                    atribuicao._id,
                                                    "membroId",
                                                    valor,
                                                    rodizio._id
                                                  )
                                                }
                                              />
                                            ) : (
                                              <span className="inline-flex items-center gap-2">
                                                {atribuicao.membro && (
                                                  <AvatarMembro
                                                    membro={atribuicao.membro}
                                                    tamanho="h-8 w-8"
                                                  />
                                                )}
                                                <span>
                                                  {atribuicao.membro
                                                    ?.usuario?.nome ||
                                                    atribuicao.membro
                                                      ?.nome ||
                                                    atribuicao.membro
                                                      ?.usuario?.email ||
                                                    "—"}
                                                </span>
                                              </span>
                                            )}
                                          </td>
                                          {usuarioPodeGerenciarRodizios && (
                                            <td className="px-5 py-3 text-right">
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  removerLinhaAtribuicao(
                                                    atribuicao._id,
                                                    rodizio._id
                                                  )
                                                }
                                                disabled={alterandoAtribuicoes}
                                                aria-label="Remover linha"
                                                title="Remover linha"
                                                className="inline-grid h-8 w-8 cursor-pointer place-items-center rounded-[8px] bg-[#fff1ef] text-[#b9362d] transition-colors hover:bg-[#ffe4e1] disabled:cursor-not-allowed disabled:opacity-60"
                                              >
                                                <Trash2
                                                  size={15}
                                                  strokeWidth={2.2}
                                                  aria-hidden="true"
                                                />
                                              </button>
                                            </td>
                                          )}
                                        </tr>
                                      )
                                    )
                                  ) : (
                                    <tr>
                                      <td
                                        colSpan={usuarioPodeGerenciarRodizios ? 3 : 2}
                                        className="px-5 py-4 text-sm font-medium text-[#555555]"
                                      >
                                        Nenhum membro ou função associado.
                                      </td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </div>

                            <div className="space-y-3 p-3 sm:hidden">
                              {rodizio.atribuicoes?.length ? (
                                rodizio.atribuicoes.map((atribuicao) => (
                                  <article
                                    key={`mobile-${atribuicao._id}`}
                                    className="flex items-center gap-1 rounded-[12px] border border-gray-200 bg-white p-2"
                                  >
                                    <div className="min-w-0 flex-1">
                                      {usuarioPodeGerenciarRodizios ? (
                                        <SeletorEditavel
                                          id={`funcao-mobile-${rodizio._id}-${atribuicao._id}`}
                                          className="relative min-w-0"
                                          compacto
                                          valor={atribuicao.funcao?._id || atribuicao.funcao || ""}
                                          opcoes={funcoes}
                                          obterTexto={(funcao) => funcao.nome}
                                          placeholder="Selecione uma função"
                                          ariaLabel="Função da linha"
                                          desabilitado={alterandoAtribuicoes}
                                          aoAdicionar={abrirModalAdicionarFuncao}
                                          aoSelecionar={(valor) =>
                                            atualizarCelulaAtribuicao(
                                              atribuicao._id,
                                              "funcaoId",
                                              valor,
                                              rodizio._id
                                            )
                                          }
                                        />
                                      ) : (
                                        <p className="truncate px-2 text-xs font-semibold text-[#111111]">
                                          {atribuicao.funcao?.nome || "—"}
                                        </p>
                                      )}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                      {usuarioPodeGerenciarRodizios ? (
                                        <SeletorEditavel
                                          id={`membro-mobile-${rodizio._id}-${atribuicao._id}`}
                                          className="relative min-w-0"
                                          compacto
                                          valor={atribuicao.membro?._id || atribuicao.membro || ""}
                                          opcoes={membros}
                                          obterTexto={(membro) =>
                                            membro.usuario?.nome ||
                                            membro.nome ||
                                            membro.usuario?.email ||
                                            membro.email ||
                                            "Usuário"
                                          }
                                          placeholder="Selecione um membro"
                                          ariaLabel="Membro da linha"
                                          desabilitado={alterandoAtribuicoes}
                                          aoAdicionar={abrirModalAdicionar}
                                          aoSelecionar={(valor) =>
                                            atualizarCelulaAtribuicao(
                                              atribuicao._id,
                                              "membroId",
                                              valor,
                                              rodizio._id
                                            )
                                          }
                                        />
                                      ) : (
                                        <span className="block truncate px-2 text-xs font-semibold text-[#111111]">
                                          {atribuicao.membro?.usuario?.nome ||
                                            atribuicao.membro?.nome ||
                                            atribuicao.membro?.usuario?.email ||
                                            "—"}
                                        </span>
                                      )}
                                    </div>
                                  </article>
                                ))
                              ) : (
                                <p className="px-2 py-3 text-sm font-medium text-[#555555]">
                                  Nenhum membro ou função associado.
                                </p>
                              )}
                            </div>

                            {usuarioPodeGerenciarRodizios && (
                              <div className="border-t border-[#deded9] bg-gray-50/60 px-5 py-3">
                                <button
                                  type="button"
                                  onClick={() =>
                                    adicionarLinhaAtribuicao(rodizio._id)
                                  }
                                  disabled={alterandoAtribuicoes}
                                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[8px] bg-sky-100 px-3 py-1.5 text-xs font-bold text-sky-600 transition-colors hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-0"
                                >
                                  <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
                                  <span className="sr-only sm:not-sr-only">
                                    Adicionar linha
                                  </span>
                                </button>
                              </div>
                            )}
                          </article>
                        ))}
                      </div>
                    )}
                  </section>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      {modalAdicionarAberto && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#111111]/40 px-5 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              fecharModalAdicionar();
            }
          }}
        >
          <div className="w-full max-w-[500px] rounded-[24px] border-[1.5px] border-gray-300 bg-white p-7 shadow-xl sm:p-8">
            <div className="mb-7">
              <div className="mb-4 inline-flex items-center rounded-full bg-[#b7dc58] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-[#111111]">
                Novo membro
              </div>

              <h2 className="text-3xl font-bold leading-[1.02] tracking-[-0.045em] sm:text-4xl">
                Adicione um
                <br />
                membro.
              </h2>

              <p className="mt-3 text-sm font-medium leading-relaxed text-[#555555]">
                Informe o email do usuário que deseja adicionar à organização.
              </p>
            </div>

            <form onSubmit={handleAdicionarMembro}>
              <label
                htmlFor="email-membro"
                className="mb-2 block text-xs font-bold uppercase tracking-[0.08em]"
              >
                Email
              </label>

              <input
                id="email-membro"
                type="email"
                value={emailMembro}
                onChange={(e) => {
                  setEmailMembro(e.target.value);
                  setErrorMembros("");
                }}
                placeholder="Ex.: usuario@email.com"
                autoFocus
                className="w-full rounded-[9px] border-[1.5px] border-gray-300 bg-white px-3.5 py-3 text-[15px] text-[#111111] outline-none transition-colors placeholder:text-[#9ca3af] focus:border-sky-600"
              />

              <label
                htmlFor="perfil-membro"
                className="mb-2 mt-5 block text-xs font-bold uppercase tracking-[0.08em]"
              >
                Perfil
              </label>

              <select
                id="perfil-membro"
                value={perfilMembro}
                onChange={(e) =>
                  setPerfilMembro(e.target.value)
                }
                className="w-full cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-3.5 py-3 text-sm font-medium outline-none transition-colors focus:border-sky-600"
              >
                <option value="Membro">
                  Membro
                </option>

                <option value="Moderador">
                  Moderador
                </option>

                <option value="Administrador">
                  Administrador
                </option>
              </select>

              {errorMembros && (
                <div className="mt-4 rounded-[10px] border border-[#ff6b5f]/60 bg-[#fff1ef] px-3.5 py-2.5 text-sm font-medium text-[#b9362d]">
                  {errorMembros}
                </div>
              )}

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={fecharModalAdicionar}
                  disabled={adicionandoMembro}
                  className="min-h-11 cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={adicionandoMembro}
                  className="min-h-11 cursor-pointer rounded-[9px] bg-sky-600 px-5 text-sm font-bold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    {adicionandoMembro && <LoadingSpinner />}
                    Adicionar membro
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalEditarAberto && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#111111]/40 px-5 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              fecharModalEditar();
            }
          }}
        >
          <div className="w-full max-w-[500px] rounded-[24px] border-[1.5px] border-gray-300 bg-white p-7 shadow-xl sm:p-8">
            <div className="mb-7">
              <div className="mb-4 inline-flex items-center rounded-full bg-[#ffd84d] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-[#111111]">
                Editar membro
              </div>

              <h2 className="text-3xl font-bold leading-[1.02] tracking-[-0.045em] sm:text-4xl">
                Edite o
                <br />
                perfil.
              </h2>

              <p className="mt-3 text-sm font-medium leading-relaxed text-[#555555]">
                Escolha o novo perfil para este membro.
              </p>
            </div>

            <form onSubmit={handleEditarMembro}>
              <label
                htmlFor="perfil-editado"
                className="mb-2 block text-xs font-bold uppercase tracking-[0.08em]"
              >
                Perfil
              </label>

              <select
                id="perfil-editado"
                value={perfilEditado}
                onChange={(e) => {
                  setPerfilEditado(e.target.value);
                  setErrorMembros("");
                }}
                className="w-full cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-3.5 py-3 text-sm font-medium outline-none transition-colors focus:border-sky-600"
              >
                <option value="Membro">
                  Membro
                </option>

                <option value="Moderador">
                  Moderador
                </option>

                <option value="Administrador">
                  Administrador
                </option>
              </select>

              {errorMembros && (
                <div className="mt-4 rounded-[10px] border border-[#ff6b5f]/60 bg-[#fff1ef] px-3.5 py-2.5 text-sm font-medium text-[#b9362d]">
                  {errorMembros}
                </div>
              )}

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={fecharModalEditar}
                  disabled={editandoMembro}
                  className="min-h-11 cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={editandoMembro}
                  className="min-h-11 cursor-pointer rounded-[9px] bg-sky-600 px-5 text-sm font-bold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    {editandoMembro && <LoadingSpinner />}
                    Salvar alterações
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {membroParaExcluir && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/40 px-5 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !excluindoMembro
            ) {
              setMembroParaExcluir(null);
              setErrorMembros("");
            }
          }}
        >
          <div className="w-full max-w-[500px] rounded-[24px] border-[1.5px] border-gray-300 bg-white p-7 shadow-xl sm:p-8">
            <div className="mb-7">
              <div className="mb-4 inline-flex items-center rounded-full bg-[#ff6b5f] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-white">
                Remover membro
              </div>

              <h2 className="text-3xl font-bold leading-[1.02] tracking-[-0.045em] sm:text-4xl">
                Remover este
                <br />
                membro?
              </h2>

              <p className="mt-4 text-sm font-medium leading-relaxed text-[#555555]">
                Deseja realmente remover{" "}
                <strong className="font-bold text-[#111111]">
                  {membroParaExcluir.usuario?.nome ||
                    membroParaExcluir.nome ||
                    membroParaExcluir.usuario?.email ||
                    membroParaExcluir.email ||
                    "este membro"}
                </strong>{" "}
                da organização?
              </p>

              <p className="mt-3 text-sm font-medium leading-relaxed text-[#b9362d]">
                Essa ação removerá o membro desta organização.
              </p>
            </div>

            {errorMembros && (
              <div className="mb-5 rounded-[10px] border border-[#ff6b5f]/60 bg-[#fff1ef] px-3.5 py-2.5 text-sm font-medium text-[#b9362d]">
                {errorMembros}
              </div>
            )}

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={excluindoMembro}
                onClick={() => {
                  setMembroParaExcluir(null);
                  setErrorMembros("");
                }}
                className="min-h-11 cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarRemocaoMembro}
                disabled={excluindoMembro}
                className="min-h-11 cursor-pointer rounded-[9px] bg-[#ff6b5f] px-5 text-sm font-bold text-white transition-colors hover:bg-[#e85a4f] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="inline-flex items-center gap-2">
                  {excluindoMembro && <LoadingSpinner />}
                  Remover membro
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {modalAdicionarFuncaoAberto && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#111111]/40 px-5 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              fecharModalAdicionarFuncao();
            }
          }}
        >
          <div className="w-full max-w-[500px] rounded-[24px] border-[1.5px] border-gray-300 bg-white p-7 shadow-xl sm:p-8">
            <div className="mb-7">
              <div className="mb-4 inline-flex items-center rounded-full bg-[#b7dc58] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-[#111111]">
                Nova função
              </div>

              <h2 className="text-3xl font-bold leading-[1.02] tracking-[-0.045em] sm:text-4xl">
                Adicione uma
                <br />
                função.
              </h2>

              <p className="mt-3 text-sm font-medium leading-relaxed text-[#555555]">
                Cadastre uma nova função para esta organização.
              </p>
            </div>

            <form onSubmit={handleAdicionarFuncao}>
              <label
                htmlFor="nome-funcao"
                className="mb-2 block text-xs font-bold uppercase tracking-[0.08em]"
              >
                Nome
              </label>

              <input
                id="nome-funcao"
                type="text"
                value={nomeFuncao}
                onChange={(e) => {
                  setNomeFuncao(e.target.value);
                  setErrorFuncoes("");
                }}
                placeholder="Ex.: Desenvolvedor Backend"
                autoFocus
                className="w-full rounded-[9px] border-[1.5px] border-gray-300 bg-white px-3.5 py-3 text-[15px] text-[#111111] outline-none transition-colors placeholder:text-[#9ca3af] focus:border-sky-600"
              />

              <label
                htmlFor="descricao-funcao"
                className="mb-2 mt-5 block text-xs font-bold uppercase tracking-[0.08em]"
              >
                Descrição
              </label>

              <textarea
                id="descricao-funcao"
                value={descricaoFuncao}
                onChange={(e) => {
                  setDescricaoFuncao(e.target.value);
                  setErrorFuncoes("");
                }}
                placeholder="Ex.: Responsável pelo desenvolvimento das APIs."
                rows={4}
                className="w-full resize-none rounded-[9px] border-[1.5px] border-gray-300 bg-white px-3.5 py-3 text-sm font-medium outline-none transition-colors placeholder:text-[#9ca3af] focus:border-sky-600"
              />

              {errorFuncoes && (
                <div className="mt-4 rounded-[10px] border border-[#ff6b5f]/60 bg-[#fff1ef] px-3.5 py-2.5 text-sm font-medium text-[#b9362d]">
                  {errorFuncoes}
                </div>
              )}

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={fecharModalAdicionarFuncao}
                  disabled={adicionandoFuncao}
                  className="min-h-11 cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={adicionandoFuncao}
                  className="min-h-11 cursor-pointer rounded-[9px] bg-sky-600 px-5 text-sm font-bold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    {adicionandoFuncao && <LoadingSpinner />}
                    Adicionar função
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalEditarFuncaoAberto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/40 px-5 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              fecharModalEditarFuncao();
            }
          }}
        >
          <div className="w-full max-w-[500px] rounded-[24px] border-[1.5px] border-gray-300 bg-white p-7 shadow-xl sm:p-8">
            <div className="mb-7">
              <div className="mb-4 inline-flex items-center rounded-full bg-[#ffd84d] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-[#111111]">
                Editar função
              </div>

              <h2 className="text-3xl font-bold leading-[1.02] tracking-[-0.045em] sm:text-4xl">
                Edite a
                <br />
                função.
              </h2>

              <p className="mt-3 text-sm font-medium leading-relaxed text-[#555555]">
                Atualize o nome e a descrição desta função.
              </p>
            </div>

            <form onSubmit={handleEditarFuncao}>
              <label
                htmlFor="nome-funcao-editada"
                className="mb-2 block text-xs font-bold uppercase tracking-[0.08em]"
              >
                Nome
              </label>

              <input
                id="nome-funcao-editada"
                type="text"
                value={nomeFuncao}
                onChange={(e) => {
                  setNomeFuncao(e.target.value);
                  setErrorFuncoes("");
                }}
                autoFocus
                className="w-full rounded-[9px] border-[1.5px] border-gray-300 bg-white px-3.5 py-3 text-[15px] text-[#111111] outline-none transition-colors placeholder:text-[#9ca3af] focus:border-sky-600"
              />

              <label
                htmlFor="descricao-funcao-editada"
                className="mb-2 mt-5 block text-xs font-bold uppercase tracking-[0.08em]"
              >
                Descrição
              </label>

              <textarea
                id="descricao-funcao-editada"
                value={descricaoFuncao}
                onChange={(e) => {
                  setDescricaoFuncao(e.target.value);
                  setErrorFuncoes("");
                }}
                rows={4}
                className="w-full resize-none rounded-[9px] border-[1.5px] border-gray-300 bg-white px-3.5 py-3 text-sm font-medium outline-none transition-colors focus:border-sky-600"
              />

              {errorFuncoes && (
                <div className="mt-4 rounded-[10px] border border-[#ff6b5f]/60 bg-[#fff1ef] px-3.5 py-2.5 text-sm font-medium text-[#b9362d]">
                  {errorFuncoes}
                </div>
              )}

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={fecharModalEditarFuncao}
                  disabled={editandoFuncao}
                  className="min-h-11 cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={editandoFuncao}
                  className="min-h-11 cursor-pointer rounded-[9px] bg-sky-600 px-5 text-sm font-bold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    {editandoFuncao && <LoadingSpinner />}
                    Salvar alterações
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {funcaoParaExcluir && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/40 px-5 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !excluindoFuncao
            ) {
              setFuncaoParaExcluir(null);
              setErrorFuncoes("");
            }
          }}
        >
          <div className="w-full max-w-[500px] rounded-[24px] border-[1.5px] border-gray-300 bg-white p-7 shadow-xl sm:p-8">
            <div className="mb-7">
              <div className="mb-4 inline-flex items-center rounded-full bg-[#ff6b5f] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-white">
                Excluir função
              </div>

              <h2 className="text-3xl font-bold leading-[1.02] tracking-[-0.045em] sm:text-4xl">
                Excluir esta
                <br />
                função?
              </h2>

              <p className="mt-4 text-sm font-medium leading-relaxed text-[#555555]">
                Deseja realmente excluir {" "}
                <strong className="font-bold text-[#111111]">
                  {funcaoParaExcluir.nome || "esta função"}
                </strong>
                ?
              </p>

              <p className="mt-3 text-sm font-medium leading-relaxed text-[#b9362d]">
                Essa ação removerá a função da organização.
              </p>
            </div>

            {errorFuncoes && (
              <div className="mb-5 rounded-[10px] border border-[#ff6b5f]/60 bg-[#fff1ef] px-3.5 py-2.5 text-sm font-medium text-[#b9362d]">
                {errorFuncoes}
              </div>
            )}

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={excluindoFuncao}
                onClick={() => {
                  setFuncaoParaExcluir(null);
                  setErrorFuncoes("");
                }}
                className="min-h-11 cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarExclusaoFuncao}
                disabled={excluindoFuncao}
                className="min-h-11 cursor-pointer rounded-[9px] bg-[#ff6b5f] px-5 text-sm font-bold text-white transition-colors hover:bg-[#e85a4f] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="inline-flex items-center gap-2">
                  {excluindoFuncao && <LoadingSpinner />}
                  Excluir função
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {modalAgendarRodizioAberto &&
        usuarioPodeGerenciarRodizios && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#111111]/40 px-5 py-8 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              fecharModalAgendarRodizio();
            }
          }}
        >
          <div className="w-full max-w-[560px] rounded-[24px] border-[1.5px] border-gray-300 bg-white p-7 shadow-xl sm:p-8">
            <div className="mb-7">
              <div className="mb-4 inline-flex items-center rounded-full bg-[#8eb9ff] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-[#111111]">
                Novo rodízio
              </div>

              <h2 className="text-3xl font-bold leading-[1.02] tracking-[-0.045em] sm:text-4xl">
                Crie uma
                <br />
                rotação.
              </h2>

              <p className="mt-3 text-sm font-medium leading-relaxed text-[#555555]">
                Defina o ciclo e o período. Membros e funções não são selecionados nesta etapa.
              </p>
            </div>

            <form onSubmit={handleAgendarRodizio}>
              <label
                htmlFor="ciclo-rodizio"
                className="mb-2 block text-xs font-bold uppercase tracking-[0.08em]"
              >
                Ciclo
              </label>

              <SeletorCicloRodizio
                valor={cicloRodizio}
                aoAlterar={(ciclo) => {
                  setCicloRodizio(ciclo);
                  setErrorRodizios("");
                }}
              />

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="data-inicio-rodizio"
                    className="mb-2 block text-xs font-bold uppercase tracking-[0.08em]"
                  >
                    Data de início
                  </label>

                  <SeletorDataHora
                    id="data-inicio-rodizio"
                    valor={dataInicioRodizio}
                    placeholder="Selecionar data e hora"
                    aoAlterar={(valor) => {
                      setDataInicioRodizio(valor);
                      setErrorRodizios("");
                    }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="data-fim-rodizio"
                    className="mb-2 block text-xs font-bold uppercase tracking-[0.08em]"
                  >
                    Data de término
                  </label>

                  <SeletorDataHora
                    id="data-fim-rodizio"
                    valor={dataFimRodizio}
                    placeholder="Selecionar data e hora"
                    aoAlterar={(valor) => {
                      setDataFimRodizio(valor);
                      setErrorRodizios("");
                    }}
                  />
                </div>
              </div>

              {errorRodizios && (
                <div className="mt-5 rounded-[10px] border border-[#ff6b5f]/60 bg-[#fff1ef] px-3.5 py-2.5 text-sm font-medium text-[#b9362d]">
                  {errorRodizios}
                </div>
              )}

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={fecharModalAgendarRodizio}
                  disabled={agendandoRodizio}
                  className="min-h-11 cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={agendandoRodizio}
                  className="min-h-11 cursor-pointer rounded-[9px] bg-sky-600 px-5 text-sm font-bold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    {agendandoRodizio && <LoadingSpinner />}
                    Criar rodízio
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {rodizioParaRotacionar && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#111111]/40 px-5 py-8 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !rotacionandoRodizioId
            ) {
              setRodizioParaRotacionar(null);
              setErrorRotacionarRodizio("");
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmar-rotacao-titulo"
            className="w-full max-w-[480px] rounded-[24px] border-[1.5px] border-gray-300 bg-white p-7 shadow-xl sm:p-8"
          >
            <div className="mb-4 inline-flex items-center rounded-full bg-[#b7dc58] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-[#111111]">
              Rotação manual
            </div>

            <h2
              id="confirmar-rotacao-titulo"
              className="text-3xl font-bold tracking-[-0.04em]"
            >
              Rotacionar este rodízio?
            </h2>

            <p className="mt-4 text-sm font-medium leading-relaxed text-[#555555]">
              Tem certeza que deseja rotacionar? Cada pessoa avançará para a próxima função na ordem da tabela. Lembre-se que o rodízio atualiza automáticamente de acordo como ciclo definido.
            </p>

            {errorRotacionarRodizio && (
              <div className="mt-5 rounded-[10px] border border-[#ff6b5f]/60 bg-[#fff1ef] px-3.5 py-2.5 text-sm font-medium text-[#b9362d]">
                {errorRotacionarRodizio}
              </div>
            )}

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setRodizioParaRotacionar(null);
                  setErrorRotacionarRodizio("");
                }}
                disabled={Boolean(rotacionandoRodizioId)}
                className="min-h-11 cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarRotacaoManual}
                disabled={Boolean(rotacionandoRodizioId)}
                className="min-h-11 cursor-pointer rounded-[9px] bg-[#b7dc58] px-5 text-sm font-bold text-[#111111] transition-all hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="inline-flex items-center gap-2">
                  {rotacionandoRodizioId && <LoadingSpinner />}
                  Sim, rotacionar
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {rodizioParaExcluir && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[#111111]/40 px-5 py-8 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !excluindoRodizioId
            ) {
              setRodizioParaExcluir(null);
              setErrorExcluirRodizio("");
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmar-exclusao-rodizio-titulo"
            className="w-full max-w-[480px] rounded-[24px] border-[1.5px] border-gray-300 bg-white p-7 shadow-xl sm:p-8"
          >
            <div className="mb-4 inline-flex items-center rounded-full bg-[#ff6b5f] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-white">
              Excluir rodízio
            </div>

            <h2
              id="confirmar-exclusao-rodizio-titulo"
              className="text-3xl font-bold tracking-[-0.04em]"
            >
              Excluir este rodízio?
            </h2>

            <p className="mt-4 text-sm font-medium leading-relaxed text-[#555555]">
              Esta ação excluirá permanentemente o rodízio, incluindo suas
              linhas, membros e funções associadas. Deseja continuar?
            </p>

            {errorExcluirRodizio && (
              <div className="mt-5 rounded-[10px] border border-[#ff6b5f]/60 bg-[#fff1ef] px-3.5 py-2.5 text-sm font-medium text-[#b9362d]">
                {errorExcluirRodizio}
              </div>
            )}

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setRodizioParaExcluir(null);
                  setErrorExcluirRodizio("");
                }}
                disabled={Boolean(excluindoRodizioId)}
                className="min-h-11 cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarExclusaoRodizio}
                disabled={Boolean(excluindoRodizioId)}
                className="min-h-11 cursor-pointer rounded-[9px] bg-[#ff6b5f] px-5 text-sm font-bold text-white transition-colors hover:bg-[#e85a4f] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="inline-flex items-center gap-2">
                  {excluindoRodizioId && <LoadingSpinner />}
                  Sim, excluir rodízio
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {rodizioSelecionado && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#111111]/40 px-5 py-8 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !alterandoAtribuicoes &&
              !salvandoDetalhesRodizio
            ) {
              setRodizioSelecionado(null);
              setErrorAtribuicoes("");
              setErrorDetalhesRodizio("");
            }
          }}
        >
          <div className="w-full max-w-[760px] rounded-[24px] border-[1.5px] border-gray-300 bg-white p-7 shadow-xl sm:p-8">
            <div className="mb-7">
              <div className="mb-4 inline-flex items-center rounded-full bg-[#8eb9ff] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-[#111111]">
                Detalhes do rodízio
              </div>

              <h2 className="text-3xl font-bold leading-[1.02] tracking-[-0.045em] sm:text-4xl">
                Rotação
                <br />
                agendada.
              </h2>
            </div>

            <div className="grid gap-5">
              <section className="overflow-hidden rounded-[16px] border-[1.5px] border-gray-300">
                <div className="flex flex-col gap-3 border-b border-[#deded9] bg-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-xl font-bold tracking-[-0.03em]">
                      Pessoas e funções
                    </h3>

                    <p className="mt-1 text-sm font-medium text-[#555555]">
                      Edite os valores da rotação. Membros e funções podem se repetir.
                    </p>
                  </div>
                </div>

                {errorAtribuicoes && (
                  <div className="m-4 rounded-[10px] border border-[#ff6b5f]/60 bg-[#fff1ef] px-3.5 py-2.5 text-sm font-medium text-[#b9362d]">
                    {errorAtribuicoes}
                  </div>
                )}

                {rodizioSelecionado.atribuicoes?.length ? (
                  <>
                    <div className="hidden overflow-x-auto sm:block">
                    <table className="w-full min-w-[600px] border-collapse">
                      <thead>
                        <tr className="border-b border-[#deded9] text-left text-xs font-bold uppercase tracking-[0.08em] text-[#555555]">
                          <th className="px-4 py-3">Função</th>
                          <th className="px-4 py-3">Membro</th>
                          <th className="w-[130px] px-4 py-3">Ação</th>
                        </tr>
                      </thead>

                      <tbody>
                        {rodizioSelecionado.atribuicoes.map(
                          (atribuicao) => (
                            <tr
                              key={atribuicao._id}
                              className="border-b border-[#deded9] last:border-b-0"
                            >
                              <td className="px-4 py-3">
                                <SeletorEditavel
                                  id={`detalhe-funcao-${atribuicao._id}`}
                                  valor={atribuicao.funcao?._id || atribuicao.funcao || ""}
                                  opcoes={funcoes}
                                  obterTexto={(funcao) => funcao.nome}
                                  placeholder="Selecione uma função"
                                  ariaLabel="Função da linha"
                                  desabilitado={alterandoAtribuicoes}
                                  aoAdicionar={abrirModalAdicionarFuncao}
                                  aoSelecionar={(valor) =>
                                    atualizarCelulaAtribuicao(
                                      atribuicao._id,
                                      "funcaoId",
                                      valor
                                    )
                                  }
                                />
                                {atribuicao.funcao && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      atualizarCelulaAtribuicao(
                                        atribuicao._id,
                                        "funcaoId",
                                        ""
                                      )
                                    }
                                    disabled={alterandoAtribuicoes}
                                    className="mt-2 cursor-pointer text-xs font-semibold text-[#b9362d] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                                  >
                                    Remover função
                                  </button>
                                )}
                              </td>

                              <td className="px-4 py-3">
                                <SeletorEditavel
                                  id={`detalhe-membro-${atribuicao._id}`}
                                  valor={atribuicao.membro?._id || atribuicao.membro || ""}
                                  opcoes={membros}
                                  obterTexto={(membro) =>
                                    membro.usuario?.nome ||
                                    membro.nome ||
                                    membro.usuario?.email ||
                                    membro.email ||
                                    "Usuário"
                                  }
                                  placeholder="Selecione um membro"
                                  ariaLabel="Membro da linha"
                                  desabilitado={alterandoAtribuicoes}
                                  aoAdicionar={abrirModalAdicionar}
                                  aoSelecionar={(valor) =>
                                    atualizarCelulaAtribuicao(
                                      atribuicao._id,
                                      "membroId",
                                      valor
                                    )
                                  }
                                />
                                {atribuicao.membro && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      atualizarCelulaAtribuicao(
                                        atribuicao._id,
                                        "membroId",
                                        ""
                                      )
                                    }
                                    disabled={alterandoAtribuicoes}
                                    className="mt-2 cursor-pointer text-xs font-semibold text-[#b9362d] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                                  >
                                    Remover membro
                                  </button>
                                )}
                              </td>

                              <td className="px-4 py-3">
                                <button
                                  type="button"
                                  onClick={() =>
                                    removerLinhaAtribuicao(
                                      atribuicao._id
                                    )
                                  }
                                  disabled={alterandoAtribuicoes}
                                  className="cursor-pointer text-sm font-semibold text-[#b9362d] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  Remover linha
                                </button>
                              </td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                    <div className="space-y-3 p-3 sm:hidden">
                      {rodizioSelecionado.atribuicoes.map((atribuicao) => (
                        <article
                          key={`mobile-${atribuicao._id}`}
                          className="flex items-center gap-1 rounded-[12px] border border-gray-200 bg-white p-2"
                        >
                          <div className="min-w-0 flex-1">
                            <SeletorEditavel
                              id={`detalhe-mobile-funcao-${atribuicao._id}`}
                              className="relative min-w-0"
                              compacto
                              valor={atribuicao.funcao?._id || atribuicao.funcao || ""}
                              opcoes={funcoes}
                              obterTexto={(funcao) => funcao.nome}
                              placeholder="Selecione uma função"
                              ariaLabel="Função da linha"
                              desabilitado={alterandoAtribuicoes}
                              aoAdicionar={abrirModalAdicionarFuncao}
                              aoSelecionar={(valor) =>
                                atualizarCelulaAtribuicao(
                                  atribuicao._id,
                                  "funcaoId",
                                  valor
                                )
                              }
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <SeletorEditavel
                              id={`detalhe-mobile-membro-${atribuicao._id}`}
                              className="relative min-w-0"
                              compacto
                              valor={atribuicao.membro?._id || atribuicao.membro || ""}
                              opcoes={membros}
                              obterTexto={(membro) =>
                                membro.usuario?.nome ||
                                membro.nome ||
                                membro.usuario?.email ||
                                membro.email ||
                                "Usuário"
                              }
                              placeholder="Selecione um membro"
                              ariaLabel="Membro da linha"
                              desabilitado={alterandoAtribuicoes}
                              aoAdicionar={abrirModalAdicionar}
                              aoSelecionar={(valor) =>
                                atualizarCelulaAtribuicao(
                                  atribuicao._id,
                                  "membroId",
                                  valor
                                )
                              }
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              removerLinhaAtribuicao(atribuicao._id)
                            }
                            disabled={alterandoAtribuicoes}
                            aria-label="Remover linha de rodízio"
                            title="Remover linha"
                            className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-[9px] text-[#b9362d] transition-colors hover:bg-[#fff1ef] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <Trash2 size={16} aria-hidden="true" />
                          </button>
                        </article>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="px-4 py-5 text-sm font-medium text-[#555555]">
                    Ainda não há linhas. Adicione uma para começar a montar o rodízio.
                  </p>
                )}
              </section>

              <form
                id="editar-detalhes-rodizio"
                onSubmit={salvarDetalhesRodizio}
                className="grid gap-4 sm:grid-cols-3"
              >
                <div>
                  <label
                    htmlFor="ciclo-rodizio-editado"
                    className="mb-2 block text-xs font-bold uppercase tracking-[0.08em]"
                  >
                    Tipo do ciclo
                  </label>

                  <select
                    id="ciclo-rodizio-editado"
                    value={cicloEditado}
                    onChange={(e) =>
                      setCicloEditado(e.target.value)
                    }
                    disabled={salvandoDetalhesRodizio}
                    className="w-full cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-3.5 py-3 text-sm font-medium outline-none transition-colors focus:border-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="Diário">Diário</option>
                    <option value="Semanal">Semanal</option>
                    <option value="Quinzenal">Quinzenal</option>
                    <option value="Mensal">Mensal</option>
                    <option value="Anual">Anual</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="data-inicio-rodizio-editada"
                    className="mb-2 block text-xs font-bold uppercase tracking-[0.08em]"
                  >
                    Data de início
                  </label>

                  <input
                    id="data-inicio-rodizio-editada"
                    type="datetime-local"
                    value={dataInicioEditada}
                    onChange={(e) =>
                      setDataInicioEditada(e.target.value)
                    }
                    disabled={salvandoDetalhesRodizio}
                    className="w-full cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-3.5 py-2.5 text-sm font-medium text-[#111111] outline-none transition-all [color-scheme:light] focus:border-sky-600 focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:opacity-60 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:rounded-md [&::-webkit-calendar-picker-indicator]:p-1 [&::-webkit-calendar-picker-indicator]:opacity-75 hover:[&::-webkit-calendar-picker-indicator]:bg-sky-100 hover:[&::-webkit-calendar-picker-indicator]:opacity-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="data-fim-rodizio-editada"
                    className="mb-2 block text-xs font-bold uppercase tracking-[0.08em]"
                  >
                    Data de término
                  </label>

                  <input
                    id="data-fim-rodizio-editada"
                    type="datetime-local"
                    value={dataFimEditada}
                    onChange={(e) =>
                      setDataFimEditada(e.target.value)
                    }
                    disabled={salvandoDetalhesRodizio}
                    className="w-full cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-3.5 py-2.5 text-sm font-medium text-[#111111] outline-none transition-all [color-scheme:light] focus:border-sky-600 focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:opacity-60 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:rounded-md [&::-webkit-calendar-picker-indicator]:p-1 [&::-webkit-calendar-picker-indicator]:opacity-75 hover:[&::-webkit-calendar-picker-indicator]:bg-sky-100 hover:[&::-webkit-calendar-picker-indicator]:opacity-100"
                  />
                </div>

                {errorDetalhesRodizio && (
                  <div className="rounded-[10px] border border-[#ff6b5f]/60 bg-[#fff1ef] px-3.5 py-2.5 text-sm font-medium text-[#b9362d] sm:col-span-3">
                    {errorDetalhesRodizio}
                  </div>
                )}
              </form>
            </div>

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setRodizioSelecionado(null);
                  setErrorAtribuicoes("");
                  setErrorDetalhesRodizio("");
                }}
                disabled={
                  alterandoAtribuicoes ||
                  salvandoDetalhesRodizio
                }
                className="min-h-11 cursor-pointer rounded-[9px] border-[1.5px] border-gray-300 bg-white px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Fechar
              </button>
              <button
                type="submit"
                form="editar-detalhes-rodizio"
                disabled={
                  salvandoDetalhesRodizio ||
                  alterandoAtribuicoes
                }
                className="min-h-11 cursor-pointer rounded-[9px] bg-sky-600 px-5 text-sm font-bold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="inline-flex items-center gap-2">
                  {salvandoDetalhesRodizio && <LoadingSpinner />}
                  Salvar alterações
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}