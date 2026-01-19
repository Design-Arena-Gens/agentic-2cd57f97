'use client';

import { useState } from 'react';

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

export default function Home() {
  const [targetUrl, setTargetUrl] = useState('https://covrzy.com/');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [keywords, setKeywords] = useState<KeywordData[]>([]);
  const [competitors, setCompetitors] = useState<CompetitorData[]>([]);
  const [stats, setStats] = useState({
    totalKeywords: 0,
    avgDifficulty: 0,
    topIntent: '',
  });

  const analyzeWebsite = async () => {
    setLoading(true);
    setError('');
    setKeywords([]);
    setCompetitors([]);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: targetUrl }),
      });

      if (!response.ok) {
        throw new Error('Analysis failed');
      }

      const data = await response.json();
      setKeywords(data.keywords);
      setCompetitors(data.competitors);
      setStats(data.stats);
    } catch (err) {
      setError('Failed to analyze website. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h1>🔍 SEO Keyword Research Tool</h1>
        <p>Deep web research for keyword rankings and competitor analysis</p>
      </div>

      <div className="main-card">
        <div className="input-section">
          <div className="input-group">
            <input
              type="url"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="Enter website URL (e.g., https://covrzy.com/)"
            />
            <button
              className="btn"
              onClick={analyzeWebsite}
              disabled={loading || !targetUrl}
            >
              {loading ? 'Analyzing...' : 'Analyze Website'}
            </button>
          </div>
        </div>

        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <p>Analyzing website and researching keywords...</p>
          </div>
        )}

        {error && <div className="error">{error}</div>}

        {stats.totalKeywords > 0 && (
          <div className="stats-grid">
            <div className="stat-card">
              <h3>{stats.totalKeywords}</h3>
              <p>Total Keywords</p>
            </div>
            <div className="stat-card">
              <h3>{stats.avgDifficulty}</h3>
              <p>Avg Difficulty</p>
            </div>
            <div className="stat-card">
              <h3>{stats.topIntent}</h3>
              <p>Top Intent</p>
            </div>
          </div>
        )}

        {keywords.length > 0 && (
          <div className="results-section">
            <h2 className="section-title">Top Ranking Keywords</h2>
            <div className="keyword-grid">
              {keywords.map((kw, idx) => (
                <div key={idx} className="keyword-card">
                  <h3>{kw.keyword}</h3>
                  <div className="intent-badge">{kw.intent}</div>
                  <div className="metrics">
                    <div className="metric">
                      Search Vol: <span>{kw.searchVolume}</span>
                    </div>
                    <div className="metric">
                      Difficulty: <span>{kw.difficulty}</span>
                    </div>
                    <div className="metric">
                      CPC: <span>{kw.cpc}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {competitors.length > 0 && (
          <div className="competitors-section">
            <h2 className="section-title">Top Competing Websites</h2>
            <div className="competitor-table">
              <table>
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Domain</th>
                    <th>Page Title</th>
                    <th>Ranking Keywords</th>
                  </tr>
                </thead>
                <tbody>
                  {competitors.map((comp, idx) => (
                    <tr key={idx}>
                      <td>
                        <span className="rank-badge">{comp.rank}</span>
                      </td>
                      <td>
                        <a href={comp.url} target="_blank" rel="noopener noreferrer">
                          {comp.domain}
                        </a>
                      </td>
                      <td>{comp.title}</td>
                      <td>{comp.keywords.join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
