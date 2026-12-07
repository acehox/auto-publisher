'use client';

import { useReducedMotion } from 'motion/react';
import { type RefObject, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useVisibleAnimationFrame } from '@/lib/use-visible-animation-frame';

type Point = readonly [number, number];

/*
 * Units: the origin is the mock-up's centre and the mock-up is 480 wide, its width at 1440px. The
 * SVG box is three mock-ups wide, so the whole network scales with the column it hangs from; nodes
 * past the box draw anyway and the hero clips them.
 */
const VIEW_BOX = { x: -1080, y: -500, width: 1440, height: 900 };
const WINDOW_HALF: Point = [240, 150];
const EDGE_TUCK = 16;

// Where the input sits before it is measured: after the heading at 1440px.
const DEFAULT_INPUT: Point = [-487, -38];
const INPUT_GAP = 40;
// The share of the line box's height that lands on the middle of the lowercase letters.
const LINE_MIDDLE = 0.56;

const UP: Point = [0, -1];
const DOWN: Point = [0, 1];
const RIGHT: Point = [1, 0];

// A delta: stems leave the mock-up's top and bottom and branch, every branch bending right, so both
// halves read as one flow rather than spokes from a centre.
const TOP_SPLIT: Point = [-60, -185];
const TOP_FORK: Point = [95, -250];
const BOTTOM_SPLIT: Point = [-60, 175];
const JUNCTIONS = [TOP_SPLIT, TOP_FORK, BOTTOM_SPLIT];
// How far from a junction its branches still overlap; the outer half fades between the two layers.
const JUNCTION_REACH = 70;
const LINE_OPACITY = 0.16;

// Servers bob like moored boats, each at its own pace so the row never moves in step.
const BOB = 6;
const SWAY = 3;
const BOB_PERIOD_MS = 6000;

// The hero demo's CSS timeline (globals.css, `heroMessage`): the message lands at 0.2s and turns
// "Published" at 4.0s of an 8.5s cycle.
const DEMO_ANIMATION = 'heroMessage';
const CYCLE_MS = 8500;
const MESSAGE_IN_MS = 200;
const PUBLISH_MS = 4000;

const INBOUND_MS = 1200;
const OUTBOUND_BASE_MS = 450;
const OUTBOUND_MS_PER_UNIT = 1.6;
const RETRACT_MS = 260;
const FLASH_MS = 1100;
const PULSE_LENGTH = 90;
const SAMPLES = 96;

const NODE_OPACITY = 0.35;
const NODE_RADIUS = 4;
const NODE_FLASH_GROWTH = 1.5;
const RING_STROKE = 1.5;

/** A cubic's start, two control points and end. */
type Segment = readonly [Point, Point, Point, Point];

/** A path from the mock-up to a node; lengths are measured from the mock-up end. */
type Curve = {
  d: string;
  end: Point;
  points: Point[];
  lengths: number[];
  total: number;
  /** Length at which the curve leaves the mock-up, where a pulse becomes visible. */
  exit: number;
};

// A degenerate cubic is a straight line: control points on the line's own ends.
const line = (from: Point, to: Point): Segment => [from, from, to, to];

const pathData = (segments: Segment[]) =>
  `M${segments[0][0]}${segments.map(([, c1, c2, end]) => `C${c1} ${c2} ${end}`).join('')}`;

/** 1 on the mock-up's edge, below 1 inside it. */
const windowDistance = ([x, y]: Point) =>
  Math.max(Math.abs(x) / WINDOW_HALF[0], Math.abs(y) / WINDOW_HALF[1]);

