import { useEffect, useRef, memo } from 'react';
import * as Tone from 'tone';
import type { UserHit, TrainingMode } from '../types';
import {
  PIXELS_PER_SECOND,
  PLAYHEAD_X,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  HIT_DISPLAY_DURATION_S,
  ACCURACY_GOOD,
  ACCURACY_OK,
  COLORS
} from '../utils/constants';

interface VisualizerProps {
  leftHand: boolean[];
  rightHand: boolean[];
  totalSteps: number;
  stepsPerBeat: number;
  bpm: number;
  userHits: UserHit[];
  trainingMode: TrainingMode;
  countInRemaining: number | null;
}

interface DrawParams {
  width: number;
  height: number;
  secondsPerStep: number;
  loopDuration: number;
  normalizedTime: number;
}

/**
 * Calculates X position for a given time, handling loop wrap-around.
 */
const getXPosition = (
  time: number,
  normalizedTime: number,
  loopDuration: number
): number => {
  let relativeTime = time - normalizedTime;
  if (relativeTime < -loopDuration / 2) relativeTime += loopDuration;
  if (relativeTime > loopDuration / 2) relativeTime -= loopDuration;
  return PLAYHEAD_X + relativeTime * PIXELS_PER_SECOND;
};

/**
 * Draws vertical grid lines for each step.
 */
const drawGrid = (
  ctx: CanvasRenderingContext2D,
  params: DrawParams,
  totalSteps: number
): void => {
  const { width, height, secondsPerStep, loopDuration, normalizedTime } = params;

  ctx.strokeStyle = COLORS.gridLine;
  ctx.lineWidth = 1;

  for (let i = 0; i < totalSteps; i++) {
    const x = getXPosition(i * secondsPerStep, normalizedTime, loopDuration);
    if (x > 0 && x < width) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
  }
};

/**
 * Draws track background regions.
 */
const drawTrackBackgrounds = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void => {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
  ctx.fillRect(0, 0, width, height / 2);
  ctx.fillRect(0, height / 2, width, height / 2);
};

/**
 * Draws target notes for a single hand pattern.
 */
const drawTargetNotes = (
  ctx: CanvasRenderingContext2D,
  pattern: boolean[],
  color: string,
  yOffset: number,
  params: DrawParams,
  opacity: number = 1
): void => {
  const { width, height, secondsPerStep, loopDuration, normalizedTime } = params;

  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  pattern.forEach((active, i) => {
    if (!active) return;
    const x = getXPosition(i * secondsPerStep, normalizedTime, loopDuration);
    if (x > -50 && x < width + 50) {
      ctx.beginPath();
      ctx.roundRect(x - 12, yOffset + 15, 24, height / 2 - 30, 6);
      ctx.fill();
    }
  });
  ctx.globalAlpha = 1;
};

/**
 * Gets the appropriate color for an accuracy value.
 */
const getAccuracyColor = (accuracy: number): string => {
  if (accuracy > ACCURACY_GOOD) return COLORS.accuracyGood;
  if (accuracy > ACCURACY_OK) return COLORS.accuracyOk;
  return COLORS.accuracyBad;
};

/**
 * Draws user hit markers with accuracy feedback.
 */
const drawUserHits = (
  ctx: CanvasRenderingContext2D,
  hits: UserHit[],
  height: number
): void => {
  const now = performance.now();

  hits.forEach(hit => {
    const timeSinceHit = (now - hit.timestamp) / 1000;
    if (timeSinceHit > HIT_DISPLAY_DURATION_S) return;

    // Visual offset: where they actually hit relative to the playhead
    const x = PLAYHEAD_X - (hit.offset / 1000) * PIXELS_PER_SECOND;

    // Calculate Y with pitch-based jitter for polyphony visibility
    // Middle C (60) is the center of the track
    const pitchOffset = (hit.note - (hit.hand === 'right' ? 72 : 48)) * 2;
    const centerY = hit.hand === 'right' ? height / 4 : height * 0.75;
    const y = centerY - pitchOffset;

    const alpha = 1 - timeSinceHit / HIT_DISPLAY_DURATION_S;
    const color = getAccuracyColor(hit.accuracy);

    ctx.fillStyle = `rgba(${color}, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, 10 + timeSinceHit * 40, 0, Math.PI * 2);
    ctx.fill();

    // Accuracy text
    if (timeSinceHit < 0.5 && hit.accuracy > 0) {
      ctx.font = 'bold 10px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round(hit.accuracy * 100)}%`, x, y + 5);
    }
  });
};

/**
 * Draws the playhead line and label.
 */
