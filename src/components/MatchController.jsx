"use client";
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { Card, CardHeader, CardContent } from "./UI/Card";
import { Button } from "./UI/Button";
import { Badge } from "./UI/Badge";
import { Input } from "./UI/Input";
import { Switch } from "./UI/Switch";
import {
  Phase,
  HALF_PLAY_SECONDS,
  HALVES,
  HALF_TIME_BREAK_SECONDS,
  TIMEOUT_ALLOWED_SECONDS,
  TIMEOUT_TECHNICAL_THRESHOLD,
  TIMEOUT_DQ_THRESHOLD,
} from "@/utils/constants";
import { fmt, cx } from "@/utils/helpers";

function TeamCard({
  team,
  idx,
  onNameChange,
  onGoal,
  onAdjustScore,
  onEarlyStartFoul,
  onToggleBotOut,
  onCallTimeout,
  timeoutRunning,
  phaseEnded,
}) {
  return (
    <div className="rounded-2xl border bg-white shadow-sm ring-1 ring-black/5 p-5 md:p-6 transition hover:shadow-md">
      {/* Header: Team identity + status */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 shrink-0 rounded-xl bg-slate-900 text-white grid place-items-center font-bold">
            {(team.name?.[0] || "T").toUpperCase()}
          </div>
          <div className="min-w-0">
            <label htmlFor={`team-name-${idx}`} className="sr-only">
              Team name
            </label>
            <Input
              id={`team-name-${idx}`}
              value={team.name}
              onChange={(e) => onNameChange(idx, e.target.value)}
              placeholder="Enter team name"
              className="font-semibold tracking-tight"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {team.disqualified && (
            <Badge className="rounded-full px-2.5 py-1 text-xs bg-rose-600 text-white">
              DQ
            </Badge>
          )}
          {team.isBotOut && (
            <Badge className="rounded-full px-2.5 py-1 text-xs bg-amber-500/15 text-amber-700 border border-amber-300">
              Bot Out
            </Badge>
          )}
          <Badge variant="outline" className="rounded-full px-2.5 py-1 text-xs">
            TO used: {team.timeoutsUsed}/1
          </Badge>
        </div>
      </div>

      {/* Body: Score + Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 items-center">
        {/* Score */}
        <div className="md:col-span-1 order-2 md:order-1">
          <div className="text-6xl md:text-7xl font-extrabold tabular-nums tracking-tight text-slate-900 text-center md:text-left leading-none">
            {team.score}
          </div>
          <div className="mt-1 text-xs text-slate-500 text-center md:text-left">
            Current score
          </div>
        </div>

        {/* Actions */}
        <div className="md:col-span-2 order-1 md:order-2">
          <div className="flex flex-wrap justify-center md:justify-end gap-2">
            <Button
              onClick={() => onGoal(idx)}
              className="rounded-xl px-4 py-2 font-medium shadow-sm"
              title="Add goal"
            >
              <span className="mr-1.5">⚽</span> + Goal
            </Button>

            <Button
              variant="secondary"
              onClick={() => onAdjustScore(idx, -1, "Score adjust")}
              className="rounded-xl px-3 py-2 font-medium"
              title="Decrease score by 1"
            >
              −1
            </Button>

            <Button
              variant="ghost"
              onClick={() => onEarlyStartFoul(idx)}
              className="rounded-xl px-3 py-2 font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50"
              aria-label="Early Start Foul: -1"
              title="Early Start Foul: -1"
            >
              Early Start −1
            </Button>
          </div>
        </div>
      </div>

      {/* Footer: Toggles + Timeout */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t pt-4">
        <div className="flex items-center gap-3">
          <Switch
            checked={team.isBotOut}
            onChange={() => onToggleBotOut(idx)}
            id={`botout-${idx}`}
          />
          <label htmlFor={`botout-${idx}`} className="text-sm text-slate-700">
            Bot Out
          </label>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            disabled={team.timeoutsUsed >= 1 || timeoutRunning || phaseEnded}
            onClick={() => onCallTimeout(idx)}
            className="rounded-xl"
            aria-disabled={team.timeoutsUsed >= 1 || timeoutRunning || phaseEnded}
            title={
              team.timeoutsUsed >= 1
                ? "No timeouts left"
                : timeoutRunning
                ? "Timeout already running"
                : phaseEnded
                ? "Phase ended"
                : "Call timeout"
            }
          >
            ⏱️ Timeout
          </Button>
        </div>
      </div>
    </div>
  );
}

/* =========================
   ClockPanel
   ========================= */
function ClockPanel({
  phase,
  halfIndex,
  halfRemaining,
  htRemaining,
  running,
  toggleClock,
  startMatch,
  beginSecondHalf,
  resetMatch,
  clockDisabled,
  winner,
  teams,
  handlePublish,
}) {
  const phaseLabel =
    phase === Phase.PRE_MATCH
      ? "Pre-match"
      : phase === Phase.FIRST_HALF
      ? "First Half"
      : phase === Phase.SECOND_HALF
      ? "Second Half"
      : phase === Phase.HALF_TIME
      ? "Half-time"
      : "Ended";

  return (
    <div className="rounded-2xl border bg-white shadow-sm ring-1 ring-black/5 p-5 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-base font-semibold">Phase:</span>
          <Badge className="bg-slate-900 text-white">
            {phaseLabel}
            {(phase === Phase.FIRST_HALF || phase === Phase.SECOND_HALF) &&
              ` • Half ${halfIndex + 1}/2`}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={toggleClock}
            disabled={clockDisabled}
            className="rounded-xl"
            title={running ? "Pause clock" : "Start clock"}
          >
            {running ? "Pause" : "Start"}
          </Button>

          {phase === Phase.PRE_MATCH && (
            <Button onClick={startMatch} className="rounded-xl">
              Kick-off
            </Button>
          )}
          {phase === Phase.HALF_TIME && (
            <Button onClick={beginSecondHalf} className="rounded-xl">
              Start 2nd Half
            </Button>
          )}
          <Button variant="secondary" onClick={resetMatch} className="rounded-xl">
            Reset
          </Button>
        </div>
      </div>

      {/* Timers */}
      {(phase === Phase.FIRST_HALF || phase === Phase.SECOND_HALF) && (
        <div className="text-center py-6">
          <div
            className={cx(
              "text-7xl font-black tabular-nums tracking-tight leading-none",
              halfRemaining <= 10 && "text-rose-600"
            )}
          >
            {fmt(halfRemaining)}
          </div>
          <div className="text-sm text-slate-500 mt-2">Half remaining</div>
        </div>
      )}

      {phase === Phase.HALF_TIME && (
        <div className="text-center py-6">
          <div className="text-6xl md:text-7xl font-black tabular-nums tracking-tight leading-none">
            {fmt(Math.max(0, htRemaining))}
          </div>
          <div className="text-sm text-slate-500 mt-2">Half-time interval</div>
        </div>
      )}

      {phase === Phase.ENDED && (
        <div className="text-center py-6">
          <div className="text-3xl font-bold">Full Time</div>
          {winner !== null ? (
            <div className="mt-2 text-lg md:text-xl">
              Winner: <span className="font-semibold">{teams[winner].name}</span>
            </div>
          ) : (
            <div className="mt-2 text-lg md:text-xl">
              Tied — referee decision / tiebreak
            </div>
          )}
          <div className="mt-4">
            <Button onClick={handlePublish} className="rounded-xl">
              Publish Result to Leaderboard
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================
   TimeoutStoppagePanel
   ========================= */
function TimeoutStoppagePanel({
  timeout,
  stoppage,
  teams,
  endTimeout,
  startStoppage,
  endStoppage,
  phaseEnded,
}) {
  const infoItem = (label, value) => (
    <div className="inline-flex items-center gap-1 text-xs text-slate-600">
      <span className="font-medium">{label}:</span>
      <span>{value}</span>
    </div>
  );

  return (
    <div className="rounded-2xl border bg-white shadow-sm ring-1 ring-black/5 p-5 md:p-6">
      {/* Action row */}
      <div className="flex flex-wrap gap-2 items-center justify-center sm:justify-start">
        <Button
          variant="outline"
          onClick={() => startStoppage("OUT_OF_BOUNDS")}
          disabled={stoppage.running || phaseEnded}
          className="rounded-xl"
        >
          Out of Bounds
        </Button>
        <Button
          variant="outline"
          onClick={() => startStoppage("NO_PLAY")}
          disabled={stoppage.running || phaseEnded}
          className="rounded-xl"
        >
          No Play &gt;10s
        </Button>
        <Button
          variant="outline"
          onClick={() => startStoppage("BOTS_STUCK")}
          disabled={stoppage.running || phaseEnded}
          className="rounded-xl"
        >
          Bots Stuck &gt;10s
        </Button>
        <Button
          variant="secondary"
          onClick={endStoppage}
          disabled={!stoppage.running}
          className="rounded-xl"
        >
          Restart
        </Button>
      </div>

      {/* Status panels */}
      {(timeout.running || stoppage.running) && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {timeout.running && (
            <div className="rounded-xl border bg-amber-50/60 p-4">
              <div className="flex items-center justify-between">
                <div className="font-semibold">
                  Timeout — {teams[timeout.forTeam]?.name}
                </div>
                <Badge variant="outline" className="rounded-full text-xs">
                  {infoItem("Allowed", `0:${String(TIMEOUT_ALLOWED_SECONDS).padStart(2, "0")}`)}
                </Badge>
              </div>

              <div
                className={cx(
                  "mt-2 text-4xl font-black tabular-nums leading-none",
                  timeout.elapsed > TIMEOUT_ALLOWED_SECONDS && "text-amber-600",
                  timeout.elapsed >= TIMEOUT_TECHNICAL_THRESHOLD && "text-rose-600"
                )}
              >
                {fmt(timeout.elapsed)}
              </div>

              <div className="mt-1 text-xs text-slate-600 space-x-2">
                {infoItem("Technical at", `0:${TIMEOUT_TECHNICAL_THRESHOLD}`)}
                {infoItem("DQ at", "1:30")}
              </div>

              <div className="mt-3">
                <Button size="sm" onClick={endTimeout} className="rounded-lg">
                  End Timeout
                </Button>
              </div>
            </div>
          )}

          {stoppage.running && (
            <div className="rounded-xl border bg-slate-50 p-4">
              <div className="font-semibold mb-1">
                Stoppage — {stoppage.reason && stoppage.reason.replaceAll("_", " ")}
              </div>
              <div className="text-4xl font-black tabular-nums leading-none">
                {fmt(stoppage.elapsed)}
              </div>
              <div className="text-xs text-slate-600 mt-1">
                Restart when ready. Main clock remains paused.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* =========================
   TechnicalPointsButtons
   ========================= */
function TechnicalPointsButtons({ teams, adjustScore }) {
  return (
    <div className="rounded-2xl border bg-white shadow-sm ring-1 ring-black/5 p-4">
      <div className="text-sm font-medium text-slate-700 mb-3">Technical Points</div>
      <div className="flex gap-2 flex-wrap">
        <Button
          variant="outline"
          onClick={() => adjustScore(0, +1, "Technical Point")}
          className="rounded-xl"
        >
          {teams[0].name}: +1 Technical
        </Button>
        <Button
          variant="outline"
          onClick={() => adjustScore(1, +1, "Technical Point")}
          className="rounded-xl"
        >
          {teams[1].name}: +1 Technical
        </Button>
      </div>
    </div>
  );
}

/* =========================
   MatchLog
   ========================= */
function MatchLog({ log }) {
  return (
    <Card className="rounded-2xl border bg-white shadow-sm ring-1 ring-black/5">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="text-lg font-semibold">Match Log</div>
          <Badge variant="outline" className="rounded-full">
            {log.length} events
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="max-h-[420px] overflow-auto rounded-xl border">
          <ul className="divide-y text-sm">
            {log.map((entry, idx) => (
              <li key={idx} className="p-3 font-mono">{entry}</li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

/* =========================
   MatchController (main)
   ========================= */
export default function MatchController({ onPublishResult }) {
  // State
  const [phase, setPhase] = useState(Phase.PRE_MATCH);
  const [halfIndex, setHalfIndex] = useState(0);
  const [halfRemaining, setHalfRemaining] = useState(HALF_PLAY_SECONDS);
  const [teams, setTeams] = useState([
    { name: "Team A", score: 0, timeoutsUsed: 0, isBotOut: false, disqualified: false },
    { name: "Team B", score: 0, timeoutsUsed: 0, isBotOut: false, disqualified: false },
  ]);
  const [timeout, setTimeoutState] = useState({ running: false, forTeam: null, elapsed: 0 });
  const [stoppage, setStoppage] = useState({ running: false, reason: null, elapsed: 0 });
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState([]);
  const [htRemaining, setHtRemaining] = useState(HALF_TIME_BREAK_SECONDS);

  // Log helper
  const pushLog = useCallback((entry) => {
    setLog((l) => [`${new Date().toLocaleTimeString()} — ${entry}`, ...l]);
  }, []);

  // Adjust score
  const adjustScore = useCallback((teamIdx, delta, reason) => {
    setTeams((ts) => {
      const copy = [...ts];
      const newScore = Math.max(0, (copy[teamIdx].score || 0) + delta);
      copy[teamIdx] = { ...copy[teamIdx], score: newScore };
      return copy;
    });
    if (reason)
      pushLog(
        `${teams[teamIdx].name} ${delta > 0 ? "+" + delta : delta} (${reason})`
      );
  }, [teams, pushLog]);

  const goal = useCallback((teamIdx) => {
    adjustScore(teamIdx, +1, "Goal – ball crossed goal plane");
  }, [adjustScore]);

  const earlyStartFoul = useCallback((teamIdx) => {
    adjustScore(teamIdx, -1, "Early Start Foul");
  }, [adjustScore]);

  const toggleBotOut = useCallback((teamIdx) => {
    setTeams((ts) => {
      const copy = [...ts];
      copy[teamIdx] = { ...copy[teamIdx], isBotOut: !copy[teamIdx].isBotOut };
      return copy;
    });
    pushLog(
      `${teams[teamIdx].name} bot ${
        teams[teamIdx].isBotOut ? "returned" : "declared BOT OUT"
      }`
    );
  }, [teams, pushLog]);

  const callTimeout = useCallback((teamIdx) => {
    if (timeout.running) return;
    if (teams[teamIdx].timeoutsUsed >= 1) return;
    setRunning(false);
    setTimeoutState({ running: true, forTeam: teamIdx, elapsed: 0 });
    setTeams((ts) => {
      const copy = [...ts];
      copy[teamIdx] = {
        ...copy[teamIdx],
        timeoutsUsed: copy[teamIdx].timeoutsUsed + 1,
      };
      return copy;
    });
    pushLog(`${teams[teamIdx].name} called TIMEOUT`);
  }, [timeout.running, teams, pushLog]);

  const endTimeout = useCallback(() => {
    if (!timeout.running) return;
    pushLog(`Timeout ended at ${fmt(timeout.elapsed)}`);
    setTimeoutState({ running: false, forTeam: null, elapsed: 0 });
  }, [timeout, pushLog]);

  const startStoppage = useCallback((reason) => {
    if (stoppage.running) return;
    setRunning(false);
    setStoppage({ running: true, reason, elapsed: 0 });
    const label =
      reason === "OUT_OF_BOUNDS"
        ? "Out of Bounds"
        : reason === "NO_PLAY"
        ? "No Play >10s"
        : "Bots Stuck >10s";
    pushLog(`Stoppage: ${label}`);
  }, [stoppage.running, pushLog]);

  const endStoppage = useCallback(() => {
    if (!stoppage.running) return;
    pushLog(
      `Stoppage ended at ${fmt(
        stoppage.elapsed
      )} — Restart from designated spot`
    );
    setStoppage({ running: false, reason: null, elapsed: 0 });
  }, [stoppage, pushLog]);

  const handleEndHalf = useCallback(() => {
    setPhase((prev) => {
      if (halfIndex === 0) {
        setRunning(false);
        pushLog("End of First Half — Half-time interval begins (1:30)");
        return Phase.HALF_TIME;
      } else {
        setRunning(false);
        pushLog("Full time reached — Match ended");
        return Phase.ENDED;
      }
    });
  }, [halfIndex, pushLog]);

  const startMatch = useCallback(() => {
    if (phase !== Phase.PRE_MATCH) return;
    setPhase(Phase.FIRST_HALF);
    setRunning(true);
    setHalfIndex(0);
    setHalfRemaining(HALF_PLAY_SECONDS);
    pushLog("Match started — First Half");
  }, [phase, pushLog]);

  const beginSecondHalf = useCallback(() => {
    setPhase(Phase.SECOND_HALF);
    setRunning(true);
    setHalfIndex(1);
    setHalfRemaining(HALF_PLAY_SECONDS);
    pushLog("Second Half started");
  }, [pushLog]);

  const toggleClock = useCallback(() => {
    if (phase === Phase.ENDED) return;
    setRunning((r) => !r);
  }, [phase]);

  const resetMatch = useCallback(() => {
    setPhase(Phase.PRE_MATCH);
    setHalfIndex(0);
    setHalfRemaining(HALF_PLAY_SECONDS);
    setTeams([
      { name: "Team A", score: 0, timeoutsUsed: 0, isBotOut: false, disqualified: false },
      { name: "Team B", score: 0, timeoutsUsed: 0, isBotOut: false, disqualified: false },
    ]);
    setTimeoutState({ running: false, forTeam: null, elapsed: 0 });
    setStoppage({ running: false, reason: null, elapsed: 0 });
    setRunning(false);
    setLog([]);
    setHtRemaining(HALF_TIME_BREAK_SECONDS);
  }, []);

  // Totals
  const totalPlayed = useMemo(() => {
    return halfIndex * HALF_PLAY_SECONDS + (HALF_PLAY_SECONDS - halfRemaining);
  }, [halfIndex, halfRemaining]);

  const totalRemaining = HALVES * HALF_PLAY_SECONDS - totalPlayed;

  const winner = useMemo(() => {
    if (phase !== Phase.ENDED) return null;
    if (teams[0].disqualified && !teams[1].disqualified) return 1;
    if (teams[1].disqualified && !teams[0].disqualified) return 0;
    if (teams[0].score > teams[1].score) return 0;
    if (teams[1].score > teams[0].score) return 1;
    return null;
  }, [phase, teams]);

  const handlePublish = useCallback(() => {
    if (phase !== Phase.ENDED) {
      alert("End the match first.");
      return;
    }
    if (onPublishResult) {
      onPublishResult({ teams, winner, log });
    }
  }, [phase, onPublishResult, teams, winner, log]);

  const clockDisabled =
    timeout.running ||
    stoppage.running ||
    phase === Phase.HALF_TIME ||
    phase === Phase.ENDED;


  useEffect(() => {
    if (!running) return;
    if (phase !== Phase.FIRST_HALF && phase !== Phase.SECOND_HALF) return;
    const id = setInterval(() => {
      setHalfRemaining((r) => {
        if (r <= 1) {
          handleEndHalf();
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, phase, handleEndHalf]);

  useEffect(() => {
    if (!timeout.running) return;
    const id = setInterval(() => {
      setTimeoutState((prev) => {
        if (!prev.running) return prev;
        const newElapsed = prev.elapsed + 1;

        // Technical threshold: award +1 to opponent
        if (newElapsed === TIMEOUT_TECHNICAL_THRESHOLD && prev.forTeam !== null) {
          setTeams((ts) => {
            const copy = [...ts];
            const opp = prev.forTeam === 0 ? 1 : 0;
            copy[opp] = { ...copy[opp], score: copy[opp].score + 1 };
            pushLog(
              `Timeout exceeded 0:${TIMEOUT_TECHNICAL_THRESHOLD}. ${copy[opp]?.name} awarded +1 technical point.`
            );
            return copy;
          });
        }

        // Disqualification threshold: mark team DQ and stop timeout
        if (newElapsed >= TIMEOUT_DQ_THRESHOLD && prev.forTeam !== null) {
          setTeams((ts) => {
            const copy = [...ts];
            if (!copy[prev.forTeam].disqualified) {
              copy[prev.forTeam] = {
                ...copy[prev.forTeam],
                disqualified: true,
              };
              pushLog(
                `Timeout reached ${fmt(newElapsed)}. ${copy[prev.forTeam]?.name} DISQUALIFIED for this game.`
              );
            }
            return copy;
          });
          // stop the timeout and reset
          return { running: false, forTeam: null, elapsed: 0 };
        }

        return { ...prev, elapsed: newElapsed };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timeout.running, pushLog]);

  useEffect(() => {
    if (!stoppage.running) return;
    const id = setInterval(
      () => setStoppage((s) => ({ ...s, elapsed: s.elapsed + 1 })),
      1000
    );
    return () => clearInterval(id);
  }, [stoppage.running]);

  // (Timeout threshold checks moved into the timeout interval above to avoid
  // calling setState synchronously within an effect.)

  useEffect(() => {
    if (phase !== Phase.HALF_TIME) return;
    if (htRemaining <= 0) return;
    const id = setInterval(() => setHtRemaining((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [phase, htRemaining]);

  return (
    <div className="bg-linear-to-b from-slate-50 to-white">
      <div className="flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Left: Controls */}
        <div className="flex flex-col grow max-w-4xl space-y-6">
          <Card className="rounded-2xl border bg-white shadow-sm ring-1 ring-black/5">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-gray-900">Match Controller</h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Manage halves, timeouts, stoppages, and log events.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="rounded-full">
                    Played: {fmt(totalPlayed)}
                  </Badge>
                  <Badge variant="outline" className="rounded-full">
                    Remaining: {fmt(totalRemaining)}
                  </Badge>
                  {phase === Phase.ENDED ? (
                    <Badge className="bg-emerald-600 text-white rounded-full">Match Ended</Badge>
                  ) : running ? (
                    <Badge className="bg-blue-600 text-white rounded-full">Running</Badge>
                  ) : (
                    <Badge className="bg-slate-500 text-white rounded-full">Paused</Badge>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Teams Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {teams.map((team, i) => (
                  <TeamCard
                    key={i}
                    idx={i}
                    team={team}
                    onNameChange={(idx, val) =>
                      setTeams((ts) => {
                        const c = [...ts];
                        c[idx] = { ...c[idx], name: val };
                        return c;
                      })
                    }
                    onGoal={goal}
                    onAdjustScore={adjustScore}
                    onEarlyStartFoul={earlyStartFoul}
                    onToggleBotOut={toggleBotOut}
                    onCallTimeout={callTimeout}
                    timeoutRunning={timeout.running}
                    phaseEnded={phase === Phase.ENDED}
                  />
                ))}
              </div>

              {/* Clock + Main Controls */}
              <ClockPanel
                phase={phase}
                halfIndex={halfIndex}
                halfRemaining={halfRemaining}
                htRemaining={htRemaining}
                running={running}
                toggleClock={toggleClock}
                startMatch={startMatch}
                beginSecondHalf={beginSecondHalf}
                resetMatch={resetMatch}
                clockDisabled={clockDisabled}
                winner={winner}
                teams={teams}
                handlePublish={handlePublish}
              />

              {/* Timeout & Stoppage */}
              <TimeoutStoppagePanel
                timeout={timeout}
                stoppage={stoppage}
                teams={teams}
                endTimeout={endTimeout}
                startStoppage={startStoppage}
                endStoppage={endStoppage}
                phaseEnded={phase === Phase.ENDED}
              />

              {/* Technical Points */}
              <TechnicalPointsButtons teams={teams} adjustScore={adjustScore} />
            </CardContent>
          </Card>
        </div>

        {/* Right: Log */}
        <div className="w-full max-w-md">
          <MatchLog log={log} />
        </div>
      </div>
    </div>
  );
}
