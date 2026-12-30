"use client";

import { ExerciseId } from "@/lib/types";

interface FormDiagramProps {
  exerciseId: ExerciseId;
  compact?: boolean;
}

function PowerBlock({ x, y, w = 22, h = 16 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <g>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={3}
        fill="#a3e635"
        fillOpacity={0.22}
        stroke="#a3e635"
        strokeWidth={2}
      />
      <line
        x1={x - w / 2 + 4}
        y1={y}
        x2={x + w / 2 - 4}
        y2={y}
        stroke="#a3e635"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </g>
  );
}

export function FormDiagram({ exerciseId, compact = false }: FormDiagramProps) {
  const heightClass = compact ? "h-24" : "h-44";

  return (
    <div
      className={`relative flex w-full items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/70 p-2 ${heightClass}`}
      aria-label={`Form illustration for ${exerciseId}`}
    >
      <svg
        viewBox="0 0 260 150"
        className="h-full w-full max-w-[300px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Floor line */}
        <line
          x1="24"
          y1="132"
          x2="236"
          y2="132"
          stroke="#3f3f46"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {exerciseId === "rdl-two-leg" && (
          <g>
            {/* Ghost upright position */}
            <g opacity="0.22" strokeDasharray="3 3">
              <circle cx="88" cy="34" r="9" stroke="#a1a1aa" strokeWidth="2" />
              <line x1="88" y1="43" x2="88" y2="86" stroke="#a1a1aa" strokeWidth="4" strokeLinecap="round" />
              <line x1="88" y1="86" x2="88" y2="130" stroke="#a1a1aa" strokeWidth="4" strokeLinecap="round" />
            </g>

            {/* Active hinge position */}
            {/* Hip push-back arrow */}
            <path
              d="M114 78 L86 78"
              stroke="#38bdf8"
              strokeWidth="2.5"
              strokeLinecap="round"
              markerEnd="url(#arrow-blue)"
            />
            {/* Neutral spine cue line */}
            <line
              x1="102"
              y1="67"
              x2="164"
              y2="51"
              stroke="#38bdf8"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            {/* Legs */}
            <line x1="118" y1="80" x2="128" y2="104" stroke="#f4f4f5" strokeWidth="6" strokeLinecap="round" />
            <line x1="128" y1="104" x2="124" y2="130" stroke="#f4f4f5" strokeWidth="6" strokeLinecap="round" />
            {/* Torso */}
            <line x1="118" y1="80" x2="166" y2="62" stroke="#f4f4f5" strokeWidth="7" strokeLinecap="round" />
            {/* Head */}
            <circle cx="178" cy="56" r="10" fill="#18181b" stroke="#f4f4f5" strokeWidth="3" />
            {/* Arms hanging close to shins */}
            <line x1="160" y1="66" x2="152" y2="108" stroke="#d4d4d8" strokeWidth="5" strokeLinecap="round" />
            {/* PowerBlock close to legs */}
            <PowerBlock x={152} y={114} w={24} h={16} />
            {/* Label */}
            <text x="58" y="24" fill="#a1a1aa" fontSize="10" fontWeight="600">
              Hips back · Flat spine
            </text>
          </g>
        )}

        {exerciseId === "rdl-kickstand" && (
          <g>
            {/* Back kickstand leg (lighter opacity) */}
            <line x1="120" y1="78" x2="96" y2="106" stroke="#71717a" strokeWidth="5" strokeLinecap="round" />
            <line x1="96" y1="106" x2="90" y2="129" stroke="#71717a" strokeWidth="5" strokeLinecap="round" />
            <circle cx="90" cy="129" r="3" fill="#38bdf8" />
            {/* Front working leg (80-90% load) */}
            <line x1="120" y1="78" x2="132" y2="104" stroke="#f4f4f5" strokeWidth="6" strokeLinecap="round" />
            <line x1="132" y1="104" x2="128" y2="130" stroke="#f4f4f5" strokeWidth="6" strokeLinecap="round" />
            {/* Torso */}
            <line x1="120" y1="78" x2="168" y2="60" stroke="#f4f4f5" strokeWidth="7" strokeLinecap="round" />
            {/* Head */}
            <circle cx="180" cy="54" r="10" fill="#18181b" stroke="#f4f4f5" strokeWidth="3" />
            {/* Arms */}
            <line x1="162" y1="64" x2="152" y2="106" stroke="#d4d4d8" strokeWidth="5" strokeLinecap="round" />
            <PowerBlock x={152} y={112} w={24} h={16} />
            {/* Load callouts */}
            <text x="58" y="122" fill="#38bdf8" fontSize="9.5" fontWeight="600">
              10–20%
            </text>
            <text x="139" y="128" fill="#a3e635" fontSize="9.5" fontWeight="600">
              80–90%
            </text>
            <text x="48" y="24" fill="#a1a1aa" fontSize="10" fontWeight="600">
              Start LEFT leg · Match reps
            </text>
          </g>
        )}

        {exerciseId === "bent-over-row" && (
          <g>
            {/* Legs */}
            <line x1="110" y1="78" x2="124" y2="104" stroke="#f4f4f5" strokeWidth="6" strokeLinecap="round" />
            <line x1="124" y1="104" x2="118" y2="130" stroke="#f4f4f5" strokeWidth="6" strokeLinecap="round" />
            {/* Torso ~45° */}
            <line x1="110" y1="78" x2="160" y2="52" stroke="#f4f4f5" strokeWidth="7" strokeLinecap="round" />
            {/* Head */}
            <circle cx="171" cy="44" r="10" fill="#18181b" stroke="#f4f4f5" strokeWidth="3" />
            {/* Hanging start arm (ghost) */}
            <line x1="154" y1="56" x2="154" y2="104" stroke="#71717a" strokeWidth="4" strokeDasharray="3 3" strokeLinecap="round" />
            {/* Pulling arrow up & back to hip */}
            <path d="M150 96 L124 78" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" markerEnd="url(#arrow-blue)" />
            {/* Bent arm pulling toward hip */}
            <line x1="154" y1="56" x2="124" y2="50" stroke="#f4f4f5" strokeWidth="5" strokeLinecap="round" />
            <line x1="124" y1="50" x2="120" y2="76" stroke="#f4f4f5" strokeWidth="5" strokeLinecap="round" />
            <PowerBlock x={120} y={82} w={22} h={15} />
            <text x="50" y="24" fill="#a1a1aa" fontSize="10" fontWeight="600">
              Pull elbows toward hips
            </text>
          </g>
        )}

        {exerciseId === "floor-press" && (
          <g>
            {/* Torso lying flat on floor */}
            <line x1="72" y1="122" x2="136" y2="122" stroke="#f4f4f5" strokeWidth="7" strokeLinecap="round" />
            {/* Head */}
            <circle cx="58" cy="118" r="10" fill="#18181b" stroke="#f4f4f5" strokeWidth="3" />
            {/* Bent knees */}
            <line x1="136" y1="122" x2="164" y2="92" stroke="#f4f4f5" strokeWidth="6" strokeLinecap="round" />
            <line x1="164" y1="92" x2="184" y2="129" stroke="#f4f4f5" strokeWidth="6" strokeLinecap="round" />
            {/* Pressed arm */}
            <line x1="86" y1="118" x2="86" y2="58" stroke="#f4f4f5" strokeWidth="5.5" strokeLinecap="round" />
            <PowerBlock x={86} y={48} w={26} h={16} />
            {/* Bottom elbow position ghost */}
            <line x1="86" y1="118" x2="104" y2="126" stroke="#71717a" strokeWidth="4" strokeDasharray="3 3" />
            {/* Press direction arrow */}
            <path d="M114 96 L114 54" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" markerEnd="url(#arrow-blue)" />
            <text x="128" y="42" fill="#a1a1aa" fontSize="10" fontWeight="600">
              Elbows ~45° · Gentle tap
            </text>
          </g>
        )}

        {exerciseId === "overhead-press" && (
          <g>
            {/* Legs */}
            <line x1="120" y1="84" x2="112" y2="130" stroke="#f4f4f5" strokeWidth="6" strokeLinecap="round" />
            <line x1="140" y1="84" x2="148" y2="130" stroke="#f4f4f5" strokeWidth="6" strokeLinecap="round" />
            {/* Torso */}
            <rect x="115" y="48" width="30" height="38" rx="8" fill="#18181b" stroke="#f4f4f5" strokeWidth="3" />
            {/* Head */}
            <circle cx="130" cy="36" r="10" fill="#18181b" stroke="#f4f4f5" strokeWidth="3" />
            {/* Arms straight overhead */}
            <line x1="112" y1="52" x2="106" y2="20" stroke="#f4f4f5" strokeWidth="5" strokeLinecap="round" />
            <line x1="148" y1="52" x2="154" y2="20" stroke="#f4f4f5" strokeWidth="5" strokeLinecap="round" />
            <PowerBlock x={106} y={14} w={22} h={14} />
            <PowerBlock x={154} y={14} w={22} h={14} />
            {/* Ghost shoulder start */}
            <circle cx="96" cy="50" r="4" fill="#71717a" />
            <circle cx="164" cy="50" r="4" fill="#71717a" />
            {/* Up arrows */}
            <path d="M84 54 L84 24" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" markerEnd="url(#arrow-blue)" />
            <path d="M176 54 L176 24" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" markerEnd="url(#arrow-blue)" />
            <text x="20" y="96" fill="#a1a1aa" fontSize="10" fontWeight="600">
              Ribs down
            </text>
            <text x="184" y="96" fill="#a1a1aa" fontSize="10" fontWeight="600">
              Squeeze glutes
            </text>
          </g>
        )}

        {exerciseId === "goblet-squat" && (
          <g>
            {/* Down arrow */}
            <path d="M80 56 L80 96" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" markerEnd="url(#arrow-blue)" />
            {/* Thigh & shin at bottom squat */}
            <line x1="116" y1="98" x2="154" y2="96" stroke="#f4f4f5" strokeWidth="6.5" strokeLinecap="round" />
            <line x1="154" y1="96" x2="146" y2="130" stroke="#f4f4f5" strokeWidth="6.5" strokeLinecap="round" />
            {/* Upright-ish torso */}
            <line x1="116" y1="98" x2="136" y2="50" stroke="#f4f4f5" strokeWidth="7" strokeLinecap="round" />
            {/* Head */}
            <circle cx="141" cy="37" r="10" fill="#18181b" stroke="#f4f4f5" strokeWidth="3" />
            {/* Arms holding single PowerBlock at chest */}
            <line x1="138" y1="54" x2="158" y2="66" stroke="#d4d4d8" strokeWidth="5" strokeLinecap="round" />
            <PowerBlock x={165} y={62} w={20} h={28} />
            <text x="28" y="26" fill="#a1a1aa" fontSize="10" fontWeight="600">
              Chest tall · Heels flat
            </text>
          </g>
        )}

        {exerciseId === "suitcase-carry" && (
          <g>
            {/* Upright spine reference */}
            <line x1="130" y1="16" x2="130" y2="128" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 4" />
            {/* Striding legs */}
            <line x1="126" y1="84" x2="108" y2="130" stroke="#f4f4f5" strokeWidth="6" strokeLinecap="round" />
            <line x1="134" y1="84" x2="154" y2="130" stroke="#f4f4f5" strokeWidth="6" strokeLinecap="round" />
            {/* Torso straight */}
            <rect x="116" y="46" width="28" height="40" rx="8" fill="#18181b" stroke="#f4f4f5" strokeWidth="3" />
            {/* Head */}
            <circle cx="130" cy="34" r="10" fill="#18181b" stroke="#f4f4f5" strokeWidth="3" />
            {/* Weighted arm on left side of diagram */}
            <line x1="112" y1="52" x2="104" y2="92" stroke="#f4f4f5" strokeWidth="5" strokeLinecap="round" />
            <PowerBlock x={102} y={102} w={22} h={18} />
            {/* Free arm slightly out for balance */}
            <line x1="148" y1="52" x2="162" y2="82" stroke="#d4d4d8" strokeWidth="4.5" strokeLinecap="round" />
            {/* Level shoulders cue */}
            <line x1="104" y1="45" x2="156" y2="45" stroke="#a3e635" strokeWidth="2" strokeDasharray="3 3" />
            <text x="166" y="49" fill="#a3e635" fontSize="9.5" fontWeight="600">
              Level shoulders
            </text>
            <text x="20" y="24" fill="#a1a1aa" fontSize="10" fontWeight="600">
              Start LEFT · Don’t lean
            </text>
          </g>
        )}

        <defs>
          <marker
            id="arrow-blue"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="4"
            orient="auto"
          >
            <path d="M0,1 L7,4 L0,7 Z" fill="#38bdf8" />
          </marker>
        </defs>
      </svg>
    </div>
  );
}
