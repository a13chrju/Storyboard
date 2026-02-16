import { motion } from 'motion/react';
import { Loader2, FileText, Brain, Image, Sparkles, CheckCircle2 } from 'lucide-react';
import { useState, useEffect } from 'react';

export function ProcessingView() {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    { icon: FileText, label: 'Analyzing document', desc: 'Reading and parsing your script...' },
    { icon: Brain, label: 'AI Processing', desc: 'Identifying scenes and characters...' },
    { icon: Image, label: 'Generating frames', desc: 'Creating storyboard visuals...' },
    { icon: Sparkles, label: 'Finalizing', desc: 'Adding details and enhancements...' }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 750);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto"
    >
      {/* Main Processing Card */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-12 text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl mb-8"
        >
          <Loader2 className="w-10 h-10 text-blue-400" />
        </motion.div>

        <h3 className="text-3xl text-white mb-3">
          AI is Converting Your Script
        </h3>
        <p className="text-slate-400 mb-12">
          Please wait while our AI analyzes your document and generates storyboard frames
        </p>

        {/* Progress Steps */}
        <div className="space-y-4">
          {steps.map((step, index) => {
            const isComplete = index < currentStep;
            const isCurrent = index === currentStep;
            const isPending = index > currentStep;

            return (
              <motion.div
                key={step.label}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-blue-500/10 border-blue-500/30'
                    : isComplete
                    ? 'bg-green-500/5 border-green-500/20'
                    : 'bg-slate-800/30 border-slate-700/30'
                }`}
              >
                <div
                  className={`w-12 h-12 flex items-center justify-center rounded-lg transition-all ${
                    isCurrent
                      ? 'bg-blue-500/20'
                      : isComplete
                      ? 'bg-green-500/20'
                      : 'bg-slate-800'
                  }`}
                >
                  {isComplete ? (
                    <CheckCircle2 className="w-6 h-6 text-green-400" />
                  ) : (
                    <step.icon
                      className={`w-6 h-6 ${
                        isCurrent ? 'text-blue-400' : 'text-slate-500'
                      }`}
                    />
                  )}
                </div>
                <div className="flex-1 text-left">
                  <div
                    className={`font-medium mb-1 ${
                      isCurrent
                        ? 'text-blue-300'
                        : isComplete
                        ? 'text-green-300'
                        : 'text-slate-500'
                    }`}
                  >
                    {step.label}
                  </div>
                  <div className="text-sm text-slate-500">{step.desc}</div>
                </div>
                {isCurrent && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <Loader2 className="w-5 h-5 text-blue-400" />
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Progress Bar */}
        <div className="mt-8">
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: '0%' }}
              animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.5 }}
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
            />
          </div>
          <p className="text-sm text-slate-500 mt-3">
            {Math.round(((currentStep + 1) / steps.length) * 100)}% Complete
          </p>
        </div>
      </div>

      {/* Fun Fact */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-8 text-center"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <span className="text-sm text-slate-400">
            AI Tip: Our models analyze over 10,000 professional storyboards to generate optimal frames
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}
