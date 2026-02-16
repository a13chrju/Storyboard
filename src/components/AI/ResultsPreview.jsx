import { motion } from 'motion/react';
import { CheckCircle2, Download, Edit, Share2, ArrowRight, FileText, Film } from 'lucide-react';

export function ResultsPreview({ onReset }) {
  const mockResults = {
    totalFrames: 24,
    scenes: 8,
    characters: 4,
    duration: '3m 45s'
  };

  const mockFrames = [
    { id: 1, title: 'Opening Scene', scene: 'INT. COFFEE SHOP - DAY' },
    { id: 2, title: 'Character Introduction', scene: 'INT. COFFEE SHOP - DAY' },
    { id: 3, title: 'Conversation', scene: 'INT. COFFEE SHOP - DAY' },
    { id: 4, title: 'Transition', scene: 'EXT. STREET - DAY' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-5xl mx-auto"
    >
      {/* Success Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-2xl mb-6">
          <CheckCircle2 className="w-10 h-10 text-green-400" />
        </div>
        <h3 className="text-3xl text-white mb-3">
          Conversion Complete!
        </h3>
        <p className="text-slate-400">
          Your script has been successfully converted into storyboard frames
        </p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Frames', value: mockResults.totalFrames, icon: Film },
          { label: 'Scenes', value: mockResults.scenes, icon: FileText },
          { label: 'Characters', value: mockResults.characters, icon: '👥' },
          { label: 'Duration', value: mockResults.duration, icon: '⏱️' }
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 text-center"
          >
            <div className="text-3xl mb-2">
              {typeof stat.icon === 'string' ? stat.icon : <stat.icon className="w-8 h-8 text-blue-400 mx-auto" />}
            </div>
            <div className="text-2xl text-white mb-1">{stat.value}</div>
            <div className="text-sm text-slate-400">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Preview Cards */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h4 className="text-xl text-white">Preview Frames</h4>
          <button className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
            View All
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          {mockFrames.map((frame, index) => (
            <motion.div
              key={frame.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 hover:border-blue-500/50 transition-all cursor-pointer group"
            >
              <div className="aspect-video bg-gradient-to-br from-slate-700 to-slate-800 rounded-lg mb-3 flex items-center justify-center group-hover:from-blue-900/20 group-hover:to-purple-900/20 transition-all">
                <Film className="w-8 h-8 text-slate-600 group-hover:text-blue-400 transition-colors" />
              </div>
              <div className="text-sm text-white mb-1">Frame {frame.id}: {frame.title}</div>
              <div className="text-xs text-slate-400">{frame.scene}</div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="flex items-center justify-center gap-2 text-sm text-slate-400"
        >
          <span>+{mockResults.totalFrames - mockFrames.length} more frames</span>
          <ArrowRight className="w-4 h-4" />
        </motion.div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <button className="flex items-center justify-center gap-2 px-6 py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-colors">
          <Edit className="w-5 h-5" />
          Edit Frames
        </button>
        <button className="flex items-center justify-center gap-2 px-6 py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-colors">
          <Share2 className="w-5 h-5" />
          Share Project
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button className="flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white rounded-xl transition-all shadow-lg shadow-blue-500/25">
          <Download className="w-5 h-5" />
          Download Storyboard
        </button>
        <button
          onClick={onReset}
          className="flex items-center justify-center gap-2 px-6 py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-colors border border-slate-700"
        >
          Convert Another Script
        </button>
      </div>

      {/* Additional Options */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-8 grid grid-cols-3 gap-3"
      >
        {['Export as PDF', 'Export as Images', 'Create Animation'].map((option) => (
          <button
            key={option}
            className="px-4 py-3 bg-slate-800/50 border border-slate-700 hover:border-blue-500/50 text-sm text-slate-300 hover:text-white rounded-lg transition-all"
          >
            {option}
          </button>
        ))}
      </motion.div>
    </motion.div>
  );
}
