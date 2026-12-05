import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { BOT_AVATAR, BOT_NAMES } from "@/lib/games/bots";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_RE = /^[A-HJ-NP-Z2-9]{6}$/;

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

function newCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}

export const TV_QUIZ_QUESTIONS = [
  {
    prompt: "Qual é a maior floresta tropical do mundo?",
    options: ["Mata Atlântica", "Floresta Amazônica", "Floresta do Congo", "Taiga Siberiana"],
    correctIndex: 1,
  },
  {
    prompt: "Em que ano o Brasil sediou a Copa do Mundo pela última vez?",
    options: ["2010", "2014", "2018", "2022"],
    correctIndex: 1,
  },
  {
    prompt: "Qual planeta é conhecido como o Planeta Vermelho?",
    options: ["Vênus", "Marte", "Júpiter", "Saturno"],
    correctIndex: 1,
  },
  {
    prompt: "Qual é o maior estado do Brasil em território?",
    options: ["Bahia", "Mato Grosso", "Amazonas", "Pará"],
    correctIndex: 2,
  },
  {
    prompt: "Quantos lados tem um hexágono?",
    options: ["5 lados", "6 lados", "7 lados", "8 lados"],
    correctIndex: 1,
  },
  {
    prompt: "Qual destes personagens NÃO é da Turma da Mônica?",
    options: ["Cebolinha", "Cascão", "Magali", "Senninha"],
    correctIndex: 3,
  },
  {
    prompt: "Qual é o país mais populoso do mundo atualmente?",
    options: ["China", "Estados Unidos", "Índia", "Indonésia"],
    correctIndex: 2,
  },
  {
    prompt: "Em qual cidade brasileira fica o Cristo Redentor?",
    options: ["São Paulo", "Salvador", "Rio de Janeiro", "Belo Horizonte"],
    correctIndex: 2,
  },
  {
    prompt: "Qual fruta dá origem ao chocolate?",
    options: ["Café", "Cacau", "Guaraná", "Cupuaçu"],
    correctIndex: 1,
  },
  {
    prompt: "Qual é o animal terrestre mais rápido do mundo?",
    options: ["Leão", "Guepardo (Chita)", "Cavalo", "Lobo"],
    correctIndex: 1,
  },
  {
    prompt: "Qual instrumento musical possui 88 teclas em seu formato padrão?",
    options: ["Acordeão", "Piano", "Órgão portátil", "Xilofone"],
    correctIndex: 1,
  },
  {
    prompt: "Em qual esporte se usa o termo 'strike' ao derrubar todos os pinos?",
    options: ["Golfe", "Boliche", "Tênis", "Beisebol"],
    correctIndex: 1,
  },
  {
    prompt: "Qual filme da Pixar mostra emoções controlando a mente?",
    options: ["Divertida Mente", "Soul", "Viva: A Vida é uma Festa", "Toy Story"],
    correctIndex: 0,
  },
  {
    prompt: "Quantos minutos têm 2 horas e meia?",
    options: ["120 minutos", "140 minutos", "150 minutos", "180 minutos"],
    correctIndex: 2,
  },
  {
    prompt: "Qual é a capital do estado de Pernambuco?",
    options: ["Fortaleza", "Recife", "Maceió", "Natal"],
    correctIndex: 1,
  },
  {
    prompt: "Qual elemento da tabela periódica tem o símbolo 'Au'?",
    options: ["Prata", "Alumínio", "Ouro", "Cobre"],
    correctIndex: 2,
  },
  {
    prompt: "Quem comandou a expedição portuguesa que chegou ao Brasil em 1500?",
    options: ["Vasco da Gama", "Pedro Álvares Cabral", "Fernão de Magalhães", "Cristóvão Colombo"],
    correctIndex: 1,
  },
  {
    prompt: "Nos jogos de Super Mario, quem é o irmão do Mario?",
    options: ["Toad", "Yoshi", "Luigi", "Wario"],
    correctIndex: 2,
  },
  {
    prompt: "Qual é o único mamífero capaz de voar de verdade?",
    options: ["Esquilo-voador", "Morcego", "Pinguim", "Ornitorrinco"],
    correctIndex: 1,
  },
  {
    prompt: "Qual destes pratos é típico da culinária baiana?",
    options: ["Feijão tropeiro", "Acarajé", "Churrasco gaúcho", "Pão de queijo"],
    correctIndex: 1,
  },
  {
    prompt: "Quantas cores formam tradicionalmente o arco-íris?",
    options: ["5 cores", "6 cores", "7 cores", "8 cores"],
    correctIndex: 2,
  },
  {
    prompt: "Qual aplicativo ficou famoso pelo ícone de um fantasminha amarelo?",
    options: ["TikTok", "Snapchat", "Instagram", "Discord"],
    correctIndex: 1,
  },
  {
    prompt: "Qual é o nome da galáxia onde fica a Terra?",
    options: ["Andrômeda", "Via Láctea", "Sombrero", "Centauro"],
    correctIndex: 1,
  },
  {
    prompt: "Quantos jogadores formam um time titular de futebol em campo?",
    options: ["9 jogadores", "10 jogadores", "11 jogadores", "12 jogadores"],
    correctIndex: 2,
  },
  {
    prompt: "A que temperatura a água pura ferve ao nível do mar?",
    options: ["50 °C", "80 °C", "100 °C", "120 °C"],
    correctIndex: 2,
  },
  {
    prompt: "Qual herói da Marvel usa um escudo feito de Vibranium?",
    options: ["Homem de Ferro", "Thor", "Capitão América", "Homem-Aranha"],
    correctIndex: 2,
  },
  {
    prompt: "Qual é a moeda oficial do Japão?",
    options: ["Yuan", "Won", "Iene", "Rupia"],
    correctIndex: 2,
  },
  {
    prompt: "Qual animal aparece na nota de R$ 200 do Brasil?",
    options: ["Onça-pintada", "Arara-vermelha", "Lobo-guará", "Mico-leão-dourado"],
    correctIndex: 2,
  },
  {
    prompt: "Em qual estação do ano as folhas caem com mais frequência nas zonas temperadas?",
    options: ["Primavera", "Verão", "Outono", "Inverno"],
    correctIndex: 2,
  },
  {
    prompt: "Qual atalho no computador serve para 'Copiar' um texto selecionado?",
    options: ["Ctrl + V", "Ctrl + C", "Ctrl + X", "Ctrl + Z"],
    correctIndex: 1,
  },
];

