import type { PubMedArticle } from '../types';

const mockArticles: PubMedArticle[] = [
  {
    uid: '31348897',
    pubdate: '2019-07-26',
    title: 'Deep learning for healthcare: review, opportunities and challenges.',
    authors: [
      { name: 'Esteva, A.' },
      { name: 'Robicquet, A.' },
      { name: 'Ramsundar, B.' },
      { name: 'Kuleshov, V.' },
      { name: 'DePristo, M.' },
      { name: 'Chou, K.' },
      { name: 'Cui, C.' },
      { name: 'Corrado, G.' },
      { name: 'Thrun, S.' },
      { name: 'Dean, J.' },
    ],
    source: 'Brief Bioinform',
  },
  {
    uid: '29422512',
    pubdate: '2018-02-09',
    title: 'Opportunities and challenges in deep learning.',
    authors: [{ name: 'Alom, M. Z.' }, { name: 'Taha, T. M.' }, { name: 'Yakopcic, C.' }, { name: 'Westberg, S.' }, { name: 'Sidike, P.' }, { name: 'Nasrin, M. S.' }, { name: 'Hasan, M.' }, { name: 'Van Essen, B. C.' }, { name: 'Awwal, A. A. S.' }, { name: 'Asari, V. K.' }],
    source: 'arXiv',
  },
  {
    uid: '33580431',
    pubdate: '2021-02-13',
    title: 'Natural language processing for healthcare: A review.',
    authors: [{ name: 'Tricco, A. C.' }, { name: 'Lillie, E.' }, { name: 'Zarin, W.' }, { name: 'O\'Brien, K. K.' }, { name: 'Colquhoun, H.' }, { name: 'Levac, D.' }, { name: 'Moher, D.' }, { name: 'Peters, M. D. J.' }, { name: 'Horsley, T.' }, { name: 'Weeks, L.' }],
    source: 'J Am Med Inform Assoc',
  },
  {
    uid: '35048590',
    pubdate: '2022-01-20',
    title: 'A guide to using the PubMed API for frontend development.',
    authors: [{ name: 'User, F.' }, { name: 'Developer, A.' }],
    source: 'Journal of Frontend Examples',
  },
];

/**
 * Mocks a search request to the PubMed API.
 * This is a frontend-only implementation and does not make any real network requests.
 * @param query The search query string.
 * @returns A promise that resolves to an array of mock PubMed articles.
 */
export async function searchPubMed(query: string): Promise<PubMedArticle[]> {
  console.log('Mocking PubMed search for query:', query);
  
  // Simulate a network delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Return empty array if the mock query contains "empty" to test the no-results case
  if (query.toLowerCase().includes('empty')) {
    return [];
  }

  // Return a filtered list based on the query for a slightly more realistic mock
  const searchTerms = query.toLowerCase().split(' ').filter(t => !t.includes('[') && !t.includes(']'));
  if (searchTerms.length > 0 && searchTerms[0] !== '') {
    const filteredArticles = mockArticles.filter(article => {
        const articleText = `${article.title} ${article.authors.map(a => a.name).join(' ')} ${article.source}`.toLowerCase();
        return searchTerms.some(term => articleText.includes(term.replace(/"/g, '')));
    });
    if (filteredArticles.length > 0) return filteredArticles;
  }

  return mockArticles;
}
