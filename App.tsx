
import React, { useState, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import FilterPanel from './components/FilterPanel';
import QueryBuilder from './components/QueryBuilder';
import ResultsList from './components/ResultsList';
import Login from './components/Login';
import Register from './components/Register';
import { BookIcon } from './components/icons/BookIcon';
import { SpinnerIcon } from './components/icons/SpinnerIcon';
import type { Query, FilterState, PubMedArticle } from './types';
import { generatePubMedQuery } from './services/geminiService';
import { searchPubMed } from './services/pubmedService';

const App: React.FC = () => {
  const [showFilters, setShowFilters] = useState(false);
  const [queries, setQueries] = useState<Query[]>([{ id: 1, term: '', field: 'All Fields' }]);
  const [filters, setFilters] = useState<FilterState>({
    fromDate: '',
    toDate: '',
    publicationTypes: [],
  });
  const [results, setResults] = useState<PubMedArticle[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('loggedInUser'));

  // Listen for login/logout changes
  React.useEffect(() => {
    const handleStorage = () => {
      setIsLoggedIn(!!localStorage.getItem('loggedInUser'));
    };
    window.addEventListener('storage', handleStorage);
    // For same-tab login/logout, use a custom event
    window.addEventListener('user-auth-change', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('user-auth-change', handleStorage);
    };
  }, []);

  const handleSearch = useCallback(async () => {
    setSearched(true);
    setIsLoading(true);
    setError(null);
    setResults(null);

    const validQueries = queries.filter(q => q.term.trim() !== '');
    if (validQueries.length === 0) {
      setError("Please enter at least one search term.");
      setIsLoading(false);
      return;
    }

    try {
      const optimizedQuery = await generatePubMedQuery(validQueries, filters);
      if (!optimizedQuery) {
        throw new Error("Could not generate a valid search query.");
      }
      const articles = await searchPubMed(optimizedQuery, filters, 20);
      setResults(articles);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred during the search.");
    } finally {
      setIsLoading(false);
    }
  }, [queries, filters]);

  const renderContent = () => {
    if (searched) {
      if (isLoading) {
        return (
          <div className="text-center py-16 text-slate-500">
            <SpinnerIcon className="mx-auto h-12 w-12 text-blue-500 animate-spin" />
            <h2 className="mt-4 text-xl font-semibold">Searching...</h2>
            <p className="mt-1">Fetching articles from PubMed</p>
          </div>
        );
      }
      
      if (error) {
        return (
          <div className="text-center py-16 text-slate-500">
            <div className="mx-auto h-12 w-12 text-red-500 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="mt-4 text-xl font-semibold text-red-600">Error</h2>
            <p className="mt-1">{error}</p>
          </div>
        );
      }
      
      if (results) {
        return <ResultsList articles={results} />;
      }
    }
    
    return (
      <div className="text-center py-16 text-slate-500">
        <BookIcon className="mx-auto h-12 w-12 text-slate-400" />
        <h2 className="mt-4 text-xl font-semibold">Ready to search</h2>
        <p className="mt-1">Enter your search terms above to find relevant PubMed articles</p>
      </div>
    );
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/"
          element={isLoggedIn ? (
            <div className="min-h-screen font-sans">
              <Header onFilterToggle={() => setShowFilters(!showFilters)} />
              <main className="container mx-auto max-w-4xl p-4 sm:p-6">
                <div className="flex flex-col gap-6">
                  {showFilters && <FilterPanel filters={filters} onFilterChange={setFilters} />}
                  <QueryBuilder queries={queries} onQueriesChange={setQueries} onSearch={handleSearch} isLoading={isLoading} />
                </div>
                <div className="mt-8">
                  {renderContent()}
                </div>
              </main>
            </div>
          ) : <Navigate to="/login" />}
        />
      </Routes>
    </Router>
  );
};

export default App;