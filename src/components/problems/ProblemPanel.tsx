import React, { useState, useCallback } from 'react';
import { generateProblem, PROBLEM_CATEGORIES } from '../../engine/problems/generator';
import { useCircuitStore } from '../../editor/stores/circuitStore';
import type { ProblemDifficulty, ProblemType, GeneratedProblem } from '../../types';
import { formatForDisplay, parseExpression } from '../../utils/engineering';

export const ProblemPanel: React.FC = () => {
  const [selectedType, setSelectedType] = useState<ProblemType>('voltage_divider');
  const [difficulty, setDifficulty] = useState<ProblemDifficulty>('easy');
  const [currentProblem, setCurrentProblem] = useState<GeneratedProblem | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showSolution, setShowSolution] = useState(false);
  const [results, setResults] = useState<Record<string, 'correct' | 'incorrect' | null>>({});

  const loadCircuit = useCircuitStore(s => s.loadCircuit);

  const handleGenerate = useCallback(() => {
    const problem = generateProblem(selectedType, difficulty);
    setCurrentProblem(problem);
    setAnswers({});
    setShowSolution(false);
    setResults({});
  }, [selectedType, difficulty]);

  const handleLoadCircuit = useCallback(() => {
    if (currentProblem) {
      loadCircuit(currentProblem.circuit);
    }
  }, [currentProblem, loadCircuit]);

  const handleCheckAnswers = useCallback(() => {
    if (!currentProblem) return;
    const newResults: Record<string, 'correct' | 'incorrect' | null> = {};
    for (const q of currentProblem.questions) {
      const userAnswer = parseExpression(answers[q.id] || '');
      if (userAnswer === null || isNaN(userAnswer)) {
        newResults[q.id] = null;
      } else {
        const tolerance = Math.abs(q.answer * q.tolerance / 100);
        newResults[q.id] = Math.abs(userAnswer - q.answer) <= Math.max(tolerance, 1e-10)
          ? 'correct'
          : 'incorrect';
      }
    }
    setResults(newResults);
  }, [currentProblem, answers]);

  return (
    <div className="problem-panel">
      <div className="panel-header">Practice Problems</div>
      <div className="problem-controls">
        <div className="property-row">
          <label>Type</label>
          <select value={selectedType} onChange={e => setSelectedType(e.target.value as ProblemType)}>
            {PROBLEM_CATEGORIES.map(cat => (
              <optgroup key={cat.label} label={cat.label}>
                {cat.problems.map(pt => (
                  <option key={pt.type} value={pt.type}>{pt.label}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div className="property-row">
          <label>Difficulty</label>
          <select value={difficulty} onChange={e => setDifficulty(e.target.value as ProblemDifficulty)}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
        <button className="sim-run-btn" onClick={handleGenerate}>
          Generate Problem
        </button>
      </div>

      {currentProblem && (
        <div className="problem-content">
          <h3 className="problem-title">{currentProblem.title}</h3>
          <p className="problem-desc">{currentProblem.description}</p>

          {currentProblem.circuit.components.length > 0 && (
            <button className="toolbar-btn" onClick={handleLoadCircuit} style={{ margin: '8px 0' }}>
              Load Circuit into Editor
            </button>
          )}

          <div className="problem-questions">
            {currentProblem.questions.map(q => (
              <div key={q.id} className="problem-question">
                <label>{q.text}</label>
                <div className="answer-row">
                  <input
                    type="text"
                    value={answers[q.id] || ''}
                    onChange={e => setAnswers({ ...answers, [q.id]: e.target.value })}
                    placeholder={`Answer in ${q.unit}`}
                    className={results[q.id] === 'correct' ? 'correct' : results[q.id] === 'incorrect' ? 'incorrect' : ''}
                  />
                  <span className="unit-label">{q.unit}</span>
                  {results[q.id] === 'correct' && <span className="check-mark">Correct!</span>}
                  {results[q.id] === 'incorrect' && (
                    <span className="wrong-mark">
                      {showSolution ? `Answer: ${formatForDisplay(q.answer, q.unit)}` : 'Try again'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="problem-actions">
            <button className="sim-run-btn" onClick={handleCheckAnswers}>Check Answers</button>
            <button className="toolbar-btn" onClick={() => setShowSolution(!showSolution)}>
              {showSolution ? 'Hide Solution' : 'Show Solution'}
            </button>
          </div>

          {showSolution && (
            <div className="problem-solution">
              <h4>Solution</h4>
              {currentProblem.hints.map((hint, i) => (
                <p key={i} className="hint">{hint}</p>
              ))}
              <div className="solution-answers">
                {currentProblem.questions.map(q => (
                  <div key={q.id} className="solution-answer">
                    <strong>{q.text}</strong>: {formatForDisplay(q.answer, q.unit)}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
