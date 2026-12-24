
// src/AIAnalysis.jsx

import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase";

import {
  getPlayerAnalysis,
  getTeamInsights,
  getBestPlayingXI,
  getBattingOrder,
  getMatchPerformance,
  getPlayerPredictions,
  getPlayerRecommendations,
  getTeamStrengths,
  generateMatchReport,
  comparePlayers,
  getWinningProbability,
} from "./aiengine";

const styles = {
  page: {
    padding: "20px",
    color: "var(--text-primary, #f5f5f5)",
    width: "100%",
    boxSizing: "border-box",
  },
  card: {
    background: "var(--card-bg, #171b26)",
    border: "1px solid var(--border-color, #303746)",
    borderRadius: "14px",
    padding: "18px",
    minWidth: 0,
  },
  muted: {
    color: "var(--text-secondary, #9ca3af)",
    fontSize: "13px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))",
    gap: "14px",
  },
  button: {
    padding: "10px 14px",
    borderRadius: "9px",
    border: "1px solid var(--border-color, #303746)",
    background: "transparent",
    color: "inherit",
    cursor: "pointer",
    fontSize: "13px",
  },
  activeButton: {
    background: "#2563eb",
    color: "#fff",
    border: "1px solid #2563eb",
  },
  select: {
    padding: "11px",
    width: "100%",
    borderRadius: "9px",
    border: "1px solid var(--border-color, #303746)",
    background: "var(--card-bg, #171b26)",
    color: "inherit",
    fontSize: "14px",
    marginTop: "8px",
  },
  row: {
    padding: "13px 0",
    borderBottom: "1px solid var(--border-color, #303746)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "580px",
    textAlign: "left",
  },
};

function StatCard({ title, value, subtitle }) {
  return (
    <div style={styles.card}>
      <div style={styles.muted}>{title}</div>
      <div style={{ fontSize: "27px", fontWeight: 800, margin: "9px 0" }}>
        {value ?? 0}
      </div>
      <div style={styles.muted}>{subtitle}</div>
    </div>
  );
}

function SectionTitle({ children, subtitle }) {
  return (
    <div style={{ marginBottom: "16px" }}>
      <h3 style={{ margin: "0 0 6px" }}>{children}</h3>
      {subtitle && <p style={styles.muted}>{subtitle}</p>}
    </div>
  );
}

function EmptyState({ children }) {
  return (
    <div style={{ ...styles.card, textAlign: "center", padding: "30px 15px" }}>
      <p style={styles.muted}>{children}</p>
    </div>
  );
}

function getMatchName(match) {
  if (!match) return "Match";

  return (
    match.opponent_name ||
    match.match_name ||
    match.opponent ||
    "CrickZone Match"
  );
}

function formatDate(date) {
  if (!date) return "Date not recorded";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return String(date);

  return parsed.toLocaleDateString();
}

