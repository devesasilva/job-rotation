import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { LoadingSpinner } from "../Skeleton";

const API = import.meta.env.VITE_BACKEND_API;

function UnderlineInput({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
}) {
  return (
    <div className="mb-5">
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-bold uppercase tracking-[0.08em] text-[#111111]"
      >
        {label}
      </label>

      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-[9px] border-[1.5px] border-gray-300 bg-white px-3.5 py-3 text-[15px] text-[#111111] outline-none transition-colors placeholder:text-[#9ca3af] focus:border-sky-600"
      />
    </div>
  );
}

export default function LoginForm() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email || !senha) {
      setErrorMsg("Preencha email e senha.");
      return;
    }

    setLoading(true);

    try {
      const url = `${API}/auth/login`;

      console.log("POST ->", url);

      const res = await axios.post(
        url,
        { email, senha },
        { withCredentials: true }
      );

      console.log("Resposta do servidor:", res.status, res.data);

      if (res?.data?.token) {
        localStorage.setItem("token", res.data.token);
      }

      navigate("/main");
    } catch (err) {
      console.error("Erro no login (axios):", err);

      if (err.response) {
        setErrorMsg(
          err.response?.data?.mensagem ||
            err.response?.data?.message ||
            "Erro no servidor."
        );
      } else if (err.request) {
        setErrorMsg(
          "Sem resposta do servidor. Verifique a URL e se o servidor está no ar."
        );
      } else {
        setErrorMsg("Erro ao tentar conectar: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="pt-1">
      <UnderlineInput
        id="email"
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="meuemail@example.com"
      />

      <UnderlineInput
        id="senha"
        label="Senha"
        type="password"
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
        placeholder="********"
      />

      {errorMsg && (
        <div className="mb-4 rounded-[10px] border border-[#ff6b5f]/60 bg-[#fff1ef] px-3.5 py-2.5 text-center text-sm font-medium text-[#b9362d]">
          {errorMsg}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-2 flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-[9px] bg-sky-600 px-5 font-bold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="inline-flex items-center gap-2">
          {loading && <LoadingSpinner />}
          Entrar
        </span>
      </button>

      <p className="mt-5 text-center text-sm font-medium text-[#555555]">
        Não tem uma conta?{" "}
        <Link
          to="/register"
          className="font-bold text-sky-600 transition-colors hover:text-sky-700"
        >
          Cadastre-se
        </Link>
      </p>
    </form>
  );
}