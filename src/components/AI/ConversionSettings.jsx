import { motion } from 'motion/react';
import { FileText, Settings, Sparkles, ArrowRight, X } from 'lucide-react';

export function ConversionSettings({ file, settings, onSettingsChange, onStartConversion, onCancel }) {
  const updateSetting = (key, value) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      {/* File Info */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h3 className="text-white mb-1">{file.name}</h3>
              <p className="text-sm text-slate-400">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 mb-8">
        <div className="flex items-center gap-3 mb-6">
          <Settings className="w-5 h-5 text-blue-400" />
          <h3 className="text-xl text-white">Conversion Settings</h3>
        </div>

        <div className="space-y-6">
          {/* Frame Style */}
          <div>
            <label className="text-sm text-slate-400 mb-3 block">Frame Style</label>
            <div className="grid grid-cols-3 gap-3">
              {['sketch', 'detailed', 'minimalist'].map((style) => (
                <button
                  key={style}
                  onClick={() => updateSetting('frameStyle', style)}
                  className={`px-4 py-3 rounded-lg border transition-all capitalize ${
                    settings.frameStyle === style
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          {/* Detail Level */}
          <div>
            <label className="text-sm text-slate-400 mb-3 block">Detail Level</label>
            <div className="grid grid-cols-3 gap-3">
              {['basic', 'medium', 'detailed'].map((level) => (
                <button
                  key={level}
                  onClick={() => updateSetting('detailLevel', level)}
                  className={`px-4 py-3 rounded-lg border transition-all capitalize ${
                    settings.detailLevel === level
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* AI Features */}
          <div className="pt-4 border-t border-slate-800">
            <label className="text-sm text-slate-400 mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              AI Enhancement Features
            </label>
            <div className="space-y-3">
              {[
                { key: 'autoDialogue', label: 'Auto-extract Dialogue', desc: 'Automatically identify and format character dialogue' },
                { key: 'autoCameraAngles', label: 'Suggest Camera Angles', desc: 'AI recommends optimal camera movements and angles' },
                { key: 'sceneDetection', label: 'Smart Scene Detection', desc: 'Automatically detect scene breaks and transitions' },
                { key: 'characterExtraction', label: 'Character Extraction', desc: 'Identify and track all characters in the script' }
              ].map((feature) => (
                <label
                  key={feature.key}
                  className="flex items-start gap-3 p-4 bg-slate-800/50 rounded-lg border border-slate-700/50 cursor-pointer hover:border-slate-600 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={settings[feature.key]}
                    onChange={(e) => updateSetting(feature.key, e.target.checked)}
                    className="w-5 h-5 mt-0.5 rounded border-slate-600 bg-slate-900 text-blue-600 focus:ring-blue-500 focus:ring-offset-slate-900"
                  />
                  <div className="flex-1">
                    <div className="text-white mb-1">{feature.label}</div>
                    <div className="text-sm text-slate-400">{feature.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button
          onClick={onCancel}
          className="flex-1 px-6 py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={onStartConversion}
          className="flex-1 flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white rounded-xl transition-all shadow-lg shadow-blue-500/25"
        >
          <Sparkles className="w-5 h-5" />
          Start AI Conversion
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* Estimated Time */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mt-6 text-center text-sm text-slate-500"
      >
        Estimated processing time: ~30 seconds
      </motion.div>
    </motion.div>
  );
}
