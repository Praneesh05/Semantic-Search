
import React from 'react';
import { BookIcon } from './icons/BookIcon';
import { FilterIcon } from './icons/FilterIcon';

interface HeaderProps {
  onFilterToggle: () => void;
}

const Header: React.FC<HeaderProps> = ({ onFilterToggle }) => {
  return (
    <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-10">
      <div className="container mx-auto max-w-4xl px-4 sm:px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <BookIcon className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">PubMed Semantic Search</h1>
            <p className="text-sm text-slate-500">Enhanced biomedical literature discovery</p>
          </div>
        </div>
        <button
          onClick={onFilterToggle}
          className="flex items-center gap-2 px-4 py-2 bg-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-300 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <FilterIcon className="h-5 w-5" />
          <span>Filter</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