export default function AIAnalysis({ team }) {
  const [players, setPlayers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [stats, setStats] = useState([]);

  const [activeTab, setActiveTab] = useState("Overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedMatchId, setSelectedMatchId] = useState("");
  const [reportMatchId, setReportMatchId] = useState("");
  const [playerAId, setPlayerAId] = useState("");
  const [playerBId, setPlayerBId] = useState("");

  // -----------------------------------
  // LOAD TEAM DATA
  // -----------------------------------

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      if (!team?.id) {
        setPlayers([]);
        setMatches([]);
        setStats([]);
        setLoading(false);
        setError("Please select a team to view AI analysis.");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const [playerResult, matchResult, statsResult] =
          await Promise.all([
            supabase
              .from("players")
              .select("*")
              .eq("team_id", team.id),

            supabase
              .from("matches")
              .select("*")
              .eq("team_id", team.id)
              .order("match_date", { ascending: false }),

            supabase
              .from("player_match_stats")
              .select("*")
              .eq("team_id", team.id),
          ]);

        if (playerResult.error) throw playerResult.error;
        if (matchResult.error) throw matchResult.error;
        if (statsResult.error) throw statsResult.error;

        if (cancelled) return;

        const loadedPlayers = playerResult.data || [];
        const loadedMatches = matchResult.data || [];
        const loadedStats = statsResult.data || [];

        setPlayers(loadedPlayers);
        setMatches(loadedMatches);
        setStats(loadedStats);

        setSelectedMatchId(loadedMatches[0]?.id || "");
        setReportMatchId(loadedMatches[0]?.id || "");

        setPlayerAId(loadedPlayers[0]?.id || "");
        setPlayerBId(loadedPlayers[1]?.id || "");
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load AI analysis.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [team?.id]);

  // -----------------------------------
  // EXISTING ENGINE CALCULATIONS
  // -----------------------------------

  const analysis = useMemo(
    () => getTeamInsights(players, matches, stats),
    [players, matches, stats]
  );

  const playerAnalysis = useMemo(
    () => getPlayerAnalysis(players, stats),
    [players, stats]
  );

  const playingXI = useMemo(
    () => getBestPlayingXI(players, stats),
    [players, stats]
  );

  const battingOrder = useMemo(
    () => getBattingOrder(players, stats),
    [players, stats]
  );

  // -----------------------------------
  // NEW AI ENGINE CALCULATIONS
  // -----------------------------------

  const matchPerformance = useMemo(
    () => getMatchPerformance(matches, stats),
    [matches, stats]
  );

  const predictions = useMemo(
    () => getPlayerPredictions(players, stats),
    [players, stats]
  );

  const recommendations = useMemo(
    () => getPlayerRecommendations(players, stats),
    [players, stats]
  );

  const teamStrengths = useMemo(
    () => getTeamStrengths(players, matches, stats),
    [players, matches, stats]
  );

  const winningProbability = useMemo(
    () => getWinningProbability(matches),
    [matches]
  );

  const selectedMatch = useMemo(
    () => matches.find((m) => m.id === selectedMatchId),
    [matches, selectedMatchId]
  );

  const reportMatch = useMemo(
    () => matches.find((m) => m.id === reportMatchId),
    [matches, reportMatchId]
  );

  const comparison = useMemo(
    () => comparePlayers(players, stats, playerAId, playerBId),
    [players, stats, playerAId, playerBId]
  );

  const matchReport = useMemo(
    () => generateMatchReport(reportMatch, stats, players),
    [reportMatch, stats, players]
  );

  // -----------------------------------
  // OVERVIEW INSIGHTS
  // -----------------------------------

  const insights = useMemo(() => {
    const result = [];

    if (!analysis.completedMatches) {
      result.push(
        "Complete and record your first match to unlock meaningful performance insights."
      );
    } else {
      result.push(
        `Your team has completed ${analysis.completedMatches} matches and won ${analysis.wins}.`
      );

      result.push(
        `Your team's historical win rate is ${analysis.winRate.toFixed(1)}%.`
      );
    }

    if (analysis.topBatsman?.runs > 0) {
      result.push(
        `${analysis.topBatsman.player_name} is your leading run scorer with ${analysis.topBatsman.runs} runs.`
      );
    }

    if (analysis.topBowler?.wickets > 0) {
      result.push(
        `${analysis.topBowler.player_name} is your leading wicket taker with ${analysis.topBowler.wickets} wickets.`
      );
    }

    if (analysis.totalPlayers < 11) {
      result.push(
        "Add more players to your squad to build a complete playing XI."
      );
    }

    return result;
  }, [analysis]);

  // -----------------------------------
  // TABS
  // -----------------------------------

  const tabs = [
    "Overview",
    "Players",
    "Best XI",
    "Batting Order",
    "Match Analysis",
    "Predictions",
    "Recommendations",
    "Team Strengths",
    "Match Reports",
    "Player Comparison",
    "Winning Probability",
  ];

  if (loading) {
    return (
      <div style={styles.page}>
        <h2>✨ CrickZone AI</h2>
        <p style={styles.muted}>Analyzing your cricket data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.page}>
        <h2>✨ CrickZone AI</h2>
        <div style={styles.card}>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // -----------------------------------
  // DASHBOARD
  // -----------------------------------

  return (
    <div style={styles.page}>
      {/* HEADER */}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "22px",
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: "25px" }}>
            ✨ CrickZone AI
          </h2>
          <p style={styles.muted}>
            Cricket intelligence for {team?.team_name || "Your Team"}
          </p>
        </div>

        <span
          style={{
            background: "rgba(22,163,74,.15)",
            color: "#4ade80",
            padding: "8px 12px",
            borderRadius: "20px",
            fontSize: "12px",
          }}
        >
          ● Free AI Engine
        </span>
      </div>

      {/* NAVIGATION */}

      <div
        style={{
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
          marginBottom: "22px",
        }}
      >
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              ...styles.button,
              ...(activeTab === tab ? styles.activeButton : {}),
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ================================= */}
      {/* OVERVIEW */}
      {/* ================================= */}

      {activeTab === "Overview" && (
        <>
          <div style={styles.grid}>
            <StatCard
              title="Total Matches"
              value={analysis.totalMatches}
              subtitle="Matches recorded"
            />

            <StatCard
              title="Matches Won"
              value={analysis.wins}
              subtitle="Recorded wins"
            />

            <StatCard
              title="Win Rate"
              value={`${analysis.winRate.toFixed(1)}%`}
              subtitle="Completed matches"
            />

            <StatCard
              title="Total Runs"
              value={analysis.totalRuns}
              subtitle="Player runs recorded"
            />

            <StatCard
              title="Total Wickets"
              value={analysis.totalWickets}
              subtitle="Player wickets recorded"
            />

            <StatCard
              title="Squad Players"
              value={analysis.totalPlayers}
              subtitle="Registered players"
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "14px",
              marginTop: "18px",
            }}
          >
            <div style={styles.card}>
              <div style={styles.muted}>🏏 Top Batsman</div>
              <h3>
                {analysis.topBatsman?.player_name || "No data yet"}
              </h3>
              <h2>{analysis.topBatsman?.runs || 0} Runs</h2>
            </div>

            <div style={styles.card}>
              <div style={styles.muted}>🎯 Top Bowler</div>
              <h3>
                {analysis.topBowler?.player_name || "No data yet"}
              </h3>
              <h2>{analysis.topBowler?.wickets || 0} Wickets</h2>
            </div>
          </div>

          <div style={{ ...styles.card, marginTop: "18px" }}>
            <SectionTitle subtitle="Calculated from your team's recorded statistics.">
              ✨ AI Cricket Insights
            </SectionTitle>

            {insights.map((item, index) => (
              <p key={index} style={{ lineHeight: 1.6 }}>
                <span style={{ color: "#60a5fa" }}>✦ </span>
                {item}
              </p>
            ))}
          </div>
        </>
      )}

      {/* ================================= */}
      {/* PLAYERS */}
      {/* ================================= */}

      {activeTab === "Players" && (
        <div style={styles.card}>
          <SectionTitle subtitle="Historical individual player statistics.">
            🏏 Player Performance
          </SectionTitle>

          {playerAnalysis.length === 0 ? (
            <EmptyState>No players found.</EmptyState>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.muted}>
                    {[
                      "Player",
                      "Matches",
                      "Runs",
                      "Wickets",
                      "Strike Rate",
                      "Economy",
                    ].map((h) => (
                      <th key={h} style={{ padding: "12px 8px" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {playerAnalysis.map((p) => (
                    <tr
                      key={p.id}
                      style={{
                        borderTop:
                          "1px solid var(--border-color, #303746)",
                      }}
                    >
                      <td style={{ padding: "13px 8px" }}>
                        {p.player_name}
                      </td>
                      <td>{p.matches}</td>
                      <td>{p.runs}</td>
                      <td>{p.wickets}</td>
                      <td>{p.strikeRate.toFixed(1)}</td>
                      <td>{p.economy.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ================================= */}
      {/* BEST XI */}
      {/* ================================= */}

      {activeTab === "Best XI" && (
        <div style={styles.card}>
          <SectionTitle subtitle="Statistical recommendation based on player roles and recorded performances.">
            🏆 Recommended Playing XI
          </SectionTitle>

          {playingXI.length === 0 ? (
            <EmptyState>No players available.</EmptyState>
          ) : (
            playingXI.map((p, index) => (
              <div key={p.id} style={styles.row}>
                <div>
                  <strong>
                    {index + 1}. {p.player_name}
                  </strong>
                  <div style={styles.muted}>
                    {p.player_role || "Role not specified"}
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <strong>{p.runs} runs</strong>
                  <div style={styles.muted}>
                    {p.wickets} wickets
                  </div>
                </div>
              </div>
            ))
          )}

          <p style={styles.muted}>
            Confirm player availability and fitness before selecting
            the actual XI.
          </p>
        </div>
      )}

      {/* ================================= */}
      {/* BATTING ORDER */}
      {/* ================================= */}

      {activeTab === "Batting Order" && (
        <div style={styles.card}>
          <SectionTitle subtitle="Ranked using historical runs and strike rates.">
            🏏 Suggested Batting Order
          </SectionTitle>

          {battingOrder.length === 0 ? (
            <EmptyState>No player statistics available.</EmptyState>
          ) : (
            battingOrder.map((p, index) => (
              <div key={p.id} style={styles.row}>
                <div>
                  <strong>
                    #{index + 1} {p.player_name}
                  </strong>
                  <div style={styles.muted}>
                    {p.player_role || "Player"}
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <strong>{p.runs} runs</strong>
                  <div style={styles.muted}>
                    SR: {p.strikeRate.toFixed(1)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ================================= */}
      {/* 1. MATCH PERFORMANCE ANALYSIS */}
      {/* ================================= */}

      {activeTab === "Match Analysis" && (
        <div style={styles.card}>
          <SectionTitle subtitle="Analyze recorded performance match by match.">
            📊 Match Performance Analysis
          </SectionTitle>

          {matchPerformance.length === 0 ? (
            <EmptyState>No matches available.</EmptyState>
          ) : (
            matchPerformance.map((match) => (
              <div
                key={match.id}
                style={{
                  ...styles.card,
                  marginBottom: "14px",
                }}
              >
                <h3 style={{ marginTop: 0 }}>
                  {getMatchName(match)}
                </h3>

                <p style={styles.muted}>
                  {formatDate(match.match_date)} ·{" "}
                  {match.status || "Status not recorded"}
                </p>

                <div style={styles.grid}>
                  <StatCard
                    title="Recorded Runs"
                    value={match.runs}
                    subtitle="Player statistics"
                  />

                  <StatCard
                    title="Recorded Wickets"
                    value={match.wickets}
                    subtitle="Player statistics"
                  />

                  <StatCard
                    title="Players"
                    value={match.playerCount}
                    subtitle="With match records"
                  />
                </div>

                <p>
                  <strong>Top Batter: </strong>
                  {match.topBatsman?.player_name ||
                    players.find(
                      (p) => p.id === match.topBatsman?.player_id
                    )?.player_name ||
                    "Not available"}
                  {match.topBatsman
                    ? ` (${match.topBatsman.runs} runs)`
                    : ""}
                </p>

                <p>
                  <strong>Top Bowler: </strong>
                  {players.find(
                    (p) => p.id === match.topBowler?.player_id
                  )?.player_name || "Not available"}
                  {match.topBowler
                    ? ` (${match.topBowler.wickets} wickets)`
                    : ""}
                </p>

                <p style={styles.muted}>
                  {match.recordedStats} player-stat records available.
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* ================================= */}
      {/* 2. PLAYER PREDICTIONS */}
      {/* ================================= */}

      {activeTab === "Predictions" && (
        <div style={styles.card}>
          <SectionTitle subtitle="Estimated future performance using historical averages per recorded match.">
            🔮 Player Performance Predictions
          </SectionTitle>

          {predictions.length === 0 ? (
            <EmptyState>
              Record player match statistics to unlock predictions.
            </EmptyState>
          ) : (
            predictions.map((p) => (
              <div key={p.id} style={styles.row}>
                <div>
                  <strong>{p.player_name}</strong>
                  <div style={styles.muted}>
                    {p.predictionBasis}
                  </div>
                  <div style={styles.muted}>
                    {p.confidence}
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <strong>
                    {p.expectedRuns} expected runs
                  </strong>
                  <div style={styles.muted}>
                    {p.expectedWickets} expected wickets
                  </div>
                </div>
              </div>
            ))
          )}

          <p style={styles.muted}>
            These are historical-average estimates, not guaranteed
            future results. Opponent, pitch, weather and match
            conditions are not included.
          </p>
        </div>
      )}

      {/* ================================= */}
      {/* 3. BATTING & BOWLING RECOMMENDATIONS */}
      {/* ================================= */}

      {activeTab === "Recommendations" && (
        <div>
          <div style={{ ...styles.card, marginBottom: "16px" }}>
            <SectionTitle subtitle="Ranked by recorded batting performance.">
              🏏 Batting Recommendations
            </SectionTitle>

            {recommendations.batting.length === 0 ? (
              <EmptyState>
                No batting records available.
              </EmptyState>
            ) : (
              recommendations.batting.map((p, index) => (
                <div key={p.player} style={styles.row}>
                  <strong>
                    {index + 1}. {p.player}
                  </strong>
                  <span style={styles.muted}>{p.reason}</span>
                </div>
              ))
            )}
          </div>

          <div style={styles.card}>
            <SectionTitle subtitle="Ranked by wickets taken, with economy shown as supporting context.">
              🎯 Bowling Recommendations
            </SectionTitle>

            {recommendations.bowling.length === 0 ? (
              <EmptyState>
                No bowling records available.
              </EmptyState>
            ) : (
              recommendations.bowling.map((p, index) => (
                <div key={p.player} style={styles.row}>
                  <strong>
                    {index + 1}. {p.player}
                  </strong>
                  <span style={styles.muted}>{p.reason}</span>
                </div>
              ))
            )}
          </div>

          <p style={styles.muted}>
            These recommendations use historical statistics and do
            not account for player availability or current match
            conditions.
          </p>
        </div>
      )}

      {/* ================================= */}
      {/* 4. TEAM STRENGTHS & WEAKNESSES */}
      {/* ================================= */}

      {activeTab === "Team Strengths" && (
        <div>
          <div
            style={{
              ...styles.card,
              marginBottom: "16px",
            }}
          >
            <SectionTitle subtitle="Positive indicators from recorded team data.">
              💪 Team Strengths
            </SectionTitle>

            {teamStrengths.strengths.map((item, index) => (
              <p key={index} style={{ lineHeight: 1.7 }}>
                <span style={{ color: "#4ade80" }}>✓ </span>
                {item}
              </p>
            ))}
          </div>

          <div style={styles.card}>
            <SectionTitle subtitle="Areas that may need improvement based on available records.">
              ⚠️ Team Weaknesses
            </SectionTitle>

            {teamStrengths.weaknesses.map((item, index) => (
              <p key={index} style={{ lineHeight: 1.7 }}>
                <span style={{ color: "#fbbf24" }}>✦ </span>
                {item}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* ================================= */}
      {/* 5. AI MATCH REPORTS */}
      {/* ================================= */}

      {activeTab === "Match Reports" && (
        <div style={styles.card}>
          <SectionTitle subtitle="Generate a written report from recorded match statistics.">
            📝 AI Match Reports
          </SectionTitle>

          {matches.length === 0 ? (
            <EmptyState>No matches available.</EmptyState>
          ) : (
            <>
              <label style={styles.muted}>
                Select a match
              </label>

              <select
                style={styles.select}
                value={reportMatchId}
                onChange={(e) => setReportMatchId(e.target.value)}
              >
                {matches.map((match) => (
                  <option key={match.id} value={match.id}>
                    {getMatchName(match)} - {formatDate(match.match_date)}
                  </option>
                ))}
              </select>

              <div
                style={{
                  ...styles.card,
                  marginTop: "18px",
                  whiteSpace: "pre-wrap",
                  lineHeight: 1.8,
                }}
              >
                <h3>Match Report</h3>
                {matchReport}
              </div>

              <button
                style={{
                  ...styles.button,
                  ...styles.activeButton,
                  marginTop: "14px",
                }}
                onClick={() => {
                  if (navigator.clipboard?.writeText) {
                    navigator.clipboard.writeText(matchReport)
                      .catch(() => {
                        window.prompt("Copy your match report:", matchReport);
                      });
                  } else {
                    window.prompt("Copy your match report:", matchReport);
                  }
                }}
              >
                📋 Copy Match Report
              </button>
            </>
          )}
        </div>
      )}

      {/* ================================= */}
      {/* 6. PLAYER COMPARISON */}
      {/* ================================= */}

      {activeTab === "Player Comparison" && (
        <div style={styles.card}>
          <SectionTitle subtitle="Compare two players using their recorded team statistics.">
            ⚔️ Player Comparison
          </SectionTitle>

          {players.length < 2 ? (
            <EmptyState>
              At least two players are required for comparison.
            </EmptyState>
          ) : (
            <>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "14px",
                }}
              >
                <div>
                  <label style={styles.muted}>Player 1</label>
                  <select
                    style={styles.select}
                    value={playerAId}
                    onChange={(e) => setPlayerAId(e.target.value)}
                  >
                    {players.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.player_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={styles.muted}>Player 2</label>
                  <select
                    style={styles.select}
                    value={playerBId}
                    onChange={(e) => setPlayerBId(e.target.value)}
                  >
                    {players.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.player_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {playerAId === playerBId ? (
                <p style={{ color: "#fbbf24", marginTop: "16px" }}>
                  Please select two different players.
                </p>
              ) : comparison.playerA && comparison.playerB ? (
                <div style={{ overflowX: "auto", marginTop: "20px" }}>
                  <table style={styles.table}>
                    <thead>
                      <tr style={styles.muted}>
                        <th style={{ padding: "12px 8px" }}>Statistic</th>
                        <th>{comparison.playerA.player_name}</th>
                        <th>{comparison.playerB.player_name}</th>
                      </tr>
                    </thead>

                    <tbody>
                      {[
                        ["Matches", "matches"],
                        ["Runs", "runs"],
                        ["Balls Faced", "balls"],
                        ["Fours", "fours"],
                        ["Sixes", "sixes"],
                        ["Wickets", "wickets"],
                        ["Strike Rate", "strikeRate"],
                        ["Economy", "economy"],
                        ["Runs Conceded", "runsConceded"],
                      ].map(([label, key]) => (
                        <tr
                          key={key}
                          style={{
                            borderTop:
                              "1px solid var(--border-color, #303746)",
                          }}
                        >
                          <td style={{ padding: "13px 8px" }}>
                            {label}
                          </td>

                          <td>
                            {typeof comparison.playerA[key] === "number"
                              ? comparison.playerA[key].toFixed(
                                  key === "economy" || key === "strikeRate"
                                    ? 2
                                    : 0
                                )
                              : comparison.playerA[key]}
                          </td>

                          <td>
                            {typeof comparison.playerB[key] === "number"
                              ? comparison.playerB[key].toFixed(
                                  key === "economy" || key === "strikeRate"
                                    ? 2
                                    : 0
                                )
                              : comparison.playerB[key]}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p style={styles.muted}>
                  Select two players to compare their performance.
                </p>
              )}
            </>
          )}
        </div>
      )}

      {/* ================================= */}
      {/* 7. WINNING PROBABILITY */}
      {/* ================================= */}

      {activeTab === "Winning Probability" && (
        <div style={styles.card}>
          <SectionTitle subtitle="Historical team win rate, not a live match forecast.">
            🏆 Winning Probability
          </SectionTitle>

          {winningProbability.probability === null ? (
            <EmptyState>
              {winningProbability.message}
            </EmptyState>
          ) : (
            <>
              <div
                style={{
                  fontSize: "42px",
                  fontWeight: 800,
                  color: "#60a5fa",
                  margin: "20px 0 8px",
                }}
              >
                {winningProbability.probability}%
              </div>

              <p style={styles.muted}>
                Historical win-rate baseline
              </p>

              <div
                style={{
                  height: "13px",
                  borderRadius: "20px",
                  background: "#374151",
                  overflow: "hidden",
                  margin: "20px 0",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${winningProbability.probability}%`,
                    background: "#2563eb",
                    borderRadius: "20px",
                  }}
                />
              </div>

              <div style={styles.grid}>
                <StatCard
                  title="Matches Won"
                  value={analysis.wins}
                  subtitle="Recorded wins"
                />

                <StatCard
                  title="Matches Lost"
                  value={analysis.losses}
                  subtitle="Recorded losses"
                />

                <StatCard
                  title="Matches Tied"
                  value={analysis.ties}
                  subtitle="Recorded ties"
                />

                <StatCard
                  title="Completed"
                  value={analysis.completedMatches}
                  subtitle="Completed matches"
                />
              </div>

              <p style={{ ...styles.muted, marginTop: "16px" }}>
                {winningProbability.confidence}. This historical
                percentage is not the probability of winning an
                upcoming or ongoing match.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
