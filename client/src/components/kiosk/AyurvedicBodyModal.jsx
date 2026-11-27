import React, { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { X, RotateCcw, Eye, ShieldCheck, Sparkles, Activity } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import AyurvedicBody3D from './AyurvedicBody3D';
import { getBodyMapping, BODY_PART_LABELS } from '../../data/ayurvedicBodyMapping';

export default function AyurvedicBodyModal({ optionId, onClose }) {
  const { t } = useLanguage();
  const controlsRef = useRef();
  const mapping = getBodyMapping(optionId);

  // Quick preset camera views
  const handleResetCamera = () => {
    if (!controlsRef.current) return;
    controlsRef.current.reset();
  };

  const handleSetView = (angle) => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;
    if (angle === 'front') {
      controls.object.position.set(0, 0.6, 2.7);
    } else if (angle === 'back') {
      controls.object.position.set(0, 0.6, -2.7);
    } else if (angle === 'side') {
      controls.object.position.set(2.7, 0.6, 0);
    }
    controls.target.set(0, 0.45, 0);
    controls.update();
  };

  if (!mapping) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-slate-900/95 border border-teal-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-slate-100 animate-in zoom-in-95 duration-150"
      >
        {/* ================= MODAL HEADER ================= */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-teal-500/40"
              style={{ backgroundColor: `${mapping.highlightColor}20` }}
            >
              <Activity className="w-4 h-4" style={{ color: mapping.highlightColor }} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-teal-400 border border-slate-700">
                  {mapping.category}
                </span>
                <span className="text-xs text-slate-400 truncate font-medium">
                  {mapping.sanskritName}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white truncate">
                {mapping.name}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition shrink-0 ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ================= 3D CANVAS VIEWPORT ================= */}
        <div className="relative w-full h-72 sm:h-80 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 select-none touch-none">
          <Canvas
            camera={{ position: [0, 0.6, 2.7], fov: 45 }}
            className="w-full h-full cursor-grab active:cursor-grabbing"
          >
            {/* Lighting */}
            <ambientLight intensity={0.75} />
            <directionalLight position={[3, 5, 4]} intensity={1.3} />
            <directionalLight position={[-3, -2, -2]} intensity={0.4} />
            <pointLight position={[0, 1, 2]} intensity={0.7} color={mapping.highlightColor} />

            {/* 3D Model with Active Highlights */}
            <AyurvedicBody3D activeMapping={mapping} />

            {/* Camera Controls */}
            <OrbitControls
              ref={controlsRef}
              target={[0, 0.45, 0]}
              enablePan={false}
              minDistance={1.5}
              maxDistance={4.5}
              minPolarAngle={Math.PI / 8}
              maxPolarAngle={Math.PI / 1.7}
              dampingFactor={0.08}
            />
          </Canvas>

          {/* Canvas Floating Overlay Controls */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-slate-950/80 backdrop-blur-md px-2 py-1 rounded-xl border border-slate-800 text-xs">
            <button
              type="button"
              onClick={() => handleSetView('front')}
              className="px-2 py-0.5 rounded text-slate-300 hover:text-white hover:bg-slate-800 text-[11px] font-medium transition"
            >
              Front
            </button>
            <button
              type="button"
              onClick={() => handleSetView('back')}
              className="px-2 py-0.5 rounded text-slate-300 hover:text-white hover:bg-slate-800 text-[11px] font-medium transition"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => handleSetView('side')}
              className="px-2 py-0.5 rounded text-slate-300 hover:text-white hover:bg-slate-800 text-[11px] font-medium transition"
            >
              Side
            </button>
            <div className="w-px h-3.5 bg-slate-700 mx-0.5" />
            <button
              type="button"
              onClick={handleResetCamera}
              title="Reset camera view"
              className="p-1 rounded text-slate-300 hover:text-white hover:bg-slate-800 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Touch / Mouse Interaction Hint */}
          <div className="absolute bottom-2 left-3 pointer-events-none text-[11px] text-slate-400/80 bg-slate-950/60 px-2.5 py-0.5 rounded-full border border-slate-800/80 flex items-center gap-1.5">
            <Eye className="w-3 h-3 text-teal-400" />
            <span>{t('dragToRotate') || 'Drag to rotate • Scroll to zoom'}</span>
          </div>
        </div>

        {/* ================= EDUCATIONAL ANATOMICAL DETAILS ================= */}
        <div className="p-4 sm:p-5 space-y-3.5 overflow-y-auto bg-slate-900">
          {/* Main Highlighted System Caption */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-teal-500/30">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider mb-1" style={{ color: mapping.highlightColor }}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('highlightedSystemLabel') || 'Highlighted System'}</span>
            </div>
            <p className="text-sm font-semibold text-white">
              {mapping.regionTitle}
            </p>
            <p className="mt-1 text-xs text-slate-300 leading-relaxed">
              {mapping.description}
            </p>
          </div>

          {/* Active Highlighted Anatomical Tags */}
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Active Anatomical Sites:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {mapping.isWholeBody ? (
                <span className="text-[11px] px-2.5 py-0.5 rounded-md font-medium border bg-teal-950/40 border-teal-500/40 text-teal-300">
                  All Systems & Tissues (Tridoshic Harmony)
                </span>
              ) : (
                mapping.highlightedParts.map((partId) => (
                  <span
                    key={partId}
                    className="text-[11px] px-2.5 py-0.5 rounded-md font-medium border bg-slate-800/70 border-slate-700 text-slate-300"
                  >
                    {BODY_PART_LABELS[partId] || partId}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Medical Disclaimer */}
          <div className="pt-2 border-t border-slate-800 flex items-start gap-2 text-[11px] text-slate-400 italic">
            <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
            <span>
              {t('bodyModelDisclaimer') || 'Illustrative reference only, not a medical diagnosis.'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