function buildCurve(segments: Segment[]): Curve {
  const points: Point[] = [];
  const lengths: number[] = [];
  let total = 0;
  let exit = 0;
  for (const [start, c1, c2, end] of segments) {
    // A later segment's first sample is the previous one's last.
    for (let i = points.length ? 1 : 0; i <= SAMPLES; i++) {
      const t = i / SAMPLES;
      const a = (1 - t) ** 3;
      const b = 3 * (1 - t) ** 2 * t;
      const c = 3 * (1 - t) * t ** 2;
      const d = t ** 3;
      const point: Point = [
        a * start[0] + b * c1[0] + c * c2[0] + d * end[0],
        a * start[1] + b * c1[1] + c * c2[1] + d * end[1],
      ];
      const previous = points[points.length - 1];
      if (previous) {
        const step = Math.hypot(point[0] - previous[0], point[1] - previous[1]);
        // Interpolated, since a sample past the edge can be several units out.
        if (!exit && windowDistance(point) > 1) {
          const before = windowDistance(previous);
          exit = total + (step * (1 - before)) / (windowDistance(point) - before);
        }
        total += step;
      }
      points.push(point);
      lengths.push(total);
    }
  }
  // Pulses run a little under the mock-up, so its tilt never opens a gap at the edge.
  exit = Math.max(0, exit - EDGE_TUCK);
  const end = segments[segments.length - 1][3];
  return { d: pathData(segments), end, points, lengths, total, exit };
}

/** Leaves `from` along `leave` and arrives along `arrive`, its handles `tension` of the chord long. */
function bend(from: Point, leave: Point, to: Point, arrive: Point, tension: number): Segment {
  const reach = Math.hypot(to[0] - from[0], to[1] - from[1]) * tension;
  return [
    from,
    [from[0] + leave[0] * reach, from[1] + leave[1] * reach],
    [to[0] - arrive[0] * reach, to[1] - arrive[1] * reach],
    to,
  ];
}

const TOP_STEM = line([TOP_SPLIT[0], 0], TOP_SPLIT);
const BOTTOM_STEM = line([BOTTOM_SPLIT[0], 0], BOTTOM_SPLIT);
const TO_FORK = bend(TOP_SPLIT, UP, TOP_FORK, RIGHT, 0.5);

/** Each server's path from the mock-up; its last segment is the leg that follows the server's bob. */
const ROUTES: Segment[][] = [
  [TOP_STEM, bend(TOP_SPLIT, UP, [40, -345], RIGHT, 0.55)],
  [TOP_STEM, TO_FORK, bend(TOP_FORK, RIGHT, [255, -300], RIGHT, 0.4)],
  [TOP_STEM, TO_FORK, bend(TOP_FORK, RIGHT, [255, -218], RIGHT, 0.4)],
  [BOTTOM_STEM, bend(BOTTOM_SPLIT, DOWN, [110, 252], RIGHT, 0.5)],
  [BOTTOM_STEM, bend(BOTTOM_SPLIT, DOWN, [255, 210], RIGHT, 0.5)],
];
// Routes share their stems and forks, which the static lines draw once.
const SHARED_PATHS = [...new Set(ROUTES.flatMap(route => route.slice(0, -1)))].map(segment =>
  pathData([segment])
);

function drift(index: number, now: number): Point {
  const period = BOB_PERIOD_MS * (1 + ((index * 3) % 5) / 10);
  const angle = (2 * Math.PI * now) / period + index * 2.4;
  return [SWAY * Math.sin(angle * 0.6), BOB * Math.sin(angle)];
}

/** The route with its leg's end, and the handle into it, moved by `offset`. */
function moored(route: Segment[], [dx, dy]: Point): Segment[] {
  const [start, c1, c2, end] = route[route.length - 1];
  const leg: Segment = [start, c1, [c2[0] + dx, c2[1] + dy], [end[0] + dx, end[1] + dy]];
  return [...route.slice(0, -1), leg];
}

const STILL_CURVES = ROUTES.map(route => buildCurve(route));

// Straight into the ring: vertical tangents would end in a hook.
const inputCurve = (end: Point) => buildCurve([line([0, end[1]], end)]);

