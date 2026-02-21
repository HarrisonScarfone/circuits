import React, { useState } from 'react';
import { lessons } from '../../engine/lessons/lessonData';

interface LessonListPanelProps {
  onSelectLesson: (id: string) => void;
}

const DOMAIN_TABS = [
  { key: 'analog' as const, label: 'Analog' },
  { key: 'digital' as const, label: 'Digital' },
  { key: 'controls' as const, label: 'Controls' },
] as const;

type DomainKey = typeof DOMAIN_TABS[number]['key'];

export const LessonListPanel: React.FC<LessonListPanelProps> = ({ onSelectLesson }) => {
  const [activeDomain, setActiveDomain] = useState<DomainKey>('analog');

  const filtered = lessons.filter(l => (l.domain ?? 'analog') === activeDomain);

  return (
    <div className="lesson-list-panel">
      <div className="panel-header">Learn</div>

      {/* Domain tabs */}
      <div className="lesson-domain-tabs">
        {DOMAIN_TABS.map(tab => (
          <button
            key={tab.key}
            className={`lesson-domain-tab ${activeDomain === tab.key ? 'active' : ''}`}
            onClick={() => setActiveDomain(tab.key)}
          >
            {tab.label}
            <span className="lesson-domain-count">
              {lessons.filter(l => (l.domain ?? 'analog') === tab.key).length}
            </span>
          </button>
        ))}
      </div>

      <div className="lesson-list">
        {filtered.length === 0 ? (
          <div className="lesson-empty-state">
            No lessons yet for {activeDomain}. Coming soon!
          </div>
        ) : (
          filtered.map((lesson, idx) => {
            const completed = localStorage.getItem(`lesson-complete-${lesson.id}`);
            return (
              <div
                key={lesson.id}
                className={`lesson-card ${completed ? 'completed' : ''}`}
                onClick={() => onSelectLesson(lesson.id)}
              >
                <div className="lesson-card-header">
                  <span className="lesson-number">{idx + 1}</span>
                  <span className="lesson-title">{lesson.title}</span>
                  {completed && <span className="lesson-badge">Done</span>}
                </div>
                <div className="lesson-desc">{lesson.description}</div>
                <div className="lesson-meta">{lesson.estimatedMinutes} min</div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
