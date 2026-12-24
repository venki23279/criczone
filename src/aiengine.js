
// src/aiEngine.js

// --------------------------------------
// COMMON PLAYER ANALYSIS
// --------------------------------------

export function getPlayerAnalysis(players = [], stats = []) {
  const result = players.map((player) => {
    const records = stats.filter(
      (s) => s.player_id === player.id
    );

    const sum = (key) =>
      records.reduce((total, s) => total + Number(s[key] || 0), 0);

    const runs = sum("runs");
    const balls = sum("balls_faced");
    const fours = sum("fours");
    const sixes = sum("sixes");
    const wickets = sum("wickets");
    const conceded = sum("runs_conceded");
    const overs = sum("overs_bowled");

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
      average: wickets ? runs / wickets : runs,
      battingScore:
        runs + fours * 1.5 + sixes * 2 + strikeRate * 0.15,
      bowlingScore: wickets * 25 - economy * 2,
    };
  });

  return result.sort((a, b) => b.runs - a.runs);
}

// --------------------------------------
// TEAM INSIGHTS
// --------------------------------------

export function getTeamInsights(players = [], matches = [], stats = []) {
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

  return {
    totalMatches: matches.length,
    completedMatches: completed.length,
    wins: won,
    losses: lost,
    ties: tied,
    winRate: completed.length ? (won / completed.length) * 100 : 0,
    totalPlayers: players.length,
    totalRuns: stats.reduce(
      (sum, s) => sum + Number(s.runs || 0), 0
    ),
    totalWickets: stats.reduce(
      (sum, s) => sum + Number(s.wickets || 0), 0
    ),
    topBatsman,
    topBowler,
    playerAnalysis,
  };
}

// --------------------------------------
// BEST PLAYING XI
// --------------------------------------

export function getBestPlayingXI(players = [], stats = []) {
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

  add(
    [...ranked]
      .filter((p) => p.isBowler)
      .sort((a, b) => b.selectionScore - a.selectionScore)[0]
  );

  add(
    [...ranked]
      .filter((p) => p.isAllRounder)
      .sort((a, b) => b.selectionScore - a.selectionScore)[0]
  );

  [...ranked]
    .sort((a, b) => b.selectionScore - a.selectionScore)
    .forEach(add);

  return selected;
}

// --------------------------------------
// BATTING ORDER
// --------------------------------------

export function getBattingOrder(players = [], stats = []) {
  return getPlayerAnalysis(players, stats).sort((a, b) => {
    const aScore = a.runs * 0.5 + a.strikeRate * 0.5;
    const bScore = b.runs * 0.5 + b.strikeRate * 0.5;
    return bScore - aScore;
  });
}

// --------------------------------------
// TEAM COMPARISON
// --------------------------------------