function pointAt(curve: Curve, length: number): Point {
  const { lengths, points } = curve;
  const i = lengths.findIndex(l => l >= length);
  if (i <= 0) return points[i === 0 ? 0 : points.length - 1];
  const share = (length - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1);
  const [x0, y0] = points[i - 1];
  const [x1, y1] = points[i];
  return [x0 + (x1 - x0) * share, y0 + (y1 - y0) * share];
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

type Pulse = {
  /** Lengths along the curve, measured from the mock-up. */
  from: number;
  to: number;
  headAtMockup: boolean;
  /** 0..1 brightness of the curve's end node. */
  flash: number;
};

const flashAt = (age: number) => (age >= 0 && age < FLASH_MS ? (1 - age / FLASH_MS) ** 2 : 0);

/** One message per cycle, landing as the demo's message appears. */
function inboundPulse(curve: Curve, time: number): Pulse | null {
  const cycle = Math.floor((time + INBOUND_MS - MESSAGE_IN_MS) / CYCLE_MS);
  // The first cycle would start mid-flight on page load.
  if (cycle < 1) return null;
  const elapsed = time - (cycle * CYCLE_MS + MESSAGE_IN_MS - INBOUND_MS);
  const visible = curve.total - curve.exit;
  const head = curve.total - easeInOut(clamp01(elapsed / INBOUND_MS)) * visible;
  const retract = clamp01((elapsed - INBOUND_MS) / RETRACT_MS);
  const tail = Math.min(curve.total, head + PULSE_LENGTH);
  return {
    from: head,
    to: tail + (head - tail) * retract,
    headAtMockup: true,
    flash: flashAt(elapsed),
  };
}

/** Every server at once when the demo's message turns "Published"; nearer servers light first. */
function outboundPulse(curve: Curve, time: number): Pulse | null {
  if (time < PUBLISH_MS) return null;
  const elapsed = (time - PUBLISH_MS) % CYCLE_MS;
  const visible = curve.total - curve.exit;
  const duration = OUTBOUND_BASE_MS + visible * OUTBOUND_MS_PER_UNIT;
  const head = curve.exit + easeOut(clamp01(elapsed / duration)) * visible;
  const retract = clamp01((elapsed - duration) / RETRACT_MS);
  const tail = Math.max(curve.exit, head - PULSE_LENGTH);
  // The ease-out crawls its last few units, so the node lights when the head touches it, not when
  // the easing ends: the inverse of easeOut at NODE_RADIUS short of the end.
  const arrival = duration * (1 - Math.cbrt(NODE_RADIUS / visible));
  return {
    from: tail + (head - tail) * retract,
    to: head,
    headAtMockup: false,
    flash: flashAt(elapsed - arrival),
  };
}

let demoAnimation: Animation | undefined;

/** The demo's own clock, so the bursts stay on its beat however long the page has been open. */
function demoTime(fallback: number) {
  if (demoAnimation?.playState !== 'running') {
    demoAnimation = document
      .getAnimations()
      .find(a => a instanceof CSSAnimation && a.animationName === DEMO_ANIMATION);
  }
  const time = demoAnimation?.currentTime;
  return typeof time === 'number' ? time : fallback;
}

/**
 * Places the input just after `text`, measured because where the heading ends depends on how it
 * wraps and on both columns' widths.
 */
function useInputPoint(
  svgRef: RefObject<SVGSVGElement | null>,
  text: RefObject<HTMLElement | null>
) {
  const [input, setInput] = useState<Point>(DEFAULT_INPUT);

  useEffect(() => {
    const svg = svgRef.current;
    const element = text.current;
    if (!svg || !element) return;

    const measure = () => {
      const lines = element.getClientRects();
      const line = lines[lines.length - 1];
      const matrix = svg.getScreenCTM()?.inverse();
      // Below lg the network is not laid out.
      if (!line || !matrix || !svg.getBoundingClientRect().width) return;
      const { x, y } = new DOMPoint(
        line.right,
        line.top + line.height * LINE_MIDDLE
      ).matrixTransform(matrix);
      setInput(previous => {
        const next: Point = [Math.round(x) + INPUT_GAP, Math.round(y)];
        return next[0] === previous[0] && next[1] === previous[1] ? previous : next;
      });
    };

    measure();
    // The network's column sizes with the hero; the heading's block reflows on its own.
    const observer = new ResizeObserver(measure);
    for (const target of [svg.parentElement, element.parentElement]) {
      if (target) observer.observe(target);
    }
    document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, [svgRef, text]);

  return input;
}

/**
 * A message flows in from the heading, then fans out to every server the channel reaches. Static
 * curves and nodes render on the server; the pulses only exist once the loop runs.
 */
export function HeroNetwork({ source }: { source: RefObject<HTMLElement | null> }) {
  const id = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const pulseRefs = useRef<(SVGPathElement | null)[]>([]);
  const gradientRefs = useRef<(SVGLinearGradientElement | null)[]>([]);
  const nodeRefs = useRef<(SVGCircleElement | null)[]>([]);
  const nodeGroupRefs = useRef<(SVGGElement | null)[]>([]);
  const legRefs = useRef<(SVGPathElement | null)[]>([]);
  const reduceMotion = useReducedMotion();
  const inputPoint = useInputPoint(svgRef, source);
  const input = useMemo(() => inputCurve(inputPoint), [inputPoint]);
  const curves = [input, ...STILL_CURVES];

  useVisibleAnimationFrame(
    svgRef,
    now => {
      const time = demoTime(now);
      const servers = ROUTES.map((route, i) => {
        const offset = drift(i, now);
        const segments = moored(route, offset);
        legRefs.current[i]?.setAttribute('d', pathData(segments.slice(-1)));
        nodeGroupRefs.current[i + 1]?.setAttribute('transform', `translate(${offset})`);
        return buildCurve(segments);
      });

      [input, ...servers].forEach((curve, i) => {
        const inbound = curve === input;
        const pulse = inbound ? inboundPulse(curve, time) : outboundPulse(curve, time);
        const path = pulseRefs.current[i];
        const gradient = gradientRefs.current[i];
        const node = nodeRefs.current[i];
        if (!path || !gradient || !node) return;
        if (!inbound) {
          path.setAttribute('d', curve.d);
          path.setAttribute('pathLength', `${curve.total}`);
        }

        const length = pulse ? pulse.to - pulse.from : 0;
        path.setAttribute('visibility', pulse && length > 0.5 ? 'visible' : 'hidden');
        if (pulse && length > 0.5) {
          path.setAttribute('stroke-dasharray', `${length} ${curve.total}`);
          path.setAttribute('stroke-dashoffset', `${-pulse.from}`);
          const [tail, head] = pulse.headAtMockup
            ? [pointAt(curve, pulse.to), pointAt(curve, pulse.from)]
            : [pointAt(curve, pulse.from), pointAt(curve, pulse.to)];
          gradient.setAttribute('x1', `${tail[0]}`);
          gradient.setAttribute('y1', `${tail[1]}`);
          gradient.setAttribute('x2', `${head[0]}`);
          gradient.setAttribute('y2', `${head[1]}`);
        }

        const flash = pulse?.flash ?? 0;
        node.setAttribute('r', `${NODE_RADIUS + flash * NODE_FLASH_GROWTH}`);
        node.setAttribute(
          inbound ? 'stroke-opacity' : 'fill-opacity',
          `${NODE_OPACITY + (1 - NODE_OPACITY) * flash}`
        );
      });
    },
    reduceMotion === false
  );

  const { x, y, width, height } = VIEW_BOX;
  return (
    <svg
      ref={svgRef}
      aria-hidden
      viewBox={`${x} ${y} ${width} ${height}`}
      className="absolute top-1/2 left-1/2 aspect-[1440/900] w-[300%] max-w-none -translate-x-3/4 -translate-y-[55.556%] overflow-visible"
    >
      <defs>
        {curves.map((curve, i) => (
          <linearGradient
            key={`${curve.end}`}
            ref={el => {
              gradientRefs.current[i] = el;
            }}
            id={`${id}-${i}`}
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" style={{ stopColor: 'var(--color-brand-deep)', stopOpacity: 0 }} />
            <stop offset="0.6" style={{ stopColor: 'var(--color-brand)', stopOpacity: 0.7 }} />
            <stop offset="1" style={{ stopColor: 'var(--color-brand-light)' }} />
          </linearGradient>
        ))}
        <g id={`${id}-lines`}>
          <path d={input.d} />
          {SHARED_PATHS.map(d => (
            <path key={d} d={d} />
          ))}
          {STILL_CURVES.map((curve, i) => (
            <path
              key={`${curve.end}`}
              ref={el => {
                legRefs.current[i] = el;
              }}
              d={pathData(ROUTES[i].slice(-1))}
            />
          ))}
        </g>
        <radialGradient id={`${id}-near`}>
          <stop offset="0.5" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-far`}>
          <stop offset="0.5" stopColor="black" />
          <stop offset="1" stopColor="black" stopOpacity={0} />
        </radialGradient>
        <mask id={`${id}-junctions`}>
          {JUNCTIONS.map(([cx, cy]) => (
            <circle
              key={`${cx},${cy}`}
              cx={cx}
              cy={cy}
              r={JUNCTION_REACH}
              fill={`url(#${id}-near)`}
            />
          ))}
        </mask>
        <mask id={`${id}-elsewhere`}>
          <rect x={x} y={y} width={width} height={height} fill="white" />
          {JUNCTIONS.map(([cx, cy]) => (
            <circle
              key={`${cx},${cy}`}
              cx={cx}
              cy={cy}
              r={JUNCTION_REACH}
              fill={`url(#${id}-far)`}
            />
          ))}
        </mask>
      </defs>
      <g className="fill-none stroke-brand" strokeWidth={1.25}>
        <use href={`#${id}-lines`} mask={`url(#${id}-elsewhere)`} strokeOpacity={LINE_OPACITY} />
        {/* Branches leaving a junction run on top of each other for a while, so translucent strokes
            would darken there; group opacity paints them as one. Crossings further out still add up. */}
        <use href={`#${id}-lines`} mask={`url(#${id}-junctions)`} opacity={LINE_OPACITY} />
      </g>
      <g className="fill-none" strokeWidth={1.5} strokeLinecap="round">
        {curves.map((curve, i) => (
          <path
            key={`${curve.end}`}
            ref={el => {
              pulseRefs.current[i] = el;
            }}
            d={curve.d}
            pathLength={curve.total}
            stroke={`url(#${id}-${i})`}
            visibility="hidden"
          />
        ))}
      </g>
      {curves.map((curve, i) => {
        // The input is a ring, servers are dots.
        const ring = curve === input;
        return (
          <g
            key={`${curve.end}`}
            ref={el => {
              nodeGroupRefs.current[i] = el;
            }}
          >
            {/* Both the node and the curve under it are translucent, so the curve would show through.
                Exactly the node's outer edge: any larger leaves a gap between line and node. */}
            <circle
              cx={curve.end[0]}
              cy={curve.end[1]}
              r={ring ? NODE_RADIUS + RING_STROKE / 2 : NODE_RADIUS}
              className="fill-background"
            />
            <circle
              ref={el => {
                nodeRefs.current[i] = el;
              }}
              cx={curve.end[0]}
              cy={curve.end[1]}
              r={NODE_RADIUS}
              className={ring ? 'fill-background stroke-brand' : 'fill-brand'}
              strokeWidth={ring ? RING_STROKE : undefined}
              strokeOpacity={ring ? NODE_OPACITY : undefined}
              fillOpacity={ring ? undefined : NODE_OPACITY}
            />
          </g>
        );
      })}
    </svg>
  );
}
