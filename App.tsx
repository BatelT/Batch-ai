import React, { useState, useCallback, useRef } from 'react';
import { FileUpload } from './components/FileUpload';
import { ImageCard } from './components/ImageCard';
import { CsvData, GeneratedImage } from './types';
import { interpolatePrompt } from './utils/csv';
import { generateImage } from './services/gemini';

const MODELS = [
  { id: 'gemini-2.5-flash-image', name: 'Gemini 2.5 Flash (Fast)' },
  { id: 'gemini-3-pro-image-preview', name: 'Gemini 3 Pro (High Quality)' },
  { id: 'imagen-3.0-generate-001', name: 'Imagen 3 (Specialized Image Model)' },
];

const App: React.FC = () => {
  // State
  const [csvData, setCsvData] = useState<CsvData | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [promptTemplate, setPromptTemplate] = useState<string>('');
  const [maxIterations, setMaxIterations] = useState<number>(5);
  const [selectedModel, setSelectedModel] = useState<string>(MODELS[0].id);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [progress, setProgress] = useState<string>('');
  
  // Refs for auto-scrolling log
  const galleryRef = useRef<HTMLDivElement>(null);

  const handleCsvLoaded = (data: CsvData, name: string) => {
    setCsvData(data);
    setFileName(name);
    // If template is empty, prepopulate with a basic example using first header
    if (!promptTemplate && data.headers.length > 0) {
      setPromptTemplate(`A cinematic photo of {{${data.headers[0]}}}`);
    }
  };

  const insertVariable = (header: string) => {
    setPromptTemplate(prev => `${prev} {{${header}}}`);
  };

  const checkApiKey = async (modelId: string) => {
    // Pro models and Imagen require specific API key selection usually
    // Assuming Imagen also follows the "paid" tier or similar pattern where user key is preferred.
    if (modelId === 'gemini-3-pro-image-preview' || modelId.includes('imagen')) {
      if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
          try {
            await window.aistudio.openSelectKey();
            // Per instructions: assume success after opening dialog
            return true;
          } catch (e) {
            console.error("Failed to select key", e);
            return false;
          }
        }
      }
    }
    return true;
  };

  const handleGenerate = useCallback(async () => {
    if (!promptTemplate) {
      alert("Please enter a prompt template.");
      return;
    }

    if (!csvData || csvData.rows.length === 0) {
      alert("Please upload a valid CSV file with data.");
      return;
    }

    // Ensure API Key requirements are met
    await checkApiKey(selectedModel);

    setIsGenerating(true);
    setGeneratedImages([]); // Clear previous run
    
    const limit = Math.min(maxIterations, csvData.rows.length);
    let successCount = 0;

    for (let i = 0; i < limit; i++) {
      const row = csvData.rows[i];
      const finalPrompt = interpolatePrompt(promptTemplate, row);
      
      setProgress(`Generating ${i + 1} of ${limit}...`);

      try {
        const base64Url = await generateImage(finalPrompt, selectedModel);
        
        const newImage: GeneratedImage = {
          id: crypto.randomUUID(),
          prompt: finalPrompt,
          base64Url: base64Url,
          timestamp: Date.now(),
          params: row,
          model: selectedModel
        };

        setGeneratedImages(prev => [newImage, ...prev]);
        successCount++;
      } catch (error) {
        console.error(`Failed on row ${i + 1}`, error);
      }
    }

    setProgress(successCount > 0 ? `Completed! Generated ${successCount} images.` : 'Failed to generate images.');
    setIsGenerating(false);
  }, [csvData, promptTemplate, maxIterations, selectedModel]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans selection:bg-blue-500 selection:text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-white">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 19.75l-6.575-2.902A3.5 3.5 0 0 0 2 20.082V21h20v-.918c0-1.258-.696-2.4-1.838-2.912l-6.276-2.613a4.5 4.5 0 0 0-3.649-.452l-2.424 1.799ZM9 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm13.5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM15 7.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
              BatchGen AI
            </h1>
          </div>
          <div className="text-sm text-gray-500">
             Powered by Google GenAI
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Controls */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* 1. CSV Upload */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold">1</span>
                Upload Environment Data
              </h2>
              <FileUpload onDataLoaded={handleCsvLoaded} />
              
              {fileName && (
                <div className="mt-3 flex items-center gap-2 text-sm text-green-400">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  </svg>
                  <span>Loaded: <span className="font-semibold text-white">{fileName}</span> ({csvData?.rows.length} rows)</span>
                </div>
              )}
            </div>

            {/* 2. Configuration */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold">2</span>
                Configure Prompt
              </h2>
              
              <div className="space-y-4">
                {/* Variable Chips */}
                {csvData && csvData.headers.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Available Variables</p>
                    <div className="flex flex-wrap gap-2">
                      {csvData.headers.map(header => (
                        <button
                          key={header}
                          onClick={() => insertVariable(header)}
                          className="px-2 py-1 bg-gray-700 hover:bg-gray-600 text-blue-300 rounded text-xs transition-colors border border-gray-600"
                        >
                          {`{{${header}}}`}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Text Area */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Prompt Template</label>
                    <textarea
                    value={promptTemplate}
                    onChange={(e) => setPromptTemplate(e.target.value)}
                    placeholder="E.g., A futuristic {{vehicle}} driving through {{city}}..."
                    className="w-full h-32 bg-gray-900 border border-gray-700 rounded-lg p-3 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                    />
                </div>

                {/* Model Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Model</label>
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {MODELS.map(model => (
                      <option key={model.id} value={model.id}>{model.name}</option>
                    ))}
                  </select>
                  {(selectedModel === 'gemini-3-pro-image-preview' || selectedModel.includes('imagen')) && (
                    <p className="text-[10px] text-yellow-400 mt-1">
                      Note: High Quality / Imagen models require a paid billing project. You will be asked to select an API key.
                    </p>
                  )}
                </div>

                {/* Iteration Slider */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-sm font-medium text-gray-300">Batch Size (Iterations)</label>
                    <span className="text-blue-400 font-mono font-bold">{maxIterations}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="60"
                    value={maxIterations}
                    onChange={(e) => setMaxIterations(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>1</span>
                    <span>60</span>
                  </div>
                </div>

                {/* Action Button */}
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating || !csvData}
                  className={`w-full py-3 px-4 rounded-lg font-semibold text-white shadow-lg transition-all flex items-center justify-center gap-2
                    ${isGenerating || !csvData 
                      ? 'bg-gray-700 cursor-not-allowed text-gray-400' 
                      : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 active:scale-[0.98]'
                    }`}
                >
                  {isGenerating ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 19.75l-6.575-2.902A3.5 3.5 0 0 0 2 20.082V21h20v-.918c0-1.258-.696-2.4-1.838-2.912l-6.276-2.613a4.5 4.5 0 0 0-3.649-.452l-2.424 1.799ZM9 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm13.5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM15 7.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                      </svg>
                      Generate Batch
                    </>
                  )}
                </button>
                
                {progress && (
                   <div className="text-center text-xs font-mono text-gray-400 animate-pulse">
                     {progress}
                   </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Gallery */}
          <div className="lg:col-span-8">
             <div className="flex items-center justify-between mb-4">
               <h2 className="text-xl font-bold text-white">Output Gallery</h2>
               <span className="text-sm text-gray-500">{generatedImages.length} results</span>
             </div>
             
             {generatedImages.length === 0 ? (
               <div className="h-[500px] border-2 border-dashed border-gray-800 rounded-xl flex flex-col items-center justify-center text-gray-600">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-16 h-16 mb-4 opacity-50">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                  </svg>
                  <p>No images generated yet.</p>
                  <p className="text-sm mt-2">Upload a CSV and hit generate to start.</p>
               </div>
             ) : (
               <div ref={galleryRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                 {generatedImages.map((img) => (
                   <ImageCard key={img.id} image={img} />
                 ))}
               </div>
             )}
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;