export function getTeamComparison(teamAStats = [], teamBStats = []) {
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

// --------------------------------------
// 1. MATCH PERFORMANCE ANALYSIS
// --------------------------------------

export function getMatchPerformance(matches = [], stats = []) {
  return matches.map((match) => {
    const matchStats = stats.filter(
      (s) => s.match_id === match.id
    );

    const runs = matchStats.reduce(
      (sum, s) => sum + Number(s.runs || 0), 0
    );

    const wickets = matchStats.reduce(
      (sum, s) => sum + Number(s.wickets || 0), 0
    );

    const topBatsman = [...matchStats].sort(
      (a, b) => Number(b.runs || 0) - Number(a.runs || 0)
    )[0];

    const topBowler = [...matchStats].sort(
      (a, b) => Number(b.wickets || 0) - Number(a.wickets || 0)
    )[0];

    return {
      ...match,
      runs,
      wickets,
      playerCount: new Set(matchStats.map((s) => s.player_id)).size,
      topBatsman,
      topBowler,
      recordedStats: matchStats.length,
    };
  });
}

// --------------------------------------
// 2. PLAYER PERFORMANCE PREDICTIONS
// --------------------------------------

export function getPlayerPredictions(players = [], stats = []) {
  return getPlayerAnalysis(players, stats)
    .filter((p) => p.matches > 0)
    .map((p) => {
      const expectedRuns = p.runs / p.matches;
      const expectedWickets = p.wickets / p.matches;

      return {
        ...p,
        expectedRuns: Number(expectedRuns.toFixed(1)),
        expectedWickets: Number(expectedWickets.toFixed(1)),
        predictionBasis: `${p.matches} recorded matches`,
        confidence:
          p.matches >= 10
            ? "Higher historical sample"
            : p.matches >= 5
            ? "Moderate historical sample"
            : "Limited historical sample",
      };
    });
}

// --------------------------------------
// 3. BATTING AND BOWLING RECOMMENDATIONS
// --------------------------------------

export function getPlayerRecommendations(players = [], stats = []) {
  const analysis = getPlayerAnalysis(players, stats);

  const batsmen = [...analysis]
    .filter((p) => p.balls > 0)
    .sort((a, b) => b.strikeRate - a.strikeRate);

  const bowlers = [...analysis]
    .filter((p) => p.overs > 0)
    .sort((a, b) => b.wickets - a.wickets);

  const batting = batsmen.slice(0, 3).map((p) => ({
    player: p.player_name,
    reason: `${p.runs} runs at ${p.strikeRate.toFixed(1)} strike rate.`,
  }));

  const bowling = bowlers.slice(0, 3).map((p) => ({
    player: p.player_name,
    reason: `${p.wickets} wickets with ${p.economy.toFixed(2)} economy.`,
  }));

  return { batting, bowling };
}

// --------------------------------------
// 4. TEAM STRENGTHS AND WEAKNESSES
// --------------------------------------

export function getTeamStrengths(players = [], matches = [], stats = []) {
  const team = getTeamInsights(players, matches, stats);
  const analysis = team.playerAnalysis;

  const strengths = [];
  const weaknesses = [];

  if (team.winRate >= 60 && team.completedMatches > 0) {
    strengths.push("Strong historical match-winning record.");
  } else if (team.completedMatches > 0 && team.winRate < 40) {
    weaknesses.push("Historical win rate indicates room for improvement.");
  }

  if (analysis.some((p) => p.runs >= 100)) {
    strengths.push("At least one player has scored 100 or more runs.");
  }

  if (analysis.some((p) => p.wickets >= 5)) {
    strengths.push("At least one player has taken five or more wickets.");
  }

  const experienced = analysis.filter((p) => p.matches >= 5);

  if (experienced.length < 5) {
    weaknesses.push("Limited recorded match experience across the squad.");
  }

  if (!analysis.some((p) => p.balls > 0)) {
    weaknesses.push("Insufficient batting records to evaluate batting strength.");
  }

  if (!analysis.some((p) => p.overs > 0)) {
    weaknesses.push("Insufficient bowling records to evaluate bowling strength.");
  }

  if (!strengths.length) {
    strengths.push("More match data is needed to identify team strengths.");
  }

  if (!weaknesses.length) {
    weaknesses.push("No major statistical weakness identified from available data.");
  }

  return { strengths, weaknesses };
}

// --------------------------------------
// 5. AI-GENERATED MATCH REPORT
// --------------------------------------


export function generateMatchReport(match, stats = [], players = []) {
  if (!match) {
    return "Select a match to generate a report.";
  }

  const records = stats.filter(
    (s) => s.match_id === match.id
  );

  if (!records.length) {
    return "No player statistics are recorded for this match yet.";
  }

  const runs = records.reduce(
    (sum, s) => sum + Number(s.runs || 0),
    0
  );

  const wickets = records.reduce(
    (sum, s) => sum + Number(s.wickets || 0),
    0
  );

  const topBatter = [...records].sort(
    (a, b) => Number(b.runs || 0) - Number(a.runs || 0)
  )[0];

  const topBowler = [...records].sort(
    (a, b) => Number(b.wickets || 0) - Number(a.wickets || 0)
  )[0];

  const batter = players.find(
    (p) => p.id === topBatter?.player_id
  );

  const bowler = players.find(
    (p) => p.id === topBowler?.player_id
  );

  const matchName =
    match.opponent_name ||
    match.opponent ||
    match.match_name ||
    "CrickZone Match";

  const matchDate = match.match_date
    ? new Date(match.match_date).toLocaleDateString()
    : "Not recorded";

  return [
    "CRICKZONE - MATCH PERFORMANCE REPORT",
    "====================================",
    "",
    `Opponent: ${matchName}`,
    `Date: ${matchDate}`,
    `Venue: ${match.venue || "Not recorded"}`,
    `Format: ${match.match_format || "Not specified"}`,
    `Status: ${match.status || "Not specified"}`,
    `Result: ${match.result || "Not recorded"}`,
    "",
    "TEAM PERFORMANCE",
    "----------------",
    `Recorded Player Runs: ${runs}`,
    `Recorded Player Wickets: ${wickets}`,
    `Players with Statistics: ${
      new Set(records.map((s) => s.player_id)).size
    }`,
    "",
    "TOP PERFORMERS",
    "--------------",
    `Top Batter: ${batter?.player_name || "Unknown"}`,
    `Runs Scored: ${topBatter?.runs || 0}`,
    "",
    `Top Bowler: ${bowler?.player_name || "Unknown"}`,
    `Wickets Taken: ${topBowler?.wickets || 0}`,
    "",
    "ANALYSIS",
    "--------",
    `${batter?.player_name || "The leading batter"} ${
      topBatter?.runs || 0
    } runs in the recorded player statistics.`,
    `${bowler?.player_name || "The leading bowler"} took ${
      topBowler?.wickets || 0
    } wickets in the recorded player statistics.`,
    "",
    "Note: This report is generated from available player match statistics. Recorded player totals may not equal the official team score.",
  ].join("\n");
}


// --------------------------------------
// 6. PLAYER COMPARISON
// --------------------------------------

export function comparePlayers(players = [], stats = [], playerAId, playerBId) {
  const analysis = getPlayerAnalysis(players, stats);

  return {
    playerA: analysis.find((p) => p.id === playerAId) || null,
    playerB: analysis.find((p) => p.id === playerBId) || null,
  };
}

// --------------------------------------
// 7. HISTORICAL WIN PROBABILITY ESTIMATE
// --------------------------------------

export function getWinningProbability(matches = []) {
  const completed = matches.filter(
    (m) => m.status === "completed" || Boolean(m.result)
  );

  if (!completed.length) {
    return {
      probability: null,
      confidence: "Insufficient data",
      message: "Complete matches to calculate a historical win-rate baseline.",
    };
  }

  const wins = completed.filter((m) =>
    String(m.result || "").toLowerCase().includes("won")
  ).length;

  const probability = (wins / completed.length) * 100;

  return {
    probability: Number(probability.toFixed(1)),
    confidence:
      completed.length >= 20
        ? "Larger historical sample"
        : "Limited historical sample",
    message:
      "This is the team's historical win rate, not a live match prediction.",
  };
}
