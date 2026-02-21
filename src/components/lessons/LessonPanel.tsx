import React, { useCallback, useEffect, useState } from 'react';
import { getLessonById } from '../../engine/lessons/lessonData';
import { useCircuitStore } from '../../editor/stores/circuitStore';

interface LessonPanelProps {
  lessonId: string;
  onBack: () => void;
}

export const LessonPanel: React.FC<LessonPanelProps> = ({ lessonId, onBack }) => {
  const lesson = getLessonById(lessonId);
  const [stepIdx, setStepIdx] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [highlightEl, setHighlightEl] = useState<DOMRect | null>(null);
  const loadCircuit = useCircuitStore(s => s.loadCircuit);

  const step = lesson?.steps[stepIdx];

  // Load circuit when step changes
  useEffect(() => {
    if (step?.circuitToLoad) {
      loadCircuit(step.circuitToLoad);
    }
  }, [stepIdx, step, loadCircuit]);

  // Find highlight element
  useEffect(() => {
    if (step?.highlightTarget) {
      const el = document.querySelector(`[data-tutorial="${step.highlightTarget}"]`);
      if (el) {
        setHighlightEl(el.getBoundingClientRect());
      } else {
        setHighlightEl(null);
      }
    } else {
      setHighlightEl(null);
    }
  }, [stepIdx, step]);

  const advance = useCallback(() => {
    if (!lesson) return;
    setQuizAnswer(null);
    if (stepIdx < lesson.steps.length - 1) {
      setStepIdx(stepIdx + 1);
    } else {
      // Mark lesson as complete
      localStorage.setItem(`lesson-complete-${lessonId}`, '1');
      onBack();
    }
  }, [stepIdx, lesson, lessonId, onBack]);

  const goBack = useCallback(() => {
    setQuizAnswer(null);
    if (stepIdx > 0) setStepIdx(stepIdx - 1);
  }, [stepIdx]);

  if (!lesson) {
    return (
      <div className="panel-empty">
        Lesson not found.
        <button className="lesson-back-link" onClick={onBack}>Back to lessons</button>
      </div>
    );
  }

  if (!step) {
    onBack();
    return null;
  }

  const isLast = stepIdx === lesson.steps.length - 1;
  const canAdvance = step.type !== 'quiz' || quizAnswer === step.quizAnswer;

  return (
    <div className="lesson-panel">
      <div className="lesson-panel-header">
        <button className="lesson-back-btn" onClick={onBack}>&larr; Lessons</button>
        <span className="lesson-progress">{stepIdx + 1} / {lesson.steps.length}</span>
      </div>

      {/* Progress bar */}
      <div className="lesson-progress-bar">
        <div
          className="lesson-progress-fill"
          style={{ width: `${((stepIdx + 1) / lesson.steps.length) * 100}%` }}
        />
      </div>

      <div className="lesson-step-content">
        <h3 className="lesson-step-title">{step.title}</h3>

        {/* Content text — render newlines as paragraphs */}
        <div className="lesson-text">
          {step.content.split('\n\n').map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        {/* Pop text box for highlights */}
        {step.popText && (
          <div className="lesson-pop-text">
            <div className="lesson-pop-arrow" />
            {step.popText}
          </div>
        )}

        {/* Highlight indicator */}
        {step.highlightTarget && (
          <div className="lesson-highlight-hint">
            Look for the highlighted area in the app
          </div>
        )}

        {/* Required action hint */}
        {step.requiredAction && (
          <div className="lesson-action-hint">
            {step.requiredAction}
          </div>
        )}

        {/* Quiz */}
        {step.type === 'quiz' && step.quizOptions && (
          <div className="lesson-quiz">
            {step.quizQuestion && (
              <div className="lesson-quiz-question">{step.quizQuestion}</div>
            )}
            <div className="lesson-quiz-options">
              {step.quizOptions.map((opt, i) => {
                const isSelected = quizAnswer === i;
                const isCorrect = i === step.quizAnswer;
                const showResult = quizAnswer !== null;
                return (
                  <button
                    key={i}
                    className={`lesson-quiz-option ${isSelected ? 'selected' : ''} ${showResult && isCorrect ? 'correct' : ''} ${showResult && isSelected && !isCorrect ? 'incorrect' : ''}`}
                    onClick={() => setQuizAnswer(i)}
                    disabled={quizAnswer !== null}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {quizAnswer !== null && quizAnswer === step.quizAnswer && (
              <div className="lesson-quiz-feedback correct">Correct!</div>
            )}
            {quizAnswer !== null && quizAnswer !== step.quizAnswer && (
              <div className="lesson-quiz-feedback incorrect">
                Not quite — the answer is {step.quizOptions[step.quizAnswer!]}. Try to understand why!
              </div>
            )}
          </div>
        )}

        {/* Circuit loaded indicator */}
        {step.circuitToLoad && (
          <div className="lesson-circuit-loaded">
            Circuit loaded on canvas
          </div>
        )}
      </div>

      <div className="lesson-nav">
        {stepIdx > 0 && (
          <button className="lesson-nav-btn" onClick={goBack}>Back</button>
        )}
        <button
          className="lesson-nav-btn primary"
          onClick={advance}
          disabled={!canAdvance && step.type === 'quiz' && quizAnswer === null}
        >
          {isLast ? 'Complete' : 'Next'}
        </button>
      </div>

      {/* Spotlight overlay for highlights */}
      {highlightEl && (
        <div className="lesson-spotlight-overlay">
          <svg width="100%" height="100%" style={{ position: 'fixed', top: 0, left: 0, pointerEvents: 'none', zIndex: 9999 }}>
            <defs>
              <mask id="lesson-spotlight-mask">
                <rect width="100%" height="100%" fill="white" />
                <rect
                  x={highlightEl.left - 4}
                  y={highlightEl.top - 4}
                  width={highlightEl.width + 8}
                  height={highlightEl.height + 8}
                  rx={6}
                  fill="black"
                />
              </mask>
            </defs>
            <rect
              width="100%"
              height="100%"
              fill="rgba(0,0,0,0.2)"
              mask="url(#lesson-spotlight-mask)"
            />
          </svg>
        </div>
      )}
    </div>
  );
};
