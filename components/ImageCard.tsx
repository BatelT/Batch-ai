import React from 'react';
import { GeneratedImage } from '../types';

interface ImageCardProps {
  image: GeneratedImage;
}

export const ImageCard: React.FC<ImageCardProps> = ({ image }) => {
  let badgeLabel = 'FLASH';
  if (image.model.includes('pro')) badgeLabel = 'PRO';
  if (image.model.includes('imagen')) badgeLabel = 'IMAGEN';

  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden shadow-lg border border-gray-700 transition-transform hover:scale-[1.02]">
      <div className="relative aspect-square w-full bg-gray-900">
        <img 
          src={image.base64Url} 
          alt={image.prompt} 
          className="object-cover w-full h-full"
          loading="lazy"
        />
        <div className="absolute top-2 right-2">
            <a 
                href={image.base64Url} 
                download={`batch-gen-${image.id}.png`}
                className="bg-black/50 hover:bg-black/80 text-white p-2 rounded-full backdrop-blur-sm transition-colors"
                title="Download"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M12 9.75v8.25m0 0-3-3m3 3 3-3M12 1.5a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z" />
                </svg>
            </a>
        </div>
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
            <p className="text-xs text-blue-400 font-mono truncate">ID: {image.id.slice(0, 8)}</p>
            <span className={`text-[9px] px-1.5 py-0.5 rounded uppercase tracking-wider ${
              badgeLabel === 'IMAGEN' ? 'bg-purple-900/50 text-purple-300' :
              badgeLabel === 'PRO' ? 'bg-yellow-900/50 text-yellow-300' :
              'bg-gray-700 text-gray-400'
            }`}>
                {badgeLabel}
            </span>
        </div>
        <p className="text-sm text-gray-300 line-clamp-2" title={image.prompt}>
          <span className="font-semibold text-gray-500">Prompt:</span> {image.prompt}
        </p>
        
        {Object.keys(image.params).length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
                {Object.entries(image.params).map(([k, v]) => (
                    <span key={k} className="px-2 py-0.5 bg-gray-700 text-gray-300 text-[10px] rounded-full">
                        {k}: {v}
                    </span>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};