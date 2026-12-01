import { describe, expect, it } from "vitest";
import { botIdsToRemove } from "./bots";
import { BOT_GAMES } from "./bots";
import { GAME_LIMITS, applyAction, initGame, type GameId, type Secrets } from "./engine";
import { BOT_DRAWINGS, BOT_PICTURES, botStopAnswers } from "./bot-content";

const human = (user_id: string) => ({ user_id, is_bot: false });
const bot = (user_id: string) => ({ user_id, is_bot: true });

describe("solo bot counts", () => {
  it("keeps one robot for tic-tac-toe", () => {
    expect(
      botIdsToRemove("tictactoe", [human("me"), bot("bot-1"), bot("bot-2"), bot("bot-3")]),
    ).toEqual(["bot-2", "bot-3"]);
  });

  it("keeps three robots in a game that supports four players", () => {
    expect(
      botIdsToRemove("memory", [human("me"), bot("bot-1"), bot("bot-2"), bot("bot-3")]),
    ).toEqual([]);
  });

  it("does not remove human players when bots cannot cover the excess", () => {
    expect(
      botIdsToRemove("tictactoe", [human("me"), human("friend"), human("guest"), bot("bot-1")]),
    ).toEqual([]);
  });
});

import { botMove, mimeHint } from "./bots";
describe("hangman and mime robots", () => {
  it("robot picks a secret word when it chooses in hangman", () => {
    const m = botMove("hangman", { presenter: "b", phase: "prepare" }, "b", {}, 0, () => 0);
    expect(m?.type).toBe("present");
  });
  it("robot guesses an unused letter on its turn", () => {
    const m = botMove("hangman", { presenter: "me", phase: "guessing", order: ["me", "b"], turn: 1, letters: ["a"] }, "b", {}, 0, () => 0);
    expect(m).toEqual({ type: "guessLetter", payload: { letter: "e" } });
  });
  it("mime hints never reveal the whole word", () => {
    for (let i = 0; i < 4; i++) expect(mimeHint("girafa", i).toLowerCase()).not.toContain("girafa");
  });
});

describe("robots in every room game", () => {
  const players = [{ id: "human", nickname: "Pessoa", avatar: "a1", photo_path: null }, { id: "bot", nickname: "Robô", avatar: "bot", photo_path: null, is_bot: true }];
  it.each(Object.keys(GAME_LIMITS) as GameId[])("supports robots in %s", (game) => {
    expect(BOT_GAMES).toContain(game);
    expect(initGame(game, { players, secrets: {}, now: 0 }).state).toBeDefined();
  });
  it("keeps seven robots in eight-player games", () => {
    const ps = [human("me"), ...Array.from({ length: 7 }, (_, i) => bot(`b${i}`))];
    expect(botIdsToRemove("stop", ps)).toEqual([]);
    expect(botIdsToRemove("memory", ps)).toEqual(["b5", "b6"]);
    expect(botIdsToRemove("tictactoe", ps)).toEqual(["b1", "b2", "b3", "b4", "b5", "b6"]);
  });
  it("saves five Stop answers for every possible letter without ending the human's turn", () => {
    for (const letter of "ABCDEFGHIJKLMNOPRSTUV") {
      expect(botStopAnswers(letter)).toHaveLength(5);
      const state = { phase: "writing", letter, endsAt: 90000, submitted: {} };
      const move = botMove("stop", state, "bot", {}, 20000, () => 0);
      expect(move?.type).toBe("save");
      if (!move) throw new Error("No move");
      expect(applyAction("stop", { players, state, secrets: {}, now: 20000 }, "bot", move.type, move.payload).state.submitted.bot).toBe(true);
    }
  });
  it("robots present and vote on stories without reading the truth", () => {
    const state = { presenter: "bot", phase: "prepare" };
    const m = botMove("truth", state, "bot", {}, 0, () => 0);
    if (!m) throw new Error("No move");
    expect(applyAction("truth", { players, state, secrets: {}, now: 0 }, "bot", m.type, m.payload).state.phase).toBe("voting");
    expect(botMove("truth", { presenter: "human", phase: "voting", voted: {} }, "bot", { "human:truth": { truth: false } }, 0, () => 0)?.payload).toEqual({ truth: true });
  });
  it("robots draw bounded strokes for their chosen secret", () => {
    const drawing = BOT_DRAWINGS[0];
    if (!drawing) throw new Error("Missing drawing");
    const state = { presenter: "bot", phase: "drawing", endsAt: 60000, strokes: [] };
    const secrets = { "bot:draw": { answer: drawing.word } };
    const m = botMove("draw", state, "bot", secrets, 0, () => 0);
    if (!m) throw new Error("No stroke");
    expect(applyAction("draw", { players, state, secrets, now: 0 }, "bot", m.type, m.payload).state.strokes).toHaveLength(1);
  });
  it("only robots can present an allowlisted public picture", () => {
    const state = { presenter: "bot", phase: "upload" };
    const m = botMove("guess", state, "bot", {}, 0, () => 0);
    if (!m) throw new Error("No picture");
    expect(applyAction("guess", { players, state, secrets: {}, now: 0 }, "bot", m.type, m.payload).state.phase).toBe("guessing");
    expect(() => applyAction("guess", { players, state: { presenter: "human", phase: "upload" }, secrets: {}, now: 0 }, "human", "present", BOT_PICTURES[0])).toThrow("Foto inválida");
    expect(() => applyAction("guess", { players, state, secrets: {}, now: 0 }, "bot", "present", { ...m.payload, path: "/images/untrusted.png" })).toThrow("Foto inválida");
  });
  it("Who Am I guesses never use the bot's own secret", () => {
    const state = { phase: "ask", turn: "bot", solved: {}, log: [] };
    expect(botMove("whoami", state, "bot", { "bot:whoami": { name: "Batman" } }, 0, () => 0)).toEqual(botMove("whoami", state, "bot", { "bot:whoami": { name: "Shrek" } }, 0, () => 0));
    expect(botMove("whoami", { phase: "answer", turn: "human", question: "Eu sou uma pessoa real?", answers: {} }, "bot", { "human:whoami": { name: "Pelé" } }, 0, () => 0)?.payload).toEqual({ a: "sim" });
  });
  it("completes a full story game with two robot players through valid engine moves", () => {
    const ps = players.map((p) => ({ ...p, is_bot: true }));
    let result = initGame("truth", { players: ps, secrets: {}, now: 0 });
    let secrets: Secrets = {};
    for (let i = 0; i < 20 && !result.state.finished; i++) {
      for (const p of ps) {
        const m = botMove("truth", result.state, p.id, secrets, 0, () => 0);
        if (m) { result = applyAction("truth", { players: ps, state: result.state, secrets, now: 0 }, p.id, m.type, m.payload); secrets = { ...secrets, ...result.secrets }; }
      }
      if (result.state.phase === "reveal" && !result.state.finished) { result = applyAction("truth", { players: ps, state: result.state, secrets, now: 0 }, "human", "next", {}); secrets = { ...secrets, ...result.secrets }; }
    }
    expect(result.state.finished).toBeDefined();
  });
});