function shuffledQuestionOrder(count: number): number[] {
  const indices = TV_QUIZ_QUESTIONS.map((_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = indices[i]!;
    indices[i] = indices[j]!;
    indices[j] = tmp;
  }
  return indices.slice(0, count);
}

async function commitRevealRound(db: any, session: any, state: any) {
  const { data: allAnswers } = await db
    .from("tv_answers")
    .select("user_id, answer")
    .eq("session_id", session.id)
    .eq("round", state.round);

  const revealedAnswers: Record<string, number> = {};
  const scoreIncrements: Record<string, number> = {};

  allAnswers?.forEach((ans: any) => {
    const opt = (ans.answer as any)?.optionIndex;
    revealedAnswers[ans.user_id] = opt;
    if (opt === state.correctIndex) {
      scoreIncrements[ans.user_id] = 100;
    }
  });

  const nextState = {
    ...state,
    phase: "reveal",
    revealedAnswers,
    answeredUserIds: Object.keys(revealedAnswers),
  };

  await db.rpc("commit_tv_round", {
    s: session.id,
    v: session.version,
    new_state: nextState,
    new_status: "playing",
    scores: scoreIncrements,
  });
}

export const createTvSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z
      .object({
        nickname: z.string().trim().max(20).optional(),
        avatar: z.string().max(10).optional(),
        photo_path: z.string().nullable().optional(),
        game: z.string().default("quiz"),
      })
      .optional()
      .default({})
  )
  .handler(async ({ data, context }) => {
    const db = await admin();
    for (let i = 0; i < 5; i++) {
      const code = newCode();
      const { data: session, error } = await db
        .from("tv_sessions")
        .insert({
          code,
          host_id: context.userId,
          game: data.game ?? "quiz",
          status: "lobby",
          state: { round: 1, totalRounds: 5, phase: "lobby" },
        })
        .select()
        .single();
      if (error) continue;

      // The TV is strictly a spectator screen and is NOT added to tv_participants.
      return { code, sessionId: session.id };
    }
    throw new Error("Não foi possível criar a sessão TV. Tente novamente.");
  });

