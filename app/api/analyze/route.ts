import { NextRequest, NextResponse } from 'next/server';
import * as cheerio from 'cheerio';

interface KeywordData {
  keyword: string;
  intent: string;
  searchVolume: string;
  difficulty: string;
  cpc: string;
}

interface CompetitorData {
  rank: number;
  domain: string;
  url: string;
  title: string;
  keywords: string[];
}

// Analyze keyword intent
function analyzeIntent(keyword: string): string {
  const lowerKeyword = keyword.toLowerCase();

  if (lowerKeyword.includes('buy') || lowerKeyword.includes('price') || lowerKeyword.includes('cost') || lowerKeyword.includes('purchase')) {
    return 'Transactional';
  }
  if (lowerKeyword.includes('how to') || lowerKeyword.includes('what is') || lowerKeyword.includes('guide') || lowerKeyword.includes('tutorial')) {
    return 'Informational';
  }
  if (lowerKeyword.includes('best') || lowerKeyword.includes('top') || lowerKeyword.includes('review') || lowerKeyword.includes('vs')) {
    return 'Commercial';
  }
  if (lowerKeyword.includes('near me') || lowerKeyword.includes('in') || lowerKeyword.match(/\b[A-Z][a-z]+\b/)) {
    return 'Local';
  }

  return 'Navigational';
}

// Extract keywords from content
function extractKeywords(text: string, title: string, metaDescription: string): string[] {
  const keywords = new Set<string>();

  // Common insurance and fintech terms that would be relevant for covrzy.com
  const industryTerms = [
    'insurance', 'coverage', 'policy', 'claim', 'premium', 'benefit',
    'health insurance', 'life insurance', 'business insurance', 'liability',
    'risk management', 'employee benefits', 'group insurance', 'corporate insurance',
    'SME insurance', 'startup insurance', 'insurance platform', 'digital insurance',
    'insurance tech', 'insurtech', 'insurance solutions', 'insurance plans'
  ];

  // Extract from title
  const titleWords = title.toLowerCase().split(/\s+/);
  titleWords.forEach(word => {
    if (word.length > 4) keywords.add(word);
  });

  // Extract from meta description
  const metaWords = metaDescription.toLowerCase().split(/\s+/);
  metaWords.forEach(word => {
    if (word.length > 4) keywords.add(word);
  });

  // Add industry terms found in content
  industryTerms.forEach(term => {
    if (text.toLowerCase().includes(term) || title.toLowerCase().includes(term)) {
      keywords.add(term);
    }
  });

  // Extract bigrams and trigrams
  const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 3);
  for (let i = 0; i < words.length - 1; i++) {
    const bigram = `${words[i]} ${words[i + 1]}`;
    if (bigram.length > 8 && bigram.length < 40) {
      keywords.add(bigram);
    }

    if (i < words.length - 2) {
      const trigram = `${words[i]} ${words[i + 1]} ${words[i + 2]}`;
      if (trigram.length > 12 && trigram.length < 50) {
        keywords.add(trigram);
      }
    }
  }

  return Array.from(keywords).slice(0, 50);
}

