import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  Church,
  Factory,
  GraduationCap,
  HeartHandshake,
  Users,
  UsersRound,
  UserRound,
} from "lucide-react";

function Home() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);
    };

    window.addEventListener("scroll", handleScroll);

    const revealElements = document.querySelectorAll(".reveal");

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("opacity-0", "translate-y-6");
            entry.target.classList.add("opacity-100", "translate-y-0");

            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      revealObserver.disconnect();
    };
  }, []);

  const handleRegister = () => {
    navigate("/register");
  };
 
  return (
    <div className="min-h-screen bg-white text-[#111111] font-['DM_Sans',Arial,sans-serif] text-base leading-[1.5]">
      <header
        className={`sticky top-0 z-20 bg-white/[0.94] backdrop-blur-[10px] border-b transition-all duration-300 ${scrolled ? "border-[#deded9]" : "border-transparent"
          }`}
      >
        <div className="w-[min(1160px,calc(100%-40px))] mx-auto h-[74px] flex items-center justify-between gap-[30px] max-[620px]:h-16">
          <button
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              })
            }
            aria-label="Job Rotation"
            className="flex items-center gap-[10px] font-bold tracking-[-0.04em] text-[18px] bg-transparent border-0 p-0 text-[#111111] cursor-pointer"
          >
            <img src="/logo.png" alt="" className="h-[24px] w-[24px] object-contain" />
            <span>Job Rotation</span>
          </button>

          <nav
            aria-label="Navegação principal"
            className="flex items-center gap-7 text-[#3f3f3c] text-sm font-medium max-[900px]:hidden"
          >
            <a
              href="#para-quem"
              className="text-black hover:bg-gray-50 w-10px h-10px gap-2 px-3 py-[9px] rounded-lg transition-colors hover:text-[#111111] font-semibold"
            >
              Para quem
            </a>

            <a
              href="#como-funciona"
              className="text-black hover:bg-gray-50 w-10px h-10px gap-2 px-3 py-[9px] rounded-lg transition-colors hover:text-[#111111] font-semibold"
            >
              Como funciona
            </a>

            <a
              href="#por-que-usar"
              className="text-black hover:bg-gray-50 w-10px h-10px gap-2 px-3 py-[9px] rounded-lg transition-colors hover:text-[#111111] font-semibold"
            >
              Por que usar
            </a>
          </nav>

          <button
            onClick={handleRegister}
            className="px-[17px] py-[8px] bg-sky-600 text-white rounded-lg font-semibold cursor-pointer transition-transform duration-200 hover:bg-sky-700 transition-colors max-[620px]:h-[45px] max-[620px]:text-[15px] max-[620px]:px-[13px] max-[620px]:py-[9px] max-[620px]:text-[10px]"
          >
            Começar agora
          </button>
        </div>
      </header>

      <main>
        <section className="w-[min(1160px,calc(100%-40px))] mx-auto min-h-[650px] grid grid-cols-[1.05fr_0.95fr] items-center gap-[70px] py-[70px] pb-20 max-[900px]:grid-cols-1 max-[900px]:gap-[45px] max-[900px]:pt-[55px] max-[620px]:py-12 max-[620px]:pb-[60px] max-[620px]:min-h-0">
          <div className="reveal opacity-0 translate-y-6 transition-[opacity,transform] duration-700 ease-in-out">
            <h1 className="font-bold tracking-[-0.055em] leading-[0.98] m-0 text-[clamp(52px,7vw,86px)] max-w-[700px] max-[620px]:text-[51px]">
              Faça o trabalho{" "}
              <span className="relative inline z-[1] after:content-[''] after:absolute after:z-[-1] after:left-[-5px] after:right-[-5px] after:bottom-[2px] after:h-4 after:bg-[#ffd84d] after:rotate-[-1.5deg]">
                circular.
              </span>
            </h1>

            <p className="font-medium max-w-[590px] mt-[27px] text-[18px] text-black max-[620px]:text-[17px]">
              O Job Rotation ajuda sua organização a criar rodízios de funções,
              distribuir responsabilidades e avisar quando um novo rodízio é criado.
            </p>

            <div className="flex items-center gap-3 mt-8 flex-wrap">
              <button
                onClick={handleRegister}
                className="inline-flex items-center justify-center gap-[9px] min-h-10 px-[21px] rounded-[9px] font-bold cursor-pointer transition-all duration-200 bg-sky-600 text-white hover:bg-sky-700 transition-colors max-[620px]:h-[45px] max-[620px]:text-[15px]"
              >
                Criar minha organização
              </button>

              <a
                href="#como-funciona"
                className="inline-flex items-center justify-center gap-[9px] min-h-10 px-[21px] rounded-[9px] font-bold cursor-pointer transition-all duration-200 bg-sky-100 text-sky-600 hover:bg-sky-50"
              >
                Ver como funciona
              </a>
            </div>
          </div>

          <div className="reveal opacity-0 translate-y-6 transition-[opacity,transform] duration-700 ease-in-out relative min-h-[440px] grid place-items-center max-[900px]:max-w-[590px] max-[900px]:w-full max-[900px]:mx-auto">
            <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
              <div className="home-character absolute left-[-10px] top-[52px] grid h-[72px] w-[72px] place-items-center rounded-full border-[3px] border-white bg-[#ffb4a9] text-[#54251f] shadow-lg max-[620px]:left-0 max-[620px]:top-8">
                <UserRound size={38} strokeWidth={1.8} />
              </div>
              <div className="home-character absolute right-[-8px] top-[115px] grid h-[66px] w-[66px] place-items-center rounded-full border-[3px] border-white bg-[#b7dc58] text-[#28330d] shadow-lg max-[620px]:right-0 max-[620px]:top-[100px]">
                <UserRound size={34} strokeWidth={1.8} />
              </div>
              <div className="home-character absolute bottom-[28px] left-[12px] grid h-[62px] w-[62px] place-items-center rounded-full border-[3px] border-white bg-[#8eb9ff] text-[#172a45] shadow-lg max-[620px]:bottom-6 max-[620px]:left-2">
                <UserRound size={32} strokeWidth={1.8} />
              </div>
            </div>
            <div className="w-full max-w-[490px] aspect-[1/0.92] border-2 border-[#111111] rounded-[24px] relative p-[26px] shadow-[12px_14px_0_#111111] rotate-[1.3deg] max-[620px]:p-[18px] max-[620px]:shadow-[8px_9px_0_#111111]">
              <div className="flex items-center justify-between pb-[18px] border-b-2 border-[#111111]">
                <div className="font-bold text-xl font-bold">
                  Rodízio Semanal                                                              
                </div>
              </div>

              <div className="mt-[18px] p-[14px] bg-white rounded-[13px]">
                <strong className="font-extrabold text-[13px]">
                  Estagiários Tecnologia
                </strong>

                <div className="grid grid-cols-[42px_1fr_auto] items-center gap-[10px] py-3 border-b border-[#deded9] last:border-b-0">
                  <div className="w-[38px] h-[38px] grid place-items-center rounded-full text-xs font-bold bg-[#ff6b5f]">
                    AM
                  </div>

                  <div>
                    <div className="font-bold text-[13px]">
                      Ana Martins
                    </div>
                  </div>
                  <div className="text-[12px] px-[7px] py-[5px] rounded-full font-semibold">
                    Front-end
                  </div>
                </div>

                <div className="grid grid-cols-[42px_1fr_auto] items-center gap-[10px] py-3 border-b border-[#deded9]">
                  <div className="w-[38px] h-[38px] grid place-items-center rounded-full text-xs font-bold bg-[#8eb9ff]">
                    JP
                  </div>

                  <div>
                    <div className="font-bold text-[13px]">
                      João Pedro
                    </div>
                  </div>

                  <div className="text-[12px] px-[7px] py-[5px] rounded-full font-semibold">
                    Back-end
                  </div>
                </div>

                <div className="grid grid-cols-[42px_1fr_auto] items-center gap-[10px] py-3">
                  <div className="w-[38px] h-[38px] grid place-items-center rounded-full text-xs font-bold bg-[#b7dc58]">
                    LS
                  </div>

                  <div>
                    <div className="font-bold text-[13px]">
                      Luiza Silva
                    </div>
                  </div>

                  <div className="text-[12px] px-[7px] py-[5px] rounded-full font-semibold">
                    DevOps
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="para-quem"
          className="py-[100px] max-[620px]:py-[75px]"
        >
          <div className="w-[min(1160px,calc(100%-40px))] mx-auto max-[620px]:w-[min(calc(100%-28px),1160px)]">
            <div className="reveal opacity-0 translate-y-6 transition-[opacity,transform] duration-700 ease-in-out max-w-[720px] mb-[52px]">
              <div className="font-extrabold text-xs uppercase tracking-[0.12em] font-bold mb-[15px]">
                Para quem é
              </div>

              <h2 className="font-bold tracking-[-0.055em] leading-[0.98] m-0 text-[clamp(39px,5vw,64px)]">
                Se existe uma equipe, existe um jeito de revezar.
              </h2>

              <p className="font-medium mt-[19px] text-[17px] text-black max-w-[630px]">
                O Job Rotation não foi feito para um único tipo de empresa.
                Ele funciona onde pessoas precisam compartilhar funções e
                responsabilidades.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 max-[900px]:grid-cols-2 max-[620px]:grid-cols-1">
              {[
                {
                  icon: Factory,
                  title: "Pequenas empresas",
                  text: "Evite que uma única pessoa concentre uma função e ajude o time a conhecer outras atividades.",
                  color: "#ff6b5f",
                },
                {
                  icon: UsersRound,
                  title: "Times e departamentos",
                  text: "Crie uma rotina clara para alternar responsabilidades dentro de uma equipe.",
                  color: "#b7dc58",
                },
                {
                  icon: HeartHandshake,
                  title: "ONGs e projetos sociais",
                  text: "Organize voluntários e distribua tarefas sem depender de mensagens espalhadas.",
                  color: "#8eb9ff",
                },
                {
                  icon: Church,
                  title: "Organizações religiosas",
                  text: "Planeje escalas e rodízios de funções de forma simples e transparente.",
                  color: "#ffd84d",
                },
                {
                  icon: GraduationCap,
                  title: "Projetos acadêmicos",
                  text: "Distribua papéis entre integrantes e facilite a participação ao longo do projeto.",
                  color: "#c7a4f5",
                },
                {
                  icon: Users,
                  title: "Qualquer grupo",
                  text: "Se vocês dividem responsabilidades, o Job Rotation pode ajudar a organizar o revezamento.",
                  color: "#ff6b5f",
                },
              ].map((card, index) => {
                const Icon = card.icon;

                return (
                  <article
                    key={index}
                    className="reveal opacity-0 translate-y-6 transition-[opacity,transform,translate] duration-700 ease-in-out min-h-[220px] p-[26px] bg-white border-[1.5px] border-gray-300 rounded-[18px] transition-transform hover:-translate-y-1.5 hover:rotate-[-0.5deg]"
                  >
                    <div
                      className="w-[46px] h-[46px] grid place-items-center rounded-full mb-[30px]"
                      style={{ backgroundColor: card.color }}
                    >
                      <Icon size={22} strokeWidth={2} aria-hidden="true" />
                    </div>

                    <h3 className="font-semibold text-[23px] tracking-[-0.055em] leading-[0.98] mb-[9px]">
                      {card.title}
                    </h3>

                    <p className="font-medium text-sm text-black m-0">
                      {card.text}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="como-funciona"
          className="py-[100px] max-[620px]:py-[75px]"
        >
          <div className="w-[min(1160px,calc(100%-40px))] mx-auto max-[620px]:w-[min(calc(100%-28px),1160px)]">
            <div className="reveal opacity-0 translate-y-6 transition-[opacity,transform] duration-700 ease-in-out max-w-[720px] mb-[52px]">
              <div className="font-bold text-xs uppercase tracking-[0.12em] font-bold mb-[15px]">
                Como funciona
              </div>

              <h2 className="font-bold tracking-[-0.055em] leading-[0.98] m-0 text-[clamp(39px,5vw,64px)]">
                Em quatro passos: Uma rotina mais organizada.
              </h2>
            </div>

            <div className="grid grid-cols-4 border-y-[1.5px] border-[#111111] max-[900px]:grid-cols-2 max-[620px]:grid-cols-1">
              {[
                {
                  number: "01",
                  title: "Crie sua organização",
                  text: "Cadastre seu grupo e defina o espaço onde os rodízios vão acontecer.",
                  color: "#ff6b5f",
                },
                {
                  number: "02",
                  title: "Adicione pessoas",
                  text: "Inclua os membros da equipe e as funções que fazem parte da rotina.",
                  color: "#ffd84d",
                },
                {
                  number: "03",
                  title: "Monte o rodízio",
                  text: "Defina a sequência de funções e organize quem assume cada responsabilidade.",
                  color: "#8eb9ff",
                },
                {
                  number: "04",
                  title: "Cada um é avisado",
                  text: "Quando um rodízio é criado, todos recebem o aviso da nova rotação.",
                  color: "#b7dc58",
                },
              ].map((step, index) => (
                <article
                  key={index}
                  className={`reveal opacity-0 translate-y-6 transition-[opacity,transform] duration-700 ease-in-out min-h-[260px] p-[28px_23px] relative border-r-[1.5px] border-[#111111] ${index === 1
                      ? "max-[900px]:border-r-0"
                      : ""
                    } ${index < 2
                      ? "max-[900px]:border-b-[1.5px] max-[900px]:border-[#111111]"
                      : ""
                    } max-[620px]:border-r-0 max-[620px]:border-b-[1.5px] max-[620px]:border-[#111111] ${index === 3
                      ? "border-r-0 max-[620px]:border-b-0"
                      : ""
                    }`}
                >
                  <div
                    className="inline-grid place-items-center w-9 h-9 rounded-full font-bold mb-[75px] max-[620px]:mb-[45px]"
                    style={{ backgroundColor: step.color }}
                  >
                    {step.number}
                  </div>

                  <h3 className="font-semibold text-[21px] tracking-[-0.055em] leading-[0.98] mb-[9px]">
                    {step.title}
                  </h3>

                  <p className="font-medium text-sm m-0">
                    {step.text}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="por-que-usar"
          className="py-[100px] bg-[#111111] text-white max-[620px]:py-[75px]"
        >
          <div className="w-[min(1160px,calc(100%-40px))] mx-auto grid grid-cols-[0.8fr_1.2fr] gap-20 items-start max-[900px]:grid-cols-1 max-[900px]:gap-[45px] max-[620px]:w-[min(calc(100%-28px),1160px)]">
            <div className="reveal opacity-0 translate-y-6 transition-[opacity,transform] duration-700 ease-in-out">
              <div className="font-bold text-xs uppercase tracking-[0.12em] font-bold mb-[15px]">
                Por que usar
              </div>

              <h2 className="font-bold tracking-[-0.055em] leading-[0.98] m-0 text-[clamp(39px,5vw,64px)] max-w-[500px]">
                Menos improviso. Mais participação.
              </h2>

              <p className="font-medium text-[#c4c4c0] max-w-[480px] text-base mt-5">
                O produto transforma uma rotina que costuma ficar em
                planilhas, grupos de mensagem ou na cabeça de uma pessoa em
                um processo organizado.
              </p>
            </div>

            <div className="reveal opacity-0 translate-y-6 transition-[opacity,transform] duration-700 ease-in-out border-t border-[#555555]">
              {[
                {
                  number: "01",
                  title: "Distribua responsabilidades",
                  text: "Deixe claro quem participa de cada função e quando acontece a troca.",
                },
                {
                  number: "02",
                  title: "Compartilhe conhecimento",
                  text: "O rodízio cria oportunidades para diferentes pessoas conhecerem diferentes funções.",
                },
                {
                  number: "03",
                  title: "Evite depender de uma pessoa",
                  text: "Uma rotina de revezamento ajuda a tornar o funcionamento do grupo mais distribuído.",
                },
                {
                  number: "04",
                  title: "Tenha tudo em um só lugar",
                  text: "Organização, funções, pessoas e rodízios ficam reunidos em uma única ferramenta.",
                },
              ].map((item) => (
                <div
                  key={item.number}
                  className="grid grid-cols-[50px_1fr] gap-[18px] py-[22px] border-b border-[#555555]"
                >
                  <div className="font-extrabold text-sm pt-0.5">
                    {item.number}
                  </div>

                  <div>
                    <h3 className="font-bold text-[21px] tracking-[-0.055em] leading-[0.98] mb-1.5">
                      {item.title}
                    </h3>

                    <p className="font-medium text-[#aaaaaa] m-0 text-sm">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section
          id="cadastro"
          className="py-[115px] pb-[120px] text-center max-[620px]:py-[75px]"
        >
          <div className="reveal opacity-0 translate-y-6 transition-[opacity,transform] duration-700 ease-in-out w-[min(1160px,calc(100%-40px))] mx-auto max-w-[880px] relative max-[620px]:w-[min(calc(100%-28px),1160px)]">
            <div className="font-extrabold text-xs uppercase tracking-[0.12em] font-bold mb-[15px]">
              Pronto para começar?
            </div>

            <h2 className="font-bold tracking-[-0.055em] leading-[0.98] m-0 text-[clamp(48px,7vw,82px)]">
              Coloque o rodízio para{" "}
              <em className="not-italic relative z-[1] after:content-[''] after:absolute after:z-[-1] after:left-[-9px] after:right-[-9px] after:bottom-0 after:h-[19px] after:bg-[#b7dc58] after:rotate-[-1deg]">
                funcionar.
              </em>
            </h2>

            <p className="font-medium max-w-[560px] mx-auto mt-6 text-[17px]">
              Crie sua organização, adicione sua equipe e monte seu primeiro
              rodízio. Sem complicação.
            </p>

            <form
              className="mt-8 flex w-[min(510px,100%)] mx-auto gap-2 max-[620px]:flex-col"
              onSubmit={handleRegister}
            >
              <button
                type="submit"
                className="flex-1 h-[40px] px-5 rounded-[9px] bg-sky-600 text-white font-bold cursor-pointer hover:bg-sky-700 transition-colors max-[620px]:h-[45px] max-[620px]:text-[15px]"
              >
                Começar
              </button>
            </form>
          </div>
        </section>
      </main>

      <footer className="py-[25px]">
        <div className="w-[min(1160px,calc(100%-40px))] mx-auto flex items-center justify-between gap-5 text-[13px] text-[#555555] max-[620px]:w-[min(calc(100%-28px),1160px)] max-[620px]:flex-col max-[620px]:items-start">
          <div className="flex items-center gap-[10px] font-bold tracking-[-0.04em] text-[18px] text-[#111111]">
            <img src="/logo.png" alt="" className="h-[30px] w-[30px] object-contain" />
            <span>Job Rotation</span>
          </div>

          <div>Organize. Reveze. Participe.</div>

          <div className="flex gap-5">
            <a href="#para-quem">Para quem</a>
            <a href="#como-funciona">Como funciona</a>
            <a href="#por-que-usar">Por que usar</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;