export const joinTvSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      code: z.string().trim().toUpperCase().regex(CODE_RE, "Código da TV inválido"),
      nickname: z.string().trim().min(1, "Escolha um apelido").max(20),
      avatar: z.string().max(10).default("a1"),
      photo_path: z.string().nullable().default(null),
    })
  )
  .handler(async ({ data, context }) => {
    const db = await admin();
    const { data: session } = await db
      .from("tv_sessions")
      .select("*")
      .eq("code", data.code)
      .maybeSingle();
    if (!session) throw new Error("Sessão da TV não encontrada. Verifique o código.");
    if (session.status === "finished") throw new Error("Esta sessão já foi encerrada.");

    const safeAvatar = data.avatar === BOT_AVATAR ? "a1" : data.avatar;

    await db.from("tv_participants").upsert({
      session_id: session.id,
      user_id: context.userId,
      nickname: data.nickname,
      avatar: safeAvatar,
      photo_path: data.photo_path,
      last_seen: new Date().toISOString(),
    });

    return { code: session.code, sessionId: session.id, status: session.status };
  });

export const addTvBot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ sessionId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const db = await admin();
    const { data: session } = await db
      .from("tv_sessions")
      .select("*")
      .eq("id", data.sessionId)
      .maybeSingle();
    if (!session) throw new Error("Sessão não encontrada.");
    if (session.host_id !== context.userId) throw new Error("Só quem abriu a TV pode adicionar robôs.");
    if (session.status !== "lobby") throw new Error("Termine a partida antes de alterar os robôs.");

    const { data: participants } = await db
      .from("tv_participants")
      .select("nickname")
      .eq("session_id", session.id);

    const list = participants ?? [];
    if (list.length >= 8) throw new Error("A sala da TV está cheia (8 jogadores).");

    const used = new Set(list.map((p: any) => p.nickname));
    let index = BOT_NAMES.findIndex((n) => !used.has(n));
    if (index < 0) index = list.length;
    const nickname = BOT_NAMES[index % BOT_NAMES.length] ?? `Robô ${list.length + 1}`;

    const { error } = await db.from("tv_participants").insert({
      session_id: session.id,
      user_id: crypto.randomUUID(),
      nickname,
      avatar: BOT_AVATAR,
      photo_path: null,
      score: 0,
    });
    if (error) throw new Error("Não foi possível adicionar o robô.");

    return { ok: true };
  });

export const removeTvBot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ sessionId: z.string().uuid(), botId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const db = await admin();
    const { data: session } = await db
      .from("tv_sessions")
      .select("*")
      .eq("id", data.sessionId)
      .maybeSingle();
    if (!session) throw new Error("Sessão não encontrada.");
    if (session.host_id !== context.userId) throw new Error("Só quem abriu a TV pode remover robôs.");
    if (session.status !== "lobby") throw new Error("Termine a partida antes de remover robôs.");

    await db
      .from("tv_participants")
      .delete()
      .eq("session_id", session.id)
      .eq("user_id", data.botId)
      .eq("avatar", BOT_AVATAR);

    return { ok: true };
  });

