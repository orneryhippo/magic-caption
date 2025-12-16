import React from 'react';
import { Template } from '../types';

interface TemplateGalleryProps {
  onSelect: (url: string) => void;
}

const TEMPLATES: Template[] = [
  { id: '1', name: 'Distracted Boyfriend', url: 'https://i.imgflip.com/1ur9b0.jpg' },
  { id: '2', name: 'Drake Hotline Bling', url: 'https://i.imgflip.com/30b1gx.jpg' },
  { id: '3', name: 'Two Buttons', url: 'https://i.imgflip.com/1g8my4.jpg' },
  { id: '4', name: 'Change My Mind', url: 'https://i.imgflip.com/24y43o.jpg' },
  { id: '5', name: 'Sad Pablo Escobar', url: 'https://i.imgflip.com/1c1uej.jpg' },
  { id: '6', name: 'Disaster Girl', url: 'https://i.imgflip.com/23ls.jpg' },
];

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({ onSelect }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
      {TEMPLATES.map((t) => (
        <button
          key={t.id}
          onClick={() => onSelect(t.url)}
          className="group relative rounded-lg overflow-hidden border-2 border-transparent hover:border-blue-500 transition-all aspect-square"
        >
          <img 
            src={t.url} 
            alt={t.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-2 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity truncate">
            {t.name}
          </div>
        </button>
      ))}
    </div>
  );
};
