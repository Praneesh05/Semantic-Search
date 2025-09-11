import type { PubMedArticle, FilterState } from '../types';
import axios from 'axios';

/**
 * Sends a search request to the PubMed API backend.
 * @param query The search query string.
 * @param filters Optional filters to apply to the search.
 * @param retmax Maximum number of results to return.
 * @returns A promise that resolves to an array of PubMed articles.
 */
export async function searchPubMed(query: string, filters?: FilterState, retmax: number = 10): Promise<PubMedArticle[]> {
  console.log('Searching PubMed for query:', query);
  
  try {
    // Map frontend filters to backend filter format
    const backendFilters = {
      pub_year_range: "All",
      article_types: filters?.publicationTypes || [],
      custom_range: filters?.fromDate && filters?.toDate ? 
        [parseInt(filters.fromDate), parseInt(filters.toDate)] : null
    };
    
    // If date range is specified, set pub_year_range to "Custom Range"
    if (filters?.fromDate && filters?.toDate) {
      backendFilters.pub_year_range = "Custom Range";
    }
    
    // Call the backend API
    const response = await axios.post('http://localhost:8000/search/advanced', {
      query,
      retmax,
      filters: backendFilters
    });
    
    // Transform the backend response to match our frontend PubMedArticle type
    return response.data.results.map((article: any) => ({
      uid: article.PMID,
      pubdate: article.Year + '-01-01', // Using January 1st as default since we only have year
      title: article.Title,
      authors: article.Authors.split(', ').map((name: string) => ({ name })),
      source: article.Journal,
      abstract: article.Abstract
    }));
  } catch (error) {
    console.error('Error searching PubMed:', error);
    return [];
  }
}