export const getTvSessionByCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ code: z.string().trim().toUpperCase().regex(CODE_RE) }))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: session } = await db
      .from("tv_sessions")
      .select("*")
      .eq("code", data.code)
      .maybeSingle();
    if (!session) throw new Error("Sessão não encontrada.");

    const { data: participants } = await db
      .from("tv_participants")
      .select("*")
      .eq("session_id", session.id)
      .order("score", { ascending: false });

    const currentRound = (session.state as any)?.round ?? 1;
    const { data: roundAnswers } = await db
      .from("tv_answers")
      .select("user_id, created_at")
      .eq("session_id", session.id)
      .eq("round", currentRound);

    const answeredUserIds = (roundAnswers ?? []).map((a: any) => a.user_id);

    return {
      session,
      participants: participants ?? [],
      answeredUserIds,
      serverNow: Date.now(),
    };
  });

export const startTvGame = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ sessionId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const db = await admin();
    const { data: session } = await db
      .from("tv_sessions")
      .select("*")
      .eq("id", data.sessionId)
      .maybeSingle();
    if (!session) throw new Error("Sessão não encontrada.");
    if (session.host_id !== context.userId) throw new Error("Apenas o anfitrião pode iniciar a partida na TV.");

    const { data: participants } = await db
      .from("tv_participants")
      .select("user_id")
      .eq("session_id", session.id);
    if (!participants?.length) {
      throw new Error("Conecte pelo menos 1 jogador pelo celular ou adicione um robô para começar.");
    }

    // Clear previous answers and scores cleanly (supports "Jogar Novamente")
    await db.from("tv_answers").delete().eq("session_id", session.id);
    await db.from("tv_participants").update({ score: 0 }).eq("session_id", session.id);

    const totalRounds = 5;
    const questionOrder = shuffledQuestionOrder(totalRounds);
    const firstQuestion = TV_QUIZ_QUESTIONS[questionOrder[0]!]!;
    const newState = {
      round: 1,
      totalRounds,
      questionOrder,
      phase: "question", // 'question' | 'reveal' | 'finished'
      prompt: firstQuestion.prompt,
      options: firstQuestion.options,
      correctIndex: firstQuestion.correctIndex,
      endsAt: Date.now() + 25000,
      answeredUserIds: [],
      revealedAnswers: null,
    };

    const { error } = await db
      .from("tv_sessions")
      .update({
        status: "playing",
        state: newState,
        version: session.version + 1,
      })
      .eq("id", session.id);

    if (error) throw error;
    return { ok: true };
  });

export const submitTvAnswer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      sessionId: z.string().uuid(),
      round: z.number(),
      optionIndex: z.number().min(0).max(3),
    })
  )
  .handler(async ({ data, context }) => {
    const db = await admin();
    const { data: session } = await db
      .from("tv_sessions")
      .select("*")
      .eq("id", data.sessionId)
      .maybeSingle();
    if (!session || session.status !== "playing") throw new Error("Partida não está ativa.");

    const state = session.state as any;
    if (state.phase !== "question" || state.round !== data.round) {
      throw new Error("A rodada não está aceitando respostas no momento.");
    }

    const { data: meParticipant } = await db
      .from("tv_participants")
      .select("user_id")
      .eq("session_id", session.id)
      .eq("user_id", context.userId)
      .maybeSingle();
    if (!meParticipant) {
      throw new Error("A tela da TV é apenas espectadora. Entre pelo controle no celular para responder.");
    }

    await db.from("tv_answers").upsert({
      session_id: session.id,
      round: data.round,
      user_id: context.userId,
      answer: { optionIndex: data.optionIndex },
    });

    const { data: participants } = await db
      .from("tv_participants")
      .select("user_id")
      .eq("session_id", session.id);
    const { data: allAnswers } = await db
      .from("tv_answers")
      .select("user_id")
      .eq("session_id", session.id)
      .eq("round", data.round);

    const totalParticipants = participants?.length ?? 1;
    const answeredCount = allAnswers?.length ?? 0;

    if (answeredCount >= totalParticipants) {
      await commitRevealRound(db, session, state);
    }

    return { ok: true, answeredCount, totalParticipants };
  });

