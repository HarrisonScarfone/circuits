import React, { useCallback, useEffect, useState } from 'react';
import { tutorialSteps } from './tutorialSteps';
import { useCircuitStore } from '../../editor/stores/circuitStore';

interface TutorialOverlayProps {
  onClose: () => void;
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ onClose }) => {
  const [step, setStep] = useState(0);
  const loadCircuit = useCircuitStore(s => s.loadCircuit);

  const current = tutorialSteps[step];

  // Load circuit if step requires it
  useEffect(() => {
    if (current?.circuitToLoad) {
      loadCircuit(current.circuitToLoad);
    }
  }, [step, current, loadCircuit]);

  const advance = useCallback(() => {
    if (step < tutorialSteps.length - 1) {
      setStep(step + 1);
    } else {
      onClose();
    }
  }, [step, onClose]);

  const goBack = useCallback(() => {
    if (step > 0) setStep(step - 1);
  }, [step]);

  if (!current) {
    onClose();
    return null;
  }

  // Find the target element for spotlight
  const targetEl = current.target
    ? document.querySelector(`[data-tutorial="${current.target}"]`)
    : null;
  const targetRect = targetEl?.getBoundingClientRect();

  // Tooltip positioning
  const tooltipStyle = getTooltipStyle(targetRect, current.position);

  return (
    <div className="tutorial-overlay">
      {/* Semi-transparent backdrop with optional spotlight */}
      <div className="tutorial-backdrop" onClick={advance}>
        {targetRect && (
          <svg className="tutorial-spotlight-svg" width="100%" height="100%">
            <defs>
              <mask id="spotlight-mask">
                <rect width="100%" height="100%" fill="white" />
                <rect
                  x={targetRect.left - 6}
                  y={targetRect.top - 6}
                  width={targetRect.width + 12}
                  height={targetRect.height + 12}
                  rx={8}
                  fill="black"
                />
              </mask>
            </defs>
            <rect
              width="100%"
              height="100%"
              fill="rgba(0,0,0,0.5)"
              mask="url(#spotlight-mask)"
            />
          </svg>
        )}
        {!targetRect && (
          <div className="tutorial-backdrop-solid" />
        )}
      </div>

      {/* Tooltip card */}
      <div className="tutorial-tooltip" style={tooltipStyle} onClick={e => e.stopPropagation()}>
        <div className="tutorial-tooltip-header">
          <span className="tutorial-step-indicator">
            {step + 1} of {tutorialSteps.length}
          </span>
          <button className="tutorial-skip-btn" onClick={onClose}>Skip</button>
        </div>
        <h3 className="tutorial-title">{current.title}</h3>
        <p className="tutorial-content">{current.content}</p>
        <div className="tutorial-actions">
          {step > 0 && (
            <button className="tutorial-back-btn" onClick={goBack}>
              Back
            </button>
          )}
          <button className="tutorial-next-btn" onClick={advance}>
            {step < tutorialSteps.length - 1 ? 'Next' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
};

function getTooltipStyle(
  targetRect: DOMRect | undefined | null,
  position?: string,
): React.CSSProperties {
  if (!targetRect) {
    // Center on screen
    return {
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
    };
  }

  const style: React.CSSProperties = { position: 'fixed' };
  const margin = 16;
  const tooltipWidth = 340; // approximate tooltip width
  const tooltipHeight = 200; // approximate tooltip height
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  switch (position) {
    case 'right': {
      let left = targetRect.right + margin;
      let top = targetRect.top + targetRect.height / 2;
      // If tooltip would go off right edge, flip to left
      if (left + tooltipWidth > vw - margin) {
        left = Math.max(margin, targetRect.left - margin - tooltipWidth);
      }
      // Clamp vertical position
      top = Math.max(margin, Math.min(top, vh - tooltipHeight - margin));
      style.top = top;
      style.left = left;
      break;
    }
    case 'left': {
      let left = targetRect.left - margin - tooltipWidth;
      let top = targetRect.top + targetRect.height / 2;
      // If tooltip would go off left edge, flip to right
      if (left < margin) {
        left = targetRect.right + margin;
      }
      // If still off right edge, center it
      if (left + tooltipWidth > vw - margin) {
        left = Math.max(margin, (vw - tooltipWidth) / 2);
      }
      top = Math.max(margin, Math.min(top, vh - tooltipHeight - margin));
      style.top = top;
      style.left = left;
      break;
    }
    case 'top': {
      let top = targetRect.top - margin - tooltipHeight;
      let left = targetRect.left + targetRect.width / 2 - tooltipWidth / 2;
      // If above viewport, flip to bottom
      if (top < margin) {
        top = targetRect.bottom + margin;
      }
      // Clamp horizontal
      left = Math.max(margin, Math.min(left, vw - tooltipWidth - margin));
      style.top = top;
      style.left = left;
      break;
    }
    case 'bottom':
    default: {
      let top = targetRect.bottom + margin;
      let left = targetRect.left + targetRect.width / 2 - tooltipWidth / 2;
      // If below viewport, flip to top
      if (top + tooltipHeight > vh - margin) {
        top = Math.max(margin, targetRect.top - margin - tooltipHeight);
      }
      // Clamp horizontal
      left = Math.max(margin, Math.min(left, vw - tooltipWidth - margin));
      style.top = top;
      style.left = left;
      break;
    }
  }

  return style;
}
