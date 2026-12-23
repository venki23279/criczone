
// src/AIAnalysis.jsx

import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase";
import {
  getPlayerAnalysis,
  getTeamInsights,
  getBestPlayingXI,
  getBattingOrder,
} from "./aiEngine";

const styles = {
  page: {
    padding: "20px",
    color: "var(--text-primary, #f5f5f5)",
    width: "100%",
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
    padding: "10px 15px",
    borderRadius: "9px",
    border: "1px solid var(--border-color, #303746)",
    background: "transparent",
    color: "inherit",
    cursor: "pointer",
  },
  activeButton: {
    background: "#2563eb",
    color: "#fff",
    border: "1px solid #2563eb",
  },
};

function StatCard({ title, value, subtitle }) {
  return (
    <div style={styles.card}>
      <div style={styles.muted}>{title}</div>
      <div style={{ fontSize: "27px", fontWeight: 800, margin: "9px 0" }}>
        {value}
      </div>
      <div style={styles.muted}>{subtitle}</div>
    </div>
  );
}

export default function AIAnalysis({ team }) {
  const [players, setPlayers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [stats, setStats] = useState([]);
  const [activeTab, setActiveTab] = useState("Overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

        setPlayers(playerResult.data || []);
        setMatches(matchResult.data || []);
        setStats(statsResult.data || []);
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

  const insights = useMemo(() => {
    const result = [];

    if (!analysis.completedMatches) {
      result.push("Complete and record your first match to unlock meaningful performance insights.");
    } else {
      result.push(
        `Your team has completed ${analysis.completedMatches} matches and won ${analysis.wins}.`
      );

      result.push(
        `Your team's win rate is ${analysis.winRate.toFixed(1)}%.`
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
      result.push("Add more players to your squad to build a complete playing XI.");
    }

    return result;
  }, [analysis]);

  const tabs = [
    "Overview",
    "Players",
    "Best XI",
    "Batting Order",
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
          {error}
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "12px",
        marginBottom: "22px",
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "25px" }}>
            ✨ CrickZone AI
          </h2>
          <p style={styles.muted}>
            Cricket intelligence for {team.team_name}
          </p>
        </div>

        <span style={{
          background: "rgba(22,163,74,.15)",
          color: "#4ade80",
          padding: "8px 12px",
          borderRadius: "20px",
          fontSize: "12px",
        }}>
          ● Free AI Engine
        </span>
      </div>

      <div style={{
        display: "flex",
        gap: "8px",
        flexWrap: "wrap",
        marginBottom: "22px",
      }}>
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
              subtitle="Registered team players"
            />
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "14px",
            marginTop: "18px",
          }}>
            <div style={styles.card}>
              <div style={styles.muted}>🏏 Top Batsman</div>
              <h3>{analysis.topBatsman?.player_name || "No data yet"}</h3>
              <h2>{analysis.topBatsman?.runs || 0} Runs</h2>
            </div>

            <div style={styles.card}>
              <div style={styles.muted}>🎯 Top Bowler</div>
              <h3>{analysis.topBowler?.player_name || "No data yet"}</h3>
              <h2>{analysis.topBowler?.wickets || 0} Wickets</h2>
            </div>
          </div>

          <div style={{ ...styles.card, marginTop: "18px" }}>
            <h3>✨ AI Cricket Insights</h3>
            {insights.map((item, index) => (
              <p key={index} style={{ lineHeight: 1.6 }}>
                <span style={{ color: "#60a5fa" }}>✦ </span>
                {item}
              </p>
            ))}
            <p style={styles.muted}>
              Insights are calculated from recorded statistics, not external AI.
            </p>
          </div>
        </>
      )}

      {activeTab === "Players" && (
        <div style={styles.card}>
          <h3>Player Performance</h3>

          {playerAnalysis.length === 0 ? (
            <p style={styles.muted}>No players found.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: "550px",
                textAlign: "left",
              }}>
                <thead>
                  <tr style={styles.muted}>
                    {["Player", "Matches", "Runs", "Wickets", "Strike Rate", "Economy"].map((h) => (
                      <th key={h} style={{ padding: "12px 8px" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {playerAnalysis.map((p) => (
                    <tr key={p.id} style={{
                      borderTop: "1px solid var(--border-color, #303746)",
                    }}>
                      <td style={{ padding: "13px 8px" }}>{p.player_name}</td>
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

      {activeTab === "Best XI" && (
        <div style={styles.card}>
          <h3>🏆 Recommended Playing XI</h3>
          <p style={styles.muted}>
            Suggested using available player roles and recorded performances.
            This is a statistical recommendation, not a guarantee of the best team.
          </p>

          {playingXI.length === 0 ? (
            <p>No players available.</p>
          ) : (
            playingXI.map((p, index) => (
              <div key={p.id} style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "12px",
                padding: "13px 0",
                borderBottom: "1px solid var(--border-color, #303746)",
              }}>
                <span>
                  <strong>{index + 1}. {p.player_name}</strong>
                  <div style={styles.muted}>
                    {p.player_role || "Role not specified"}
                  </div>
                </span>
                <span style={{ textAlign: "right" }}>
                  <strong>{p.runs} runs</strong>
                  <div style={styles.muted}>{p.wickets} wickets</div>
                </span>
              </div>
            ))
          )}

          <p style={styles.muted}>
            Selection is based on historical statistics. Confirm player availability and fitness before selecting the actual XI.
          </p>
        </div>
      )}

      {activeTab === "Batting Order" && (
        <div style={styles.card}>
          <h3>🏏 Suggested Batting Order</h3>
          <p style={styles.muted}>
            Ranked using recorded runs and strike rates.
          </p>

          {battingOrder.map((p, index) => (
            <div key={p.id} style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "13px 0",
              borderBottom: "1px solid var(--border-color, #303746)",
            }}>
              <div>
                <strong>#{index + 1} {p.player_name}</strong>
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
          ))}

          {battingOrder.length === 0 && (
            <p style={styles.muted}>No player statistics available yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
