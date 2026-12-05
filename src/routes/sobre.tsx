import { createFileRoute } from "@tanstack/react-router";
import { Bot, Heart, Lightbulb, Sparkles } from "lucide-react";
import { TopBar } from "@/components/Chrome";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/sobre")({
  head: () =>
    pageHead(
      "A história por trás do Pontes Play",
      "Conheça Erick Silva, a origem do Pontes Play e sua criação em colaboração com Inteligência Artificial.",
    ),
  component: About,
});

function About() {
  return (
    <div className="min-h-screen bg-hero">
      <TopBar />
      <main className="mx-auto max-w-6xl space-y-12 px-4 pb-16 pt-6 sm:px-6 lg:space-y-16 lg:px-8">
        <section
          aria-labelledby="story-heading"
          className="grid items-center gap-10 py-4 md:gap-12 lg:grid-cols-[1.15fr_0.85fr]"
        >
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-secondary px-4 py-2 text-sm font-bold shadow-pop-sm">
              <Sparkles aria-hidden="true" className="h-4 w-4 text-primary" />
              Nossa história
            </span>
            <h1 id="story-heading" className="max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              A história por trás do <span className="text-primary">Pontes Play</span>
            </h1>
            <div className="flex items-center gap-3 border-l-4 border-primary pl-4">
              <div>
                <p className="text-xl font-extrabold">Erick Silva</p>
                <p className="text-sm font-semibold text-muted-foreground">Idealizador do Pontes Play</p>
              </div>
            </div>
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Por trás do Pontes Play existe uma ideia que nasceu da vontade de transformar algo simples em uma experiência divertida. Erick Silva é o idealizador do projeto, um jovem interessado em tecnologia, criatividade e novas possibilidades digitais.
            </p>
            <a
              href="#origem"
              className="press inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-primary px-5 py-3 font-bold text-primary-foreground shadow-pop-sm transition-transform hover:-translate-y-0.5"
            >
              Conheça a origem
              <Lightbulb aria-hidden="true" className="h-5 w-5" />
            </a>
          </div>

          <figure className="mx-auto w-full max-w-md rounded-[2rem] border-2 border-ink bg-card p-3 shadow-pop-sm transition-transform duration-300 hover:-translate-y-1 lg:ml-auto">
            <div className="overflow-hidden rounded-[1.5rem] bg-muted">
              <img
                src="/images/erick-silva.jpg"
                alt="Retrato de Erick Silva, idealizador do Pontes Play"
                width={900}
                height={1600}
                fetchPriority="high"
                className="aspect-[4/5] w-full object-cover object-[50%_30%]"
              />
            </div>
            <figcaption className="flex items-center justify-between gap-4 px-3 pb-2 pt-4">
              <div>
                <p className="font-extrabold">Erick Silva</p>
                <p className="text-sm text-muted-foreground">Idealizador do projeto</p>
              </div>
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold">PONTES PLAY</span>
            </figcaption>
          </figure>
        </section>

        <section
          id="origem"
          aria-labelledby="origin-heading"
          className="rounded-[2rem] border-2 border-ink bg-card p-6 shadow-pop-sm sm:p-8"
        >
          <div className="mb-6 flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-ink bg-sun shadow-pop-sm">
              <Lightbulb aria-hidden="true" className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">A origem</p>
              <h2 id="origin-heading" className="mt-1 text-2xl font-extrabold sm:text-3xl">Como tudo começou</h2>
            </div>
          </div>
          <div className="grid gap-5 text-base leading-relaxed text-muted-foreground md:grid-cols-2 md:gap-8">
            <p>
              O Pontes Play nasceu da ideia de explorar uma maneira diferente de jogar pela internet. A proposta era criar um espaço onde fotografias pudessem fazer parte das brincadeiras, tornando cada partida mais pessoal, criativa e divertida.
            </p>
            <p>
              A partir dessa ideia, começou a surgir o conceito de uma plataforma de jogos online em que cada pessoa pudesse participar de uma maneira diferente, utilizando sua própria criatividade.
            </p>
          </div>
        </section>

        <section
          id="inteligencia-artificial"
          aria-labelledby="ai-heading"
          className="rounded-[2rem] border-2 border-ink bg-secondary p-6 shadow-pop-sm sm:p-8"
        >
          <div className="grid gap-6 md:grid-cols-[auto_1fr] md:gap-8">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-ink bg-card shadow-pop-sm">
              <Bot aria-hidden="true" className="h-7 w-7 text-primary" />
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">Criatividade e tecnologia</p>
              <h2 id="ai-heading" className="mt-1 text-2xl font-extrabold sm:text-3xl">
                Uma ideia desenvolvida com Inteligência Artificial
              </h2>
              <div className="mt-5 space-y-4 text-base leading-relaxed text-muted-foreground">
                <p>
                  O Pontes Play foi desenvolvido integralmente com o auxílio de Inteligência Artificial. Desde a concepção da proposta até a construção do site, a IA participou de todo o processo de desenvolvimento.
                </p>
                <p>
                  O projeto representa uma experiência de criação em colaboração entre uma ideia humana e as possibilidades da tecnologia. Erick Silva idealizou o projeto, enquanto a Inteligência Artificial auxiliou na transformação dessa proposta em uma plataforma digital.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          id="proposito"
          aria-labelledby="purpose-heading"
          className="grid gap-6 rounded-[2rem] border-2 border-ink bg-card p-6 shadow-pop-sm md:grid-cols-[0.9fr_1.1fr] md:items-center sm:p-8"
        >
          <div>
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-ink bg-coral shadow-pop-sm">
              <Heart aria-hidden="true" className="h-6 w-6 text-primary-foreground" />
            </span>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">O propósito</p>
            <h2 id="purpose-heading" className="mt-1 text-3xl font-extrabold sm:text-4xl">
              Mais do que um jogo, uma experiência.
            </h2>
          </div>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            O Pontes Play nasceu com o propósito de tornar os jogos online mais criativos, acessíveis e divertidos. A intenção é oferecer experiências que aproximem pessoas por meio de brincadeiras, interação e tecnologia.
          </p>
        </section>

        <section
          aria-labelledby="credits-heading"
          className="rounded-[2rem] border-2 border-ink bg-ink p-6 text-card shadow-pop-sm sm:p-8"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-card/70">Créditos</p>
              <h2 id="credits-heading" className="mt-1 text-2xl font-extrabold">Uma ideia que virou projeto</h2>
            </div>
            <Sparkles aria-hidden="true" className="h-8 w-8 text-sun" />
          </div>
          <div className="mt-6 grid gap-4 border-t border-card/20 pt-6 text-sm sm:grid-cols-2">
            <p><span className="font-bold">Idealização:</span> Erick Silva</p>
            <p>Desenvolvimento realizado integralmente com auxílio de Inteligência Artificial.</p>
            <p>Projeto sem fins lucrativos.</p>
          </div>
          <p className="mt-6 border-t border-card/20 pt-5 text-xs text-card/70">© 2026 Pontes Play. Todos os direitos reservados.</p>
        </section>
      </main>
    </div>
  );
}
