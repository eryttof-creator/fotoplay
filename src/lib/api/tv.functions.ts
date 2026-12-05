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
    prompt: "Qual destes animais é conhecido por dormir mais de 18 horas por dia?",
    options: ["Preguiça", "Koala", "Gato", "Leão"],
    correctIndex: 1,
  },
  {
    prompt: "Em qual continente fica o Deserto do Saara?",
    options: ["Ásia", "América", "África", "Oceania"],
    correctIndex: 2,
  },
  {
    prompt: "Quem pintou a célebre obra 'Mona Lisa'?",
    options: ["Michelangelo", "Leonardo da Vinci", "Vincent van Gogh", "Pablo Picasso"],
    correctIndex: 1,
  },
  {
    prompt: "Quantos corações tem um polvo?",
    options: ["1 coração", "2 corações", "3 corações", "Nenhum"],
    correctIndex: 2,
  },
  {
    prompt: "Qual é o elemento químico mais abundante no universo?",
    options: ["Oxigênio", "Hélio", "Carbono", "Hidrogênio"],
    correctIndex: 3,
  },
  {
    prompt: "Qual videogame foi o mais vendido de todos os tempos?",
    options: ["Minecraft", "Tetris", "Grand Theft Auto V", "Super Mario Bros."],
    correctIndex: 0,
  },
  {
    prompt: "Quem inventou o avião 14-Bis?",
    options: ["Irmãos Wright", "Santos Dumont", "Thomas Edison", "Nikola Tesla"],
    correctIndex: 1,
  },
  {
    prompt: "Qual oceano banha o litoral leste do Brasil?",
    options: ["Pacífico", "Índico", "Atlântico", "Ártico"],
    correctIndex: 2,
  },
];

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

    const firstQuestion = TV_QUIZ_QUESTIONS[0]!;
    const newState = {
      round: 1,
      totalRounds: 5,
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

    const q = TV_QUIZ_QUESTIONS[nextRound - 1];
    if (!q) throw new Error("Rodada inválida.");
    const newState = {
      round: nextRound,
      totalRounds: state.totalRounds ?? 5,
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