export const tvBotStep = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ sessionId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const db = await admin();
    const { data: session } = await db
      .from("tv_sessions")
      .select("*")
      .eq("id", data.sessionId)
      .maybeSingle();
    if (!session || session.status !== "playing") return { ok: true, acted: false };

    const state = session.state as any;
    if (state.phase !== "question") return { ok: true, acted: false };

    const { data: participants } = await db
      .from("tv_participants")
      .select("user_id, avatar")
      .eq("session_id", session.id);
    const list = participants ?? [];
    const authorized = session.host_id === context.userId || list.some((p: any) => p.user_id === context.userId);
    if (!authorized) throw new Error("Você não participa desta sessão.");

    const { data: roundAnswers } = await db
      .from("tv_answers")
      .select("user_id")
      .eq("session_id", session.id)
      .eq("round", state.round);
    const answeredSet = new Set((roundAnswers ?? []).map((a: any) => a.user_id));

    const nextBot = list.find((p: any) => p.avatar === BOT_AVATAR && !answeredSet.has(p.user_id));
    if (!nextBot) return { ok: true, acted: false };

    // Realistic bot accuracy (~60% correct, 40% plausible guess)
    const optionIndex =
      Math.random() < 0.6
        ? state.correctIndex
        : [0, 1, 2, 3].filter((idx) => idx !== state.correctIndex)[Math.floor(Math.random() * 3)]!;

    await db.from("tv_answers").upsert({
      session_id: session.id,
      round: state.round,
      user_id: nextBot.user_id,
      answer: { optionIndex },
    });

    if (answeredSet.size + 1 >= list.length) {
      await commitRevealRound(db, session, state);
    }

    return { ok: true, acted: true, botId: nextBot.user_id };
  });

export const revealTvRound = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ sessionId: z.string().uuid() }))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: session } = await db
      .from("tv_sessions")
      .select("*")
      .eq("id", data.sessionId)
      .maybeSingle();
    if (!session || session.status !== "playing") return { ok: true };

    const state = session.state as any;
    if (state.phase === "reveal") return { ok: true };

    await commitRevealRound(db, session, state);
    return { ok: true };
  });

export const nextTvRound = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ sessionId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const db = await admin();
    const { data: session } = await db
      .from("tv_sessions")
      .select("*")
      .eq("id", data.sessionId)
      .maybeSingle();
    if (!session) throw new Error("Sessão não encontrada.");
    if (session.host_id !== context.userId) throw new Error("Apenas o anfitrião pode avançar a partida.");

    const state = session.state as any;
    const nextRound = (state.round ?? 1) + 1;

    if (nextRound > (state.totalRounds ?? 5) || nextRound > TV_QUIZ_QUESTIONS.length) {
      await db
        .from("tv_sessions")
        .update({
          status: "finished",
          state: { ...state, phase: "finished" },
          version: session.version + 1,
        })
        .eq("id", session.id);
      return { ok: true, finished: true };
    }

    const qIndex = Array.isArray(state.questionOrder)
      ? state.questionOrder[nextRound - 1]
      : (nextRound - 1) % TV_QUIZ_QUESTIONS.length;
    const q = TV_QUIZ_QUESTIONS[qIndex ?? 0];
    if (!q) throw new Error("Rodada inválida.");
    const newState = {
      round: nextRound,
      totalRounds: state.totalRounds ?? 5,
      questionOrder: state.questionOrder,
      phase: "question",
      prompt: q.prompt,
      options: q.options,
      correctIndex: q.correctIndex,
      endsAt: Date.now() + 25000,
      answeredUserIds: [],
      revealedAnswers: null,
    };

    await db
      .from("tv_sessions")
      .update({
        state: newState,
        version: session.version + 1,
      })
      .eq("id", session.id);

    return { ok: true, finished: false };
  });
