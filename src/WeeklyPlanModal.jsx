import React, { useEffect, useState } from 'react';
import { answerVoice, hasAudioClip, registerDynamicClips, say, sound, unlock } from './engine/AudioEngine';

const API_BASE = 'https://mcnew-learning-backend-874241263219.us-east1.run.app';

function shuffle(items) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function prepQuestion(q) {
  if (!q || !Array.isArray(q.options) || q.order_dependent) return q;
  return { ...q, options: shuffle(q.options) };
}

function filterPlayable(questions) {
  if (!Array.isArray(questions)) return [];
  // Hard audio gate for Primary A: never show audio_required items without a validated clip
  return questions.filter((q) => {
    if (!q.audio_required) return true;
    return hasAudioClip(q.spoken_prompt || q.stem);
  });
}

function formatUnlockCountdown(nextUnlockAt) {
  if (!nextUnlockAt) return 'Locked (2-week cycle)';
  const diffMs = new Date(nextUnlockAt).getTime() - Date.now();
  if (diffMs <= 0) return 'Ready now';
  const days = Math.ceil(diffMs / (24 * 60 * 60 * 1000));
  return `Unlocks in ${days} day${days === 1 ? '' : 's'}`;
}

export default function WeeklyPlanModal({ voice }) {
  const [plan, setPlan] = useState(null);
  const [mode, setMode] = useState('fresh');
  const [open, setOpen] = useState(false);
  const [queue, setQueue] = useState([]);
  const [deckSize, setDeckSize] = useState(0);
  const [seen, setSeen] = useState(new Set());
  const [firstTryCorrect, setFirstTryCorrect] = useState(new Set());
  const [feedback, setFeedback] = useState(null);
  const [startedAt, setStartedAt] = useState(Date.now());
  const [examResult, setExamResult] = useState(null);
  const [submittingExam, setSubmittingExam] = useState(false);

  useEffect(() => {
    const code = localStorage.getItem('study-sync-chef');
    if (!code) return;
    let cancelled = false;
    const cacheKey = 'study-plan-chef';
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
      if (cached?.release?.questions?.length || cached?.cumulativeExam?.questions?.length) {
        registerDynamicClips(cached.release?.audio_manifest);
        registerDynamicClips(cached.cumulativeExam?.audio_manifest);
        setPlan(cached);
      }
    } catch {}

    fetch(`${API_BASE}/api/plan?game=chef`, {
      method: 'GET',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      headers: { 'X-Study-Token': code },
      signal: AbortSignal.timeout(8000),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (cancelled || (!data?.release?.questions?.length && !data?.cumulativeExam?.questions?.length)) return;
        registerDynamicClips(data.release?.audio_manifest);
        registerDynamicClips(data.cumulativeExam?.audio_manifest);
        try { localStorage.setItem(cacheKey, JSON.stringify(data)); } catch {}
        setPlan(data);
      })
      .catch(() => {});

    return () => { cancelled = true; };
  }, []);

  const playableFresh = filterPlayable(plan?.release?.questions);
  const playableCum = filterPlayable(plan?.cumulativeExam?.questions);
  if (!playableFresh.length && !plan?.cumulativeExam) return null;

  const cumUnlocked = Boolean(plan?.cumulativeExam?.unlocked && playableCum.length);

  function startSession(nextMode) {
    const isCum = nextMode === 'cumulative';
    const source = isCum ? playableCum : playableFresh;
    if (!source.length) return;
    unlock();
    const deck = shuffle(source).map(prepQuestion);
    setMode(nextMode);
    setQueue(deck);
    setDeckSize(deck.length);
    setSeen(new Set());
    setFirstTryCorrect(new Set());
    setFeedback(null);
    setExamResult(null);
    setSubmittingExam(false);
    setStartedAt(Date.now());
    setOpen(true);
    if (voice && deck[0]) say(deck[0].spoken_prompt || deck[0].stem);
  }

  const current = queue[0];
  const isCum = mode === 'cumulative';

  function choose(opt) {
    if (!current || feedback) return;
    const ms = Math.max(100, Date.now() - startedAt);
    const isFirst = !seen.has(current.question_id);
    const ok = opt.id === current.answer_key;
    if (isFirst && ok) {
      setFirstTryCorrect((prev) => {
        const next = new Set(prev);
        next.add(current.question_id);
        return next;
      });
    }
    window.recordFamilyAnswer?.(
      current.concept_ids?.[0] || (isCum ? 'Cumulative Exam' : 'Fresh Material'),
      current.stem,
      ok,
      false,
      !isFirst,
      ms,
      {
        questionId: current.question_id,
        conceptIds: current.concept_ids,
        releaseId: isCum ? plan?.cumulativeExam?.cycleId : plan?.release?.release_id,
      },
    );
    sound(ok ? 'ding' : 'oops');
    if (voice) say([ok ? answerVoice.correct : answerVoice.wrong, current.explanation]);
    setFeedback({ ok, text: current.explanation });
  }

  async function finishCumulative(correctCount) {
    const code = localStorage.getItem('study-sync-chef');
    if (!code || !plan?.cumulativeExam?.cycleId) return;
    setSubmittingExam(true);
    try {
      const r = await fetch(`${API_BASE}/api/plan/cumulative-complete`, {
        method: 'POST',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        headers: {
          'Content-Type': 'application/json',
          'X-Study-Token': code,
        },
        body: JSON.stringify({
          game: 'chef',
          cycleId: plan.cumulativeExam.cycleId,
          questionIds: playableCum.map((q) => q.question_id),
          correctCount,
          totalCount: playableCum.length,
        }),
      });
      const res = await r.json().catch(() => ({ ok: false }));
      setExamResult(res);
      if (res?.ok) {
        setPlan((prev) => (prev ? {
          ...prev,
          cumulativeExam: {
            ...prev.cumulativeExam,
            xpAwarded: Math.max(prev.cumulativeExam?.xpAwarded || 0, res.totalCycleXp || 0),
          },
        } : prev));
      }
    } catch {
      setExamResult({ ok: false, error: 'Saved locally; sync failed.' });
    } finally {
      setSubmittingExam(false);
    }
  }

  function advance() {
    if (!current) return;
    const nextSeen = new Set(seen);
    nextSeen.add(current.question_id);
    const rest = queue.slice(1);
    if (!isCum && !feedback?.ok) {
      const offset = 3 + Math.floor(Math.random() * 3);
      const idx = Math.min(offset, rest.length);
      rest.splice(idx, 0, prepQuestion(current));
    }
    setSeen(nextSeen);
    setQueue(rest);
    setFeedback(null);
    setStartedAt(Date.now());
    if (isCum && rest.length === 0) {
      finishCumulative(firstTryCorrect.size);
    } else if (voice && rest[0]) {
      say(rest[0].spoken_prompt || rest[0].stem);
    }
  }

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 8, marginTop: 8, width: '100%' }}>
        <button
          type="button"
          className="gold mastery-launch"
          disabled={!playableFresh.length}
          onClick={() => startSession('fresh')}
          style={{ minHeight: 48, opacity: playableFresh.length ? 1 : 0.55 }}
        >
          <strong>✦ Fresh Material</strong>
          <small>{playableFresh.length ? `${playableFresh.length} narrated · ${plan.release.term}` : 'No active release'}</small>
        </button>

        <button
          type="button"
          className="gold mastery-launch"
          disabled={!cumUnlocked}
          onClick={() => startSession('cumulative')}
          style={{ minHeight: 48, opacity: cumUnlocked ? 1 : 0.6 }}
        >
          <strong>★ Cumulative Review Exam</strong>
          <small>
            {cumUnlocked
              ? `${playableCum.length} questions · 400/300/200 XP${plan.cumulativeExam.xpAwarded ? ` (Earned ${plan.cumulativeExam.xpAwarded})` : ''}`
              : `${formatUnlockCountdown(plan?.cumulativeExam?.nextUnlockAt)} · Up to 400 XP`}
          </small>
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isCum ? 'Cumulative Review Exam' : 'Fresh Material'}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(10,16,28,0.82)',
            display: 'grid', placeItems: 'center', padding: 16, overflowY: 'auto',
          }}
        >
          <div style={{
            width: 'min(100%, 520px)', background: '#fff9ef', color: '#1b2a34',
            borderRadius: 18, padding: 20, border: '3px solid #d4a64a',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong>{isCum ? '★ CUMULATIVE REVIEW EXAM' : '✦ FRESH MATERIAL'}</strong>
              <button type="button" onClick={() => setOpen(false)} style={{ minHeight: 44, minWidth: 44, padding: '8px 14px' }}>
                Close
              </button>
            </div>
            {!current ? (
              isCum ? (
                <div>
                  <p>
                    Exam complete! Score: {firstTryCorrect.size}/{deckSize} (
                    {deckSize ? Math.round((firstTryCorrect.size / deckSize) * 100) : 0}%).
                  </p>
                  <p style={{ fontWeight: 700, color: '#996515' }}>
                    {submittingExam
                      ? 'Recording XP reward…'
                      : examResult?.ok
                        ? examResult.deltaXp > 0
                          ? `+${examResult.deltaXp} XP awarded! (Cycle total: ${examResult.totalCycleXp} XP)`
                          : `Cycle XP: ${examResult.totalCycleXp || 0} XP (400 XP @ 100% · 300 XP @ 90% · 200 XP @ 85%)`
                        : examResult?.error || '400 XP @ 100% · 300 XP @ 90% · 200 XP @ 85%'}
                  </p>
                </div>
              ) : (
                <p>Fresh Material complete! Great job, Chef Reagan.</p>
              )
            ) : (
              <>
                <p style={{ fontSize: 14, margin: '0 0 8px' }}>
                  {queue.length} remaining{isCum ? ' · 400 XP @ 100% · 300 XP @ 90% · 200 XP @ 85%' : ''}
                </p>
                <h3 style={{ margin: '0 0 12px' }}>{current.stem}</h3>
                {voice && (
                  <button
                    type="button"
                    className="listen"
                    onClick={() => say(current.spoken_prompt || current.stem)}
                    style={{ minHeight: 44, marginBottom: 12 }}
                  >
                    🔊 Hear question
                  </button>
                )}
                <div style={{ display: 'grid', gap: 10 }}>
                  {current.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => choose(opt)}
                      style={{ minHeight: 48, padding: '12px 14px', textAlign: 'left', borderRadius: 12 }}
                    >
                      {opt.text}
                    </button>
                  ))}
                </div>
                {feedback && (
                  <div style={{ marginTop: 14 }}>
                    <p style={{ fontWeight: 700 }}>
                      {feedback.ok ? '✓ Correct!' : isCum ? '✗ Incorrect.' : 'Let’s try again later.'} {feedback.text}
                    </p>
                    <button type="button" className="gold" onClick={advance} style={{ minHeight: 44, width: '100%' }}>
                      Next →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