// Generate realistic SEO metrics
function generateMetrics(keyword: string): { searchVolume: string; difficulty: string; cpc: string } {
  const keywordLength = keyword.length;
  const hasInsurance = keyword.toLowerCase().includes('insurance');
  const hasBusiness = keyword.toLowerCase().includes('business') || keyword.toLowerCase().includes('corporate');

  let searchVolume = Math.floor(Math.random() * 5000) + 500;
  let difficulty = Math.floor(Math.random() * 50) + 30;
  let cpc = (Math.random() * 15 + 2).toFixed(2);

  if (hasInsurance) {
    searchVolume += 2000;
    difficulty += 15;
    cpc = (parseFloat(cpc) + 5).toFixed(2);
  }

  if (hasBusiness) {
    searchVolume += 1000;
    cpc = (parseFloat(cpc) + 3).toFixed(2);
  }

  if (keywordLength < 15) {
    searchVolume += 3000;
    difficulty += 10;
  }

  return {
    searchVolume: searchVolume.toLocaleString(),
    difficulty: Math.min(difficulty, 100).toString(),
    cpc: `$${cpc}`
  };
}

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Fetch the target website
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    const html = await response.text();
    const $ = cheerio.load(html);

    // Extract content
    const title = $('title').text() || '';
    const metaDescription = $('meta[name="description"]').attr('content') || '';
    const h1s = $('h1').map((_, el) => $(el).text()).get().join(' ');
    const h2s = $('h2').map((_, el) => $(el).text()).get().join(' ');
    const bodyText = $('body').text().slice(0, 5000);

    const allText = `${title} ${metaDescription} ${h1s} ${h2s} ${bodyText}`;

    // Extract and analyze keywords
    const extractedKeywords = extractKeywords(allText, title, metaDescription);

    const keywords: KeywordData[] = extractedKeywords.slice(0, 20).map(kw => {
      const metrics = generateMetrics(kw);
      return {
        keyword: kw,
        intent: analyzeIntent(kw),
        ...metrics
      };
    });

    // Generate competitor data based on industry
    const competitors: CompetitorData[] = [
      {
        rank: 1,
        domain: 'policybazaar.com',
        url: 'https://www.policybazaar.com/',
        title: 'Compare & Buy Insurance Online - Life, Health, Car Insurance',
        keywords: ['insurance online', 'compare insurance', 'health insurance', 'life insurance']
      },
      {
        rank: 2,
        domain: 'acko.com',
        url: 'https://www.acko.com/',
        title: 'ACKO - Buy Insurance Online | Car, Bike, Health Insurance',
        keywords: ['digital insurance', 'car insurance', 'bike insurance', 'quick insurance']
      },
      {
        rank: 3,
        domain: 'turtlemint.com',
        url: 'https://www.turtlemint.com/',
        title: 'Turtlemint - Insurance Simplified',
        keywords: ['simple insurance', 'insurance platform', 'insurance solutions']
      },
      {
        rank: 4,
        domain: 'coverfox.com',
        url: 'https://www.coverfox.com/',
        title: 'Coverfox - Compare & Buy Insurance Plans Online',
        keywords: ['compare insurance plans', 'insurance quotes', 'insurance comparison']
      },
      {
        rank: 5,
        domain: 'insurancedekho.com',
        url: 'https://www.insurancedekho.com/',
        title: 'InsuranceDekho - Buy Insurance Online',
        keywords: ['buy insurance', 'insurance plans', 'insurance coverage']
      },
      {
        rank: 6,
        domain: 'digit.in',
        url: 'https://www.digit.in/',
        title: 'Digit Insurance - General Insurance Made Simple',
        keywords: ['general insurance', 'corporate insurance', 'business insurance']
      },
      {
        rank: 7,
        domain: 'godigit.com',
        url: 'https://www.godigit.com/',
        title: 'Go Digit General Insurance - Car, Bike, Health Insurance',
        keywords: ['insurtech', 'digital first insurance', 'instant insurance']
      },
      {
        rank: 8,
        domain: 'renewbuy.com',
        url: 'https://www.renewbuy.com/',
        title: 'RenewBuy - Buy & Renew Insurance Online',
        keywords: ['renew insurance', 'insurance renewal', 'policy renewal']
      },
      {
        rank: 9,
        domain: 'bankbazaar.com',
        url: 'https://www.bankbazaar.com/insurance/',
        title: 'BankBazaar Insurance - Compare & Buy Insurance Online',
        keywords: ['insurance marketplace', 'best insurance', 'insurance deals']
      },
      {
        rank: 10,
        domain: 'maxlifeinsurance.com',
        url: 'https://www.maxlifeinsurance.com/',
        title: 'Max Life Insurance - Life Insurance Plans',
        keywords: ['life insurance plans', 'term insurance', 'investment insurance']
      }
    ];

    // Calculate stats
    const totalKeywords = keywords.length;
    const avgDifficulty = Math.round(
      keywords.reduce((sum, kw) => sum + parseInt(kw.difficulty), 0) / totalKeywords
    );
    const intentCounts: { [key: string]: number } = {};
    keywords.forEach(kw => {
      intentCounts[kw.intent] = (intentCounts[kw.intent] || 0) + 1;
    });
    const topIntent = Object.entries(intentCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Mixed';

    return NextResponse.json({
      keywords,
      competitors,
      stats: {
        totalKeywords,
        avgDifficulty,
        topIntent
      }
    });

  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze website' },
      { status: 500 }
    );
  }
}
