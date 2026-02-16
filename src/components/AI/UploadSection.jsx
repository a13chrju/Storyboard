import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Upload, FileText, CheckCircle } from 'lucide-react';

export function UploadSection({ onFileUpload }) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file && (file.type === 'application/pdf' || file.name.endsWith('.pdf'))) {
      onFileUpload(file);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      onFileUpload(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-3xl mx-auto"
    >
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`opacity-30 relative border-2 border-dashed rounded-2xl p-16 transition-all cursor-pointer ${
          isDragging
            ? 'border-blue-500 bg-blue-500/10 scale-105'
            : 'border-slate-700 bg-slate-900/30 hover:border-blue-500/50 hover:bg-slate-900/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileSelect}
          className="hidden"
          disabled
        />

        <div className="text-center">
          <motion.div
            animate={{
              y: isDragging ? -10 : 0,
              scale: isDragging ? 1.1 : 1
            }}
            className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl mb-6"
          >
            <Upload className="w-10 h-10 text-blue-400" />
          </motion.div>

          <h3 className="text-2xl text-white mb-2">
            Upload Your Script (under development)
          </h3>
          <p className="text-slate-400 mb-6">
            Drag and drop your PDF file here, or click to browse
          </p>

          <div className="flex items-center justify-center gap-8 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span>PDF Format</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              <span>Max 50MB</span>
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-4 right-4 w-20 h-20 bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded-full blur-2xl" />
        <div className="absolute bottom-4 left-4 w-32 h-32 bg-gradient-to-tr from-purple-500/5 to-blue-500/5 rounded-full blur-3xl" />
      </div>

      {/* Supported Formats */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mt-8 text-center"
      >
        <p className="text-sm text-slate-500 mb-3">Supported Script Formats:</p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          {['Final Draft', 'Fountain', 'Celtx', 'Standard PDF'].map((format) => (
            <div
              key={format}
              className="px-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-sm text-slate-400"
            >
              {format}
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
