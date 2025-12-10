import React from 'react';
import { CsvData } from '../types';
import { parseCsv } from '../utils/csv';

interface FileUploadProps {
  onDataLoaded: (data: CsvData, fileName: string) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const data = await parseCsv(file);
        onDataLoaded(data, file.name);
      } catch (err) {
        console.error("Failed to parse CSV", err);
        alert("Error parsing CSV file.");
      }
    }
  };

  return (
    <div className="w-full">
      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-800 hover:bg-gray-700 transition-colors">
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <svg className="w-8 h-8 mb-4 text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/>
          </svg>
          <p className="text-sm text-gray-400"><span className="font-semibold">Click to upload CSV</span> or drag and drop</p>
          <p className="text-xs text-gray-500">Variables for your prompt (Header row required)</p>
        </div>
        <input type="file" className="hidden" accept=".csv" onChange={handleFileChange} />
      </label>
    </div>
  );
};