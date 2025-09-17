import React, { useState, useRef } from 'react';
import { Upload, Download, FileText, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

export default function Home() {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isConverting, setIsConverting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const pdfFile = files.find(file => file.type === 'application/pdf');
    
    if (pdfFile) {
      setSelectedFile(pdfFile);
      setError(null);
      setResult(null);
    } else {
      setError('Please select a valid PDF file');
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
      setError(null);
      setResult(null);
    } else {
      setError('Please select a valid PDF file');
    }
  };

  const convertPDF = async () => {
    if (!selectedFile) return;

    setIsConverting(true);
    setError(null);

    const formData = new FormData();
    formData.append('pdf', selectedFile);

    try {
      const response = await fetch('/api/convert', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setResult(data);
      } else {
        setError(data.error || 'Conversion failed');
      }
    } catch (err) {
      setError('Failed to convert PDF. Please try again.');
    } finally {
      setIsConverting(false);
    }
  };

  const downloadCSV = () => {
    if (!result?.csv) return;

    const blob = new Blob([result.csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `bank_statement_${Date.now()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetForm = () => {
    setSelectedFile(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-8 md:py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent neon-glow">
            Bank Statement → CSV Converter
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Upload your PDF bank statement and get a clean, structured CSV file instantly. 
            Fast, secure, and completely free.
          </p>
        </div>

        {/* Upload Section */}
        <div className="max-w-2xl mx-auto mb-8">
          <div
            className={`relative border-2 border-dashed rounded-2xl p-8 md:p-12 text-center transition-all duration-300 cursor-pointer ${
              isDragging 
                ? 'border-cyan-400 bg-cyan-400/5 neon-border-active' 
                : selectedFile
                  ? 'border-green-400 bg-green-400/5 neon-border-success'
                  : 'border-gray-600 bg-gray-800/30 hover:border-purple-400 hover:bg-purple-400/5 neon-border'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept=".pdf"
              className="hidden"
            />
            
            <div className="space-y-4">
              {selectedFile ? (
                <>
                  <CheckCircle className="w-16 h-16 text-green-400 mx-auto animate-pulse" />
                  <div>
                    <p className="text-xl text-green-400 font-semibold mb-2">File Selected!</p>
                    <p className="text-gray-300">{selectedFile.name}</p>
                    <p className="text-gray-500 text-sm mt-1">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <Upload className="w-16 h-16 text-gray-400 mx-auto group-hover:text-purple-400 transition-colors duration-300" />
                  <div>
                    <p className="text-xl text-gray-300 font-semibold mb-2">
                      Drop PDF here or click to upload
                    </p>
                    <p className="text-gray-500">
                      Supports PDF bank statements up to 10MB
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Convert Button */}
        {selectedFile && !result && (
          <div className="text-center mb-8">
            <button
              onClick={convertPDF}
              disabled={isConverting}
              className="convert-button px-8 py-4 text-lg font-semibold rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isConverting ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 inline animate-spin" />
                  Converting... Please wait
                </>
              ) : (
                <>
                  <FileText className="w-5 h-5 mr-2 inline" />
                  Convert Now
                </>
              )}
            </button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="max-w-2xl mx-auto mb-8">
            <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-4 flex items-center">
              <AlertCircle className="w-5 h-5 text-red-400 mr-3 flex-shrink-0" />
              <p className="text-red-400">{error}</p>
            </div>
          </div>
        )}

        {/* Result Section */}
        {result && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-gradient-to-r from-green-900/20 to-emerald-900/20 border border-green-500/30 rounded-2xl p-6 md:p-8 neon-card">
              <div className="text-center space-y-4">
                <CheckCircle className="w-12 h-12 text-green-400 mx-auto animate-pulse" />
                <h3 className="text-2xl font-bold text-green-400">Conversion Complete!</h3>
                <p className="text-gray-300">
                  Successfully extracted {result.transactionCount} transactions from your bank statement
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                  <button
                    onClick={downloadCSV}
                    className="download-button px-6 py-3 font-semibold rounded-xl transition-all duration-300 flex items-center justify-center"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Download CSV
                  </button>
                  
                  <button
                    onClick={resetForm}
                    className="px-6 py-3 font-semibold rounded-xl border-2 border-gray-600 text-gray-300 hover:border-purple-400 hover:text-purple-400 transition-all duration-300"
                  >
                    Convert Another File
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Features Section */}
        <div className="mt-16 grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full flex items-center justify-center mx-auto">
              <Upload className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-white">Easy Upload</h3>
            <p className="text-gray-400">Simply drag and drop your PDF bank statement or click to browse</p>
          </div>
          
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-white">Smart Parsing</h3>
            <p className="text-gray-400">Advanced algorithms extract transaction data with high accuracy</p>
          </div>
          
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto">
              <Download className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-white">Instant Download</h3>
            <p className="text-gray-400">Get your clean CSV file ready for Excel, Google Sheets, or analysis</p>
          </div>
        </div>
      </div>
    </div>
  );
}