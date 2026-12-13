const MODES = new Set([15, 30, 45]);
const MULTIPLIERS = { 15: 3, 30: 2, 45: 1 };

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff"
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/leaderboard" && request.method === "GET") {
      const modeParam = url.searchParams.get("mode") || "all";
      let result;
      if (modeParam === "all") {
        result = await env.DB.prepare(
          "SELECT player_name, mode_minutes, score, correct_answers, best_level, created_at FROM trig_blitz_scores ORDER BY score DESC, correct_answers DESC, created_at ASC LIMIT 20"
        ).all();
      } else {
        const mode = Number(modeParam);
        if (!MODES.has(mode)) return json({ error: "Choose 15, 30, 45, or all." }, 400);
        result = await env.DB.prepare(
          "SELECT player_name, mode_minutes, score, correct_answers, best_level, created_at FROM trig_blitz_scores WHERE mode_minutes = ? ORDER BY score DESC, correct_answers DESC, created_at ASC LIMIT 20"
        ).bind(mode).all();
      }
      return json({ entries: result.results || [] });
    }

    if (url.pathname === "/api/scores" && request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400); }
      const playerName = String(body.playerName || "").replace(/[\\u0000-\\u001f\\u007f]/g, "").trim().slice(0, 20);
      const mode = Number(body.modeMinutes);
      const correctAnswers = Number(body.correctAnswers);
      const bestLevel = Number(body.bestLevel);
      if (!playerName) return json({ error: "Enter a player name." }, 400);
      if (!MODES.has(mode)) return json({ error: "Invalid game mode." }, 400);
      if (!Number.isInteger(correctAnswers) || correctAnswers < 0 || correctAnswers > 5000) return json({ error: "Invalid answer count." }, 400);
      if (!Number.isInteger(bestLevel) || bestLevel < 1 || bestLevel > 4) return json({ error: "Invalid difficulty level." }, 400);

      const score = correctAnswers * MULTIPLIERS[mode];
      await env.DB.prepare(
        "INSERT INTO trig_blitz_scores (player_name, mode_minutes, score, correct_answers, best_level) VALUES (?, ?, ?, ?, ?)"
      ).bind(playerName, mode, score, correctAnswers, bestLevel).run();

      return json({ saved: true, score });
    }

    if (url.pathname.startsWith("/api/")) return json({ error: "Not found." }, 404);
    return env.ASSETS.fetch(request);
  }
};
