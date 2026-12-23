
// src/aiEngine.js

export function getPlayerAnalysis(players, stats) {
  const result = players.map((player) => {
    const records = stats.filter(
      (s) => s.player_id === player.id
    );

    const runs = records.reduce((sum, s) => sum + Number(s.runs || 0), 0);
    const balls = records.reduce((sum, s) => sum + Number(s.balls_faced || 0), 0);
    const fours = records.reduce((sum, s) => sum + Number(s.fours || 0), 0);
    const sixes = records.reduce((sum, s) => sum + Number(s.sixes || 0), 0);
    const wickets = records.reduce((sum, s) => sum + Number(s.wickets || 0), 0);
    const conceded = records.reduce((sum, s) => sum + Number(s.runs_conceded || 0), 0);
    const overs = records.reduce((sum, s) => sum + Number(s.overs_bowled || 0), 0);

    const strikeRate = balls ? (runs / balls) * 100 : 0;
    const economy = overs ? conceded / overs : 0;

    return {
      ...player,
      matches: records.length,
      runs,
      balls,
      fours,
      sixes,
      wickets,
      runsConceded: conceded,
      overs,
      strikeRate,
      economy,
      battingScore: runs + fours * 1.5 + sixes * 2 + strikeRate * 0.15,
      bowlingScore: wickets * 25 - economy * 2,
    };
  });

  return result.sort((a, b) => b.runs - a.runs);
}

export function getTeamInsights(players, matches, stats) {
  const completed = matches.filter(
    (m) => m.status === "completed" || Boolean(m.result)
  );

  const won = completed.filter((m) =>
    String(m.result || "").toLowerCase().includes("won")
  ).length;

  const lost = completed.filter((m) =>
    String(m.result || "").toLowerCase().includes("lost")
  ).length;

  const tied = completed.filter((m) =>
    String(m.result || "").toLowerCase().includes("tie")
  ).length;

  const playerAnalysis = getPlayerAnalysis(players, stats);

  const topBatsman = [...playerAnalysis].sort(
    (a, b) => b.runs - a.runs
  )[0];

  const topBowler = [...playerAnalysis].sort(
    (a, b) => b.wickets - a.wickets
  )[0];

  const totalRuns = stats.reduce(
    (sum, s) => sum + Number(s.runs || 0), 0
  );

  const totalWickets = stats.reduce(
    (sum, s) => sum + Number(s.wickets || 0), 0
  );

  return {
    totalMatches: matches.length,
    completedMatches: completed.length,
    wins: won,
    losses: lost,
    ties: tied,
    winRate: completed.length ? (won / completed.length) * 100 : 0,
    totalPlayers: players.length,
    totalRuns,
    totalWickets,
    topBatsman,
    topBowler,
    playerAnalysis,
  };
}

export function getBestPlayingXI(players, stats) {
  const analysis = getPlayerAnalysis(players, stats);

  const ranked = analysis.map((p) => {
    const role = String(p.player_role || "").toLowerCase();

    const score =
      p.runs * 0.5 +
      p.wickets * 12 +
      p.strikeRate * 0.15 +
      p.fours * 1.5 +
      p.sixes * 2;

    return {
      ...p,
      selectionScore: score,
      isKeeper: role.includes("keeper") || role.includes("wicket"),
      isAllRounder: role.includes("all"),
      isBowler: role.includes("bowl"),
    };
  });

  const selected = [];
  const add = (player) => {
    if (
      player &&
      selected.length < 11 &&
      !selected.some((p) => p.id === player.id)
    ) {
      selected.push(player);
    }
  };

  add(ranked.find((p) => p.isKeeper));
  add(ranked.filter((p) => p.isBowler).sort(
    (a, b) => b.selectionScore - a.selectionScore
  )[0]);
  add(ranked.filter((p) => p.isAllRounder).sort(
    (a, b) => b.selectionScore - a.selectionScore
  )[0]);

  ranked
    .sort((a, b) => b.selectionScore - a.selectionScore)
    .forEach(add);

  return selected;
}

export function getBattingOrder(players, stats) {
  return getPlayerAnalysis(players, stats)
    .sort((a, b) => {
      const aScore = a.runs * 0.5 + a.strikeRate * 0.5;
      const bScore = b.runs * 0.5 + b.strikeRate * 0.5;
      return bScore - aScore;
    });
}

export function getTeamComparison(teamAStats, teamBStats) {
  const calculate = (stats) => ({
    runs: stats.reduce((s, p) => s + Number(p.runs || 0), 0),
    wickets: stats.reduce((s, p) => s + Number(p.wickets || 0), 0),
    matches: new Set(stats.map((p) => p.match_id)).size,
  });

  return {
    teamA: calculate(teamAStats),
    teamB: calculate(teamBStats),
  };
}
