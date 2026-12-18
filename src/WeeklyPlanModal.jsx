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

export default function WeeklyPlanModal({ voice }) {
  const [plan, setPlan] = useState(null);
  const [open, setOpen] = useState(false);
  const [queue, setQueue] = useState([]);
  const [seen, setSeen] = useState(new Set());
  const [feedback, setFeedback] = useState(null);
  const [startedAt, setStartedAt] = useState(Date.now());

  useEffect(() => {
    const code = localStorage.getItem('study-sync-chef');
    if (!code) return;
    let cancelled = false;
    const cacheKey = 'study-plan-chef';
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
      if (cached?.release?.questions?.length) {
        registerDynamicClips(cached.release.audio_manifest);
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
        if (cancelled || !data?.release?.questions?.length) return;
        registerDynamicClips(data.release.audio_manifest);
        try { localStorage.setItem(cacheKey, JSON.stringify(data)); } catch {}
        setPlan(data);
      })
      .catch(() => {});

    return () => { cancelled = true; };
  }, []);

  if (!plan?.release?.questions?.length) return null;

  // Hard audio gate for Primary A: never show audio_required items without a validated clip
  const playableQuestions = plan.release.questions.filter((q) => {
    if (!q.audio_required) return true;
    return hasAudioClip(q.spoken_prompt || q.stem);
  });
  if (!playableQuestions.length) return null;

  function startPlan() {
    unlock();
    const deck = shuffle(playableQuestions).map(prepQuestion);
    setQueue(deck);
    setSeen(new Set());
    setFeedback(null);
    setStartedAt(Date.now());
    setOpen(true);
    if (voice && deck[0]) say(deck[0].spoken_prompt || deck[0].stem);
  }

  const current = queue[0];

  function choose(opt) {
    if (!current || feedback) return;
    const ms = Math.max(100, Date.now() - startedAt);
    const isFirst = !seen.has(current.question_id);
    const ok = opt.id === current.answer_key;
    window.recordFamilyAnswer?.(
      current.concept_ids?.[0] || 'Weekly Plan',
      current.stem,
      ok,
      false,
      !isFirst,
      ms,
      {
        questionId: current.question_id,
        conceptIds: current.concept_ids,
        releaseId: plan.release.release_id,
      },
    );
    sound(ok ? 'ding' : 'oops');
    if (voice) say([ok ? answerVoice.correct : answerVoice.wrong, current.explanation]);
    setFeedback({ ok, text: current.explanation });
  }

  function advance() {
    if (!current) return;
    const nextSeen = new Set(seen);
    nextSeen.add(current.question_id);
    const rest = queue.slice(1);
    if (!feedback?.ok) {
      const offset = 3 + Math.floor(Math.random() * 3);
      const idx = Math.min(offset, rest.length);
      rest.splice(idx, 0, prepQuestion(current));
    }
    setSeen(nextSeen);
    setQueue(rest);
    setFeedback(null);
    setStartedAt(Date.now());
    if (voice && rest[0]) say(rest[0].spoken_prompt || rest[0].stem);
  }

  return (
    <>
      <button type="button" className="gold mastery-launch" onClick={startPlan} style={{ marginTop: 8 }}>
        <strong>Weekly Study Plan</strong>
        <small>{playableQuestions.length} narrated questions · {plan.release.term}</small>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Weekly Study Plan"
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
              <strong>WEEKLY STUDY PLAN</strong>
              <button type="button" onClick={() => setOpen(false)} style={{ minHeight: 44, minWidth: 44, padding: '8px 14px' }}>
                Close
              </button>
            </div>
            {!current ? (
              <p>Weekly Study Plan complete! Great job, Chef Reagan.</p>
            ) : (
              <>
                <p style={{ fontSize: 14, margin: '0 0 8px' }}>{queue.length} remaining</p>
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
                    <p style={{ fontWeight: 700 }}>{feedback.ok ? '✓ Correct!' : 'Let’s try again later.'} {feedback.text}</p>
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
