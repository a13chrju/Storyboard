import { useState } from 'react';
import { UploadSection } from './UploadSection';
import { ConversionSettings } from './ConversionSettings';
import { ProcessingView } from './ProcessingView';
import { ResultsPreview } from './ResultsPreview';
import { motion } from 'motion/react';
import { Sparkles, Zap, FileText, Image, Brain, Wand2 } from 'lucide-react';

export function ConversionPage() {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingComplete, setProcessingComplete] = useState(false);
  const [settings, setSettings] = useState({
    frameStyle: 'sketch',
    detailLevel: 'medium',
    autoDialogue: true,
    autoCameraAngles: true,
    sceneDetection: true,
    characterExtraction: true
  }); //dsa

  const handleFileUpload = (file) => {
    setUploadedFile(file);
    setProcessingComplete(false);
  };

  const handleStartConversion = () => {
    setIsProcessing(true);
    // Simulate processing
    setTimeout(() => {
      setIsProcessing(false);
      setProcessingComplete(true);
    }, 3000);
  };

  const features = [
    {
      icon: Brain,
      title: 'Smart Scene Detection',
      description: 'AI automatically identifies scene breaks and transitions in your script'
    },
    {
      icon: Image,
      title: 'Visual Generation',
      description: 'Generate storyboard sketches based on scene descriptions'
    },
    {
      icon: FileText,
      title: 'Dialogue Extraction',
      description: 'Automatically extract and format character dialogue'
    },
    {
      icon: Wand2,
      title: 'Camera Suggestions',
      description: 'AI recommends optimal camera angles and movements'
    },
    {
      icon: Zap,
      title: 'Instant Processing',
      description: 'Convert entire scripts to storyboards in seconds'
    },
    {
      icon: Sparkles,
      title: 'Smart Enhancement',
      description: 'AI enhances and enriches scene descriptions automatically'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-8 py-12">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-full mb-6">
          <Sparkles className="w-4 h-4 text-blue-400" />
          <span className="text-sm text-blue-300">Powered by Advanced AI</span>
        </div>
        
        <h2 className="text-5xl mb-4 bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
          Coming soon: Transform Scripts into Storyboards
        </h2>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto">
          Upload your screenplay or script document and let AI generate professional storyboard frames with scene breakdowns, camera angles, and visual descriptions.
        </p>
      </motion.div>

      {/* Main Content Area */}
      {!uploadedFile && !isProcessing && !processingComplete && (
        <>
          <UploadSection onFileUpload={handleFileUpload} />
          
          {/* Features Grid */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-20"
          >
            <h3 className="text-2xl text-white text-center mb-10">
              Powerful AI Features
            </h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 hover:border-blue-500/30 transition-all group"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <feature.icon className="w-6 h-6 text-blue-400" />
                  </div>
                  <h4 className="text-white mb-2">{feature.title}</h4>
                  <p className="text-sm text-slate-400">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </>
      )}

      {uploadedFile && !isProcessing && !processingComplete && (
        <ConversionSettings
          file={uploadedFile}
          settings={settings}
          onSettingsChange={setSettings}
          onStartConversion={handleStartConversion}
          onCancel={() => setUploadedFile(null)}
        />
      )}

      {isProcessing && <ProcessingView />}

      {processingComplete && <ResultsPreview onReset={() => {
        setUploadedFile(null);
        setProcessingComplete(false);
      }} />}
    </div>
  );
}