const drawPlayhead = (
  ctx: CanvasRenderingContext2D,
  height: number
): void => {
  ctx.strokeStyle = COLORS.playhead;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(PLAYHEAD_X, 0);
  ctx.lineTo(PLAYHEAD_X, height);
  ctx.stroke();
  ctx.setLineDash([]);

  // Playhead label
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.font = '9px Inter';
  ctx.textAlign = 'left';
  ctx.fillText('PLAYHEAD', PLAYHEAD_X + 5, 12);
};

/**
 * Draws the count-in overlay with countdown number.
 */
const drawCountInOverlay = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  countInRemaining: number
): void => {
  // Semi-transparent dark overlay
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(0, 0, width, height);

  // Large countdown number
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 120px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(countInRemaining.toString(), width / 2, height / 2);

  // "Count-in" label
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.font = 'bold 14px Inter, system-ui, sans-serif';
  ctx.fillText('COUNT-IN', width / 2, height / 2 + 70);
};

/**
 * Real-time scrolling visualizer for rhythm practice.
 * Displays target notes and user hit accuracy.
 */
const Visualizer: React.FC<VisualizerProps> = ({
  leftHand,
  rightHand,
  totalSteps,
  stepsPerBeat,
  bpm,
  userHits,
  trainingMode,
  countInRemaining
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  
  // Store the latest props in refs so the animation loop always has current values
  const leftHandRef = useRef(leftHand);
  const rightHandRef = useRef(rightHand);
  const totalStepsRef = useRef(totalSteps);
  const stepsPerBeatRef = useRef(stepsPerBeat);
  const bpmRef = useRef(bpm);
  const userHitsRef = useRef(userHits);
  const trainingModeRef = useRef(trainingMode);
  const countInRemainingRef = useRef(countInRemaining);
  
  // Update refs when props change
  useEffect(() => { leftHandRef.current = leftHand; }, [leftHand]);
  useEffect(() => { rightHandRef.current = rightHand; }, [rightHand]);
  useEffect(() => { totalStepsRef.current = totalSteps; }, [totalSteps]);
  useEffect(() => { stepsPerBeatRef.current = stepsPerBeat; }, [stepsPerBeat]);
  useEffect(() => { bpmRef.current = bpm; }, [bpm]);
  useEffect(() => { userHitsRef.current = userHits; }, [userHits]);
  useEffect(() => { trainingModeRef.current = trainingMode; }, [trainingMode]);
  useEffect(() => { countInRemainingRef.current = countInRemaining; }, [countInRemaining]);

  useEffect(() => {
    const draw = (): void => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { width, height } = canvas;
      // Calculate step duration accounting for subdivisions
      // secondsPerBeat = 60 / bpm, secondsPerStep = secondsPerBeat / stepsPerBeat
      const secondsPerStep = 60 / bpmRef.current / stepsPerBeatRef.current;
      const loopDuration = totalStepsRef.current * secondsPerStep;

      const currentTime = Tone.getTransport().seconds;
      const normalizedTime = currentTime % loopDuration;

      const params: DrawParams = {
        width,
        height,
        secondsPerStep,
        loopDuration,
        normalizedTime
      };

      // Clear canvas
      ctx.fillStyle = COLORS.canvasBackground;
      ctx.fillRect(0, 0, width, height);

      const isCountingIn = countInRemainingRef.current !== null && countInRemainingRef.current > 0;

      // Draw layers
      drawGrid(ctx, params, totalStepsRef.current);
      drawTrackBackgrounds(ctx, width, height);
      
      // Only draw pattern notes when not counting in
      if (!isCountingIn) {
        // Determine opacity based on training mode
        const mode = trainingModeRef.current;
        const rightOpacity = mode === 'left' ? 0.3 : 1;
        const leftOpacity = mode === 'right' ? 0.3 : 1;

        drawTargetNotes(ctx, rightHandRef.current, COLORS.rightHand, 0, params, rightOpacity);
        drawTargetNotes(ctx, leftHandRef.current, COLORS.leftHand, height / 2, params, leftOpacity);
        drawUserHits(ctx, userHitsRef.current, height);
      }
      
      drawPlayhead(ctx, height);

      // Draw count-in overlay on top of everything
      if (isCountingIn) {
        drawCountInOverlay(ctx, width, height, countInRemainingRef.current!);
      }

      requestRef.current = requestAnimationFrame(draw);
    };
    
    requestRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  return (
    <div className="relative w-full h-64 bg-slate-900 rounded-xl overflow-hidden shadow-inner border-2 border-slate-700">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="w-full h-full"
      />
    </div>
  );
};

export default memo(Visualizer);
