import { useCallback, useEffect, useRef, useState } from 'react';
import './App.css';

function randomIntInclusive(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function computeAssignedLabel(currentLabelById, id) {
  if (currentLabelById[id]) return currentLabelById[id];
  const usedLabels = new Set(Object.values(currentLabelById).filter(Boolean));
  if (usedLabels.has('Goblinstein') && usedLabels.has('Graveyard')) return null;
  return usedLabels.has('Goblinstein') ? 'Graveyard' : 'Goblinstein';
}

function App() {
  const [labelById, setLabelById] = useState({
    a: null,
    b: null,
  });
  const [pinnedGoblinId, setPinnedGoblinId] = useState(null);
  const [stage, setStage] = useState('hunt'); // 'hunt' | 'cracking' | 'question'
  const crackTimerRef = useRef(null);
  const buttonsAreaRef = useRef(null);
  const [posById, setPosById] = useState(null);
  const goblinWasPressed = pinnedGoblinId !== null;

  const assignLabel = useCallback((id) => {
    setLabelById((prev) => {
      if (prev[id]) return prev;

      const usedLabels = new Set(Object.values(prev).filter(Boolean));
      if (usedLabels.has('Goblinstein') && usedLabels.has('Graveyard')) return prev;

      const nextLabel = usedLabels.has('Goblinstein') ? 'Graveyard' : 'Goblinstein';
      return { ...prev, [id]: nextLabel };
    });
  }, []);

  useEffect(() => {
    let cancelled = false;

    const placeButtons = () => {
      const el = buttonsAreaRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      if (rect.width < 50 || rect.height < 50) {
        requestAnimationFrame(placeButtons);
        return;
      }

      // Keep in sync with CSS hitbox sizes
      const hitW = 260;
      const hitH = 140;
      const margin = 48;
      const separation = 24;

      const maxX = Math.max(margin, Math.floor(rect.width - hitW - margin));
      const maxY = Math.max(margin, Math.floor(rect.height - hitH - margin));

      const overlaps = (p1, p2) => {
        const left1 = p1.left - separation;
        const top1 = p1.top - separation;
        const right1 = p1.left + hitW + separation;
        const bottom1 = p1.top + hitH + separation;

        const left2 = p2.left;
        const top2 = p2.top;
        const right2 = p2.left + hitW;
        const bottom2 = p2.top + hitH;

        return !(right1 < left2 || right2 < left1 || bottom1 < top2 || bottom2 < top1);
      };

      const a = {
        left: randomIntInclusive(margin, maxX),
        top: randomIntInclusive(margin, maxY),
      };

      let b = null;
      for (let i = 0; i < 80; i += 1) {
        const candidate = {
          left: randomIntInclusive(margin, maxX),
          top: randomIntInclusive(margin, maxY),
        };
        if (!overlaps(a, candidate)) {
          b = candidate;
          break;
        }
      }

      // Fallback: if we can't find a non-overlapping spot, just place it anyway.
      if (!b) {
        b = {
          left: randomIntInclusive(margin, maxX),
          top: randomIntInclusive(margin, maxY),
        };
      }

      if (!cancelled) setPosById({ a, b });
    };

    placeButtons();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (crackTimerRef.current) {
        window.clearTimeout(crackTimerRef.current);
        crackTimerRef.current = null;
      }
    };
  }, []);

  const startCrackTransition = useCallback(() => {
    setStage('cracking');
    if (crackTimerRef.current) window.clearTimeout(crackTimerRef.current);
    crackTimerRef.current = window.setTimeout(() => {
      setStage('question');
    }, 3200);
  }, []);

  const handleButtonClick = useCallback(
    (id, event) => {
      if (stage !== 'hunt') return;
      const label = computeAssignedLabel(labelById, id);
      if (!label) return;

      if (label === 'Goblinstein') {
        assignLabel(id);
        setPinnedGoblinId(id);
        return;
      }

      // "Graveyard" does nothing until Goblinstein has been pressed.
      if (!pinnedGoblinId) {
        // Clicking can leave focus on the button, which would keep it visible.
        // Explicitly blur so it returns to hidden immediately.
        event?.currentTarget?.blur?.();
        return;
      }

      assignLabel(id);
      startCrackTransition();
    },
    [assignLabel, labelById, pinnedGoblinId, stage, startCrackTransition]
  );

  if (stage === 'question') {
    return (
      <div className="Screen Screen--Question">
        <img
          className="FlowersImage"
          src="/flowers.png"
          alt="Flowers"
        />
      </div>
    );
  }

  return (
    <div className="Screen">
      <div className="TopPrompt">Press the buttons</div>
      <div className="ButtonsArea" ref={buttonsAreaRef}>
        {stage === 'cracking' ? (
          <div className="CrackOverlay" aria-hidden="true">
            <svg
              className="CrackSvg"
              viewBox="0 0 1000 1000"
              preserveAspectRatio="none"
            >
              <g className="CrackLines">
                {/* Wave 1: initial fractures */}
                <path
                  className="CrackLine CrackLine--w1"
                  pathLength="1000"
                  d="M520 470 L540 410 L600 360 L650 300 L710 240 L760 160"
                  style={{ '--delay': '0ms', '--dur': '850ms' }}
                />
                <path
                  className="CrackLine CrackLine--w1"
                  pathLength="1000"
                  d="M520 470 L470 430 L420 400 L360 340 L300 280 L230 220 L150 170"
                  style={{ '--delay': '120ms', '--dur': '850ms' }}
                />
                <path
                  className="CrackLine CrackLine--w1"
                  pathLength="1000"
                  d="M520 470 L560 520 L590 580 L620 650 L660 730 L720 820"
                  style={{ '--delay': '220ms', '--dur': '850ms' }}
                />
                <path
                  className="CrackLine CrackLine--w1"
                  pathLength="1000"
                  d="M520 470 L480 520 L450 580 L420 650 L380 740 L320 840"
                  style={{ '--delay': '320ms', '--dur': '850ms' }}
                />
                <path
                  className="CrackLine CrackLine--w1"
                  pathLength="1000"
                  d="M520 470 L585 455 L660 460 L740 450 L830 420"
                  style={{ '--delay': '420ms', '--dur': '850ms' }}
                />
                <path
                  className="CrackLine CrackLine--w1"
                  pathLength="1000"
                  d="M520 470 L455 475 L390 490 L310 520 L240 560 L180 610"
                  style={{ '--delay': '520ms', '--dur': '850ms' }}
                />

                {/* Wave 2: extend to edges + branching */}
                <path
                  className="CrackLine CrackLine--w2"
                  pathLength="1000"
                  d="M520 470 L620 350 L760 220 L880 120 L980 20"
                  style={{ '--delay': '900ms', '--dur': '1050ms' }}
                />
                <path
                  className="CrackLine CrackLine--w2"
                  pathLength="1000"
                  d="M520 470 L420 360 L300 260 L160 170 L40 60"
                  style={{ '--delay': '980ms', '--dur': '1050ms' }}
                />
                <path
                  className="CrackLine CrackLine--w2"
                  pathLength="1000"
                  d="M520 470 L610 590 L710 720 L820 860 L940 980"
                  style={{ '--delay': '1040ms', '--dur': '1050ms' }}
                />
                <path
                  className="CrackLine CrackLine--w2"
                  pathLength="1000"
                  d="M520 470 L430 590 L340 720 L210 860 L80 980"
                  style={{ '--delay': '1110ms', '--dur': '1050ms' }}
                />
                <path
                  className="CrackLine CrackLine--w2"
                  pathLength="1000"
                  d="M520 470 L650 460 L780 430 L920 390 L1000 360"
                  style={{ '--delay': '1180ms', '--dur': '1050ms' }}
                />
                <path
                  className="CrackLine CrackLine--w2"
                  pathLength="1000"
                  d="M520 470 L390 490 L260 540 L120 620 L0 700"
                  style={{ '--delay': '1260ms', '--dur': '1050ms' }}
                />

                {/* Branches off the main cracks */}
                <path
                  className="CrackLine CrackLine--branch"
                  pathLength="1000"
                  d="M760 220 L710 150 L660 90 L610 40"
                  style={{ '--delay': '1300ms', '--dur': '900ms' }}
                />
                <path
                  className="CrackLine CrackLine--branch"
                  pathLength="1000"
                  d="M620 350 L700 340 L790 320 L900 300"
                  style={{ '--delay': '1380ms', '--dur': '900ms' }}
                />
                <path
                  className="CrackLine CrackLine--branch"
                  pathLength="1000"
                  d="M300 260 L260 180 L210 120 L150 70"
                  style={{ '--delay': '1460ms', '--dur': '900ms' }}
                />
                <path
                  className="CrackLine CrackLine--branch"
                  pathLength="1000"
                  d="M430 590 L360 610 L300 650 L230 710 L170 770"
                  style={{ '--delay': '1540ms', '--dur': '900ms' }}
                />
                <path
                  className="CrackLine CrackLine--branch"
                  pathLength="1000"
                  d="M710 720 L760 760 L820 820 L900 900"
                  style={{ '--delay': '1600ms', '--dur': '900ms' }}
                />

                {/* Wave 3: secondary micro-fractures */}
                <path
                  className="CrackLine CrackLine--w3"
                  pathLength="1000"
                  d="M880 120 L920 80 L970 40"
                  style={{ '--delay': '1750ms', '--dur': '800ms' }}
                />
                <path
                  className="CrackLine CrackLine--w3"
                  pathLength="1000"
                  d="M160 170 L120 130 L70 90 L30 50"
                  style={{ '--delay': '1830ms', '--dur': '800ms' }}
                />
                <path
                  className="CrackLine CrackLine--w3"
                  pathLength="1000"
                  d="M920 390 L960 350 L1000 320"
                  style={{ '--delay': '1910ms', '--dur': '800ms' }}
                />
                <path
                  className="CrackLine CrackLine--w3"
                  pathLength="1000"
                  d="M120 620 L70 680 L30 740"
                  style={{ '--delay': '1990ms', '--dur': '800ms' }}
                />
                <path
                  className="CrackLine CrackLine--w3"
                  pathLength="1000"
                  d="M820 860 L860 920 L900 980"
                  style={{ '--delay': '2070ms', '--dur': '800ms' }}
                />
                <path
                  className="CrackLine CrackLine--w3"
                  pathLength="1000"
                  d="M210 860 L180 920 L140 980"
                  style={{ '--delay': '2150ms', '--dur': '800ms' }}
                />
              </g>
            </svg>
          </div>
        ) : null}

        <div
          className="ButtonSpot"
          style={
            posById
              ? {
                  left: `${posById.a.left}px`,
                  top: `${posById.a.top}px`,
                }
              : undefined
          }
          onMouseEnter={() => assignLabel('a')}
        >
          <button
            aria-label="valentine-button-a"
            aria-disabled={labelById.a === 'Graveyard' && !goblinWasPressed}
            className={`ValentineButton ${pinnedGoblinId === 'a' ? 'Pinned' : ''}`}
            type="button"
            onMouseEnter={() => assignLabel('a')}
            onFocus={() => assignLabel('a')}
            onClick={(e) => handleButtonClick('a', e)}
          >
            {labelById.a ?? ''}
          </button>
        </div>

        <div
          className="ButtonSpot"
          style={
            posById
              ? {
                  left: `${posById.b.left}px`,
                  top: `${posById.b.top}px`,
                }
              : undefined
          }
          onMouseEnter={() => assignLabel('b')}
        >
          <button
            aria-label="valentine-button-b"
            aria-disabled={labelById.b === 'Graveyard' && !goblinWasPressed}
            className={`ValentineButton ${pinnedGoblinId === 'b' ? 'Pinned' : ''}`}
            type="button"
            onMouseEnter={() => assignLabel('b')}
            onFocus={() => assignLabel('b')}
            onClick={(e) => handleButtonClick('b', e)}
          >
            {labelById.b ?? ''}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
