import React, { useState, useEffect, useRef } from 'react';
import './MarketOraclePitch.css';

// Animated counter component
const AnimatedCounter: React.FC<{ end: number; suffix?: string; prefix?: string; duration?: number }> = ({ 
  end, suffix = '', prefix = '', duration = 2000 
}) => {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          let start = 0;
          const increment = end / (duration / 16);
          const timer = setInterval(() => {
            start += increment;
            if (start >= end) {
              setCount(end);
              clearInterval(timer);
            } else {
              setCount(Math.floor(start));
            }
          }, 16);
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [end, duration, hasAnimated]);

  return <span ref={ref}>{prefix}{count}{suffix}</span>;
};

const CypherPitch: React.FC = () => {
  const [activeSection, setActiveSection] = useState('hero');
  const [isPaused, setIsPaused] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [marqueeOffset, setMarqueeOffset] = useState(0);
  const stepsRef = useRef<HTMLDivElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const marqueeAnimationRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  // Intersection Observer for navigation
  useEffect(() => {
    const sections = document.querySelectorAll('section[id]');
    
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -60% 0px',
      threshold: 0
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    sections.forEach((section) => observer.observe(section));

    return () => sections.forEach((section) => observer.unobserve(section));
  }, []);

  // Scroll animation observer
  useEffect(() => {
    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    
    const animationObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    animatedElements.forEach((el) => animationObserver.observe(el));
    return () => animatedElements.forEach((el) => animationObserver.unobserve(el));
  }, []);

  // Scroll-based step activation
  useEffect(() => {
    const handleScroll = () => {
      const panels = document.querySelectorAll('.step-panel');
      const windowHeight = window.innerHeight;
      const triggerPoint = windowHeight * 0.4; // 40% from top
      
      let newActiveStep = 0;
      
      panels.forEach((panel, index) => {
        const rect = panel.getBoundingClientRect();
        // Activate when panel top reaches trigger point
        if (rect.top <= triggerPoint && rect.bottom > triggerPoint - 100) {
          newActiveStep = index;
        }
      });
      
      setActiveStep(newActiveStep);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Marquee auto-scroll with manual horizontal scroll support
  useEffect(() => {
    const autoScrollSpeed = 0.5; // pixels per frame
    
    const animate = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      
      // Auto-scroll continuously
      setMarqueeOffset(prev => {
        const marqueeContent = marqueeRef.current?.querySelector('.marquee-content');
        if (marqueeContent) {
          const contentWidth = marqueeContent.scrollWidth;
          // Reset when we've scrolled one full content width
          if (prev >= contentWidth) {
            return prev - contentWidth;
          }
        }
        return prev + autoScrollSpeed;
      });
      
      marqueeAnimationRef.current = requestAnimationFrame(animate);
    };
    
    marqueeAnimationRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (marqueeAnimationRef.current) {
        cancelAnimationFrame(marqueeAnimationRef.current);
      }
    };
  }, []);

  // Handle horizontal wheel on marquee
  const handleMarqueeWheel = (e: React.WheelEvent) => {
    // Check for horizontal scroll (deltaX) or shift+scroll
    const delta = e.deltaX !== 0 ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (delta !== 0) {
      e.preventDefault();
      setMarqueeOffset(prev => {
        const marqueeContent = marqueeRef.current?.querySelector('.marquee-content');
        if (marqueeContent) {
          const contentWidth = marqueeContent.scrollWidth;
          let newOffset = prev + delta * 2;
          // Keep within bounds
          if (newOffset < 0) newOffset = contentWidth + newOffset;
          if (newOffset >= contentWidth) newOffset = newOffset - contentWidth;
          return newOffset;
        }
        return prev + delta * 2;
      });
    }
  };



  const navItems = [
    { id: 'hero', label: 'Product' },
    { id: 'problem', label: 'Problem' },
    { id: 'solution', label: 'Solution' },
    { id: 'features', label: 'Features' },
    { id: 'architecture', label: 'Architecture' },
    { id: 'impact', label: 'Impact' },
  ];

  const testimonials = [
    {
      quote: "I spent 6 hours reading Tesla's 10-K and still missed the supplier risk that caused the stock to drop 15%.",
      name: "Marcus Chen",
      role: "Retail Investor • Reddit",
      source: "Reddit",
      avatar: "Marcus"
    },
    {
      quote: "Wall Street charges $50,000/year for research that's already priced into the market by the time I see it.",
      name: "Sarah Williams", 
      role: "Day Trader • Chicago",
      source: "Twitter",
      avatar: "Sarah"
    },
    {
      quote: "By the time I finish analyzing one stock, the market has already moved. I need real-time insights.",
      name: "James Rodriguez",
      role: "Swing Trader • Miami",
      source: "Discord",
      avatar: "James"
    },
    {
      quote: "I lost $12,000 because I didn't see the revenue warning buried on page 147 of the annual report.",
      name: "Emily Zhang",
      role: "Tech Investor • SF",
      source: "LinkedIn",
      avatar: "Emily"
    },
    {
      quote: "Traditional analysts are biased. They rate 'buy' on stocks they're holding. I need unbiased AI.",
      name: "David Park",
      role: "Portfolio Manager • NYC",
      source: "Bloomberg",
      avatar: "David"
    }
  ];

  return (
    <div className="pitch-wrapper">
      {/* Cinematic Background */}
      <div className="cinematic-bg">
        {/* Subtle Gradient Background - No Animation */}
        <div className="bg-gradient-static"></div>
        <div className="bg-grid-subtle"></div>
        
        {/* Noise Texture Overlay */}
        <div className="noise-overlay"></div>
      </div>

      {/* Navigation */}
      <nav className="main-nav">
        <div className="nav-container">
          <div className="nav-logo">
            <span className="logo-icon">◈</span>
            <span className="logo-text">Cypher</span>
            <span className="logo-badge">AI</span>
          </div>
          <div className="nav-links">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`nav-link ${activeSection === item.id ? 'active' : ''}`}
              >
                {item.label}
              </a>
            ))}
          </div>
          <button className="nav-cta">Get Started</button>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="hero" className="hero-section">
        <div className="hero-bg">
          <div className="hero-gradient"></div>
          <div className="hero-grid"></div>
        </div>
        <div className="hero-content">
          <div className="hero-badge animate-on-scroll">
            <span className="badge-dot"></span>
            Powered by Claude 4
          </div>
          <h1 className="hero-title animate-on-scroll">
            The Smartest Way to<br />
            <span className="gradient-text">Analyze Stocks.</span>
          </h1>
          <p className="hero-subtitle animate-on-scroll">
            Turn any ticker into a comprehensive AI-powered analysis in seconds.
          </p>
          <p className="hero-tagline animate-on-scroll">
            Zero manual research. Fully autonomous. <span className="highlight">Voice-activated.</span>
          </p>
          
          <div className="hero-cta-group animate-on-scroll">
            <a href="https://your-demo-url.com" target="_blank" rel="noopener noreferrer" className="cta-primary">
              <svg className="play-icon" viewBox="0 0 24 24" fill="none">
                <path d="M8 5v14l11-7z" fill="currentColor"/>
              </svg>
              Try Demo
            </a>
            <button className="cta-secondary">Watch 1-min Demo</button>
          </div>

          <div className="hero-tags animate-on-scroll">
            <span className="tag">🎙️ Voice Activated</span>
            <span className="tag">🧠 Multi-Agent AI</span>
            <span className="tag">🎧 Podcast Output</span>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section id="problem" className="problem-section">
        <div className="section-container">
          <div className="section-header animate-on-scroll">
            <span className="section-label">The Problem</span>
            <h2 className="section-title">Retail Investor<br /><span className="gradient-text">Struggles</span></h2>
          </div>

          <div className="stats-banner animate-on-scroll">
            <div className="stat-highlight">
              <span className="stat-icon">📊</span>
              <div className="stat-content">
                <span className="stat-label">Did You Know?</span>
                <p className="stat-text">The average 10-K report is <strong>200+ pages</strong> of dense financial data that takes analysts days to process.</p>
              </div>
            </div>
          </div>

          {/* Auto-scrolling Testimonials */}
          <div className="testimonials-section">
            <div className="scroll-header">
              <span className="scroll-title">What Investors Are Saying</span>
            </div>
            <div 
              className={`testimonials-carousel ${isPaused ? 'paused' : ''}`}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div className="testimonials-track">
                {/* First set */}
                {testimonials.map((t, i) => (
                  <div key={i} className="testimonial-card">
                    <div className="card-source">{t.source}</div>
                    <div className="testimonial-quote">"{t.quote}"</div>
                    <div className="testimonial-author">
                      <div className="author-avatar">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${t.avatar}`} alt={t.name} />
                      </div>
                      <div className="author-info">
                        <span className="author-name">{t.name}</span>
                        <span className="author-role">{t.role}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {/* Duplicate for seamless loop */}
                {testimonials.map((t, i) => (
                  <div key={`dup-${i}`} className="testimonial-card">
                    <div className="card-source">{t.source}</div>
                    <div className="testimonial-quote">"{t.quote}"</div>
                    <div className="testimonial-author">
                      <div className="author-avatar">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${t.avatar}`} alt={t.name} />
                      </div>
                      <div className="author-info">
                        <span className="author-name">{t.name}</span>
                        <span className="author-role">{t.role}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <p className="carousel-hint">Hover over cards to pause</p>
          </div>

          <div className="comparison-section animate-on-scroll">
            <h3 className="comparison-title">The Reality Check</h3>
            <div className="comparison-cards">
              <div className="comparison-card old-way">
                <div className="comparison-header">
                  <span className="comparison-label">Manual Research</span>
                  <span className="comparison-time bad">~6 Hours</span>
                </div>
                <ul className="comparison-list">
                  <li>❌ Read 200+ page reports</li>
                  <li>❌ Cross-reference news manually</li>
                  <li>❌ Miss hidden risks</li>
                </ul>
              </div>
              
              <div className="comparison-card new-way">
                <div className="comparison-header">
                  <span className="comparison-label">With Cypher</span>
                  <span className="comparison-time good">≤ 2 Min</span>
                </div>
                <ul className="comparison-list">
                  <li>✓ Instant AI analysis</li>
                  <li>✓ Real-time cross-checking</li>
                  <li>✓ Risk detection in plain English</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section id="solution" className="solution-section">
        <div className="section-container">
          <div className="section-header animate-on-scroll">
            <span className="section-label">The Solution</span>
            <h2 className="section-title">Why <span className="gradient-text">Cypher?</span></h2>
          </div>

          <div className="features-grid">
            <div className="feature-card animate-on-scroll">
              <div className="feature-icon">🎙️</div>
              <h3>Voice-First Interface</h3>
              <p>Just say "Analyze NVIDIA" and get a complete breakdown instantly.</p>
            </div>

            <div className="feature-card animate-on-scroll">
              <div className="feature-icon">🔍</div>
              <h3>Skeptic Engine™</h3>
              <p>Our AI <strong>challenges</strong> company claims against real-time news.</p>
            </div>

            <div className="feature-card animate-on-scroll">
              <div className="feature-icon">🎧</div>
              <h3>Podcast Generation</h3>
              <p>Get a "Bull vs. Bear" debate podcast. Listen during your commute.</p>
            </div>

            <div className="feature-card animate-on-scroll">
              <div className="feature-icon">⚡</div>
              <h3>Real-Time Processing</h3>
              <p>Processes the latest SEC filings and news. Always current.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - Cinematic Steps */}
      <section id="features" className="features-section" ref={stepsRef}>
        <div className="section-container">
          <div className="section-header animate-on-scroll">
            <span className="section-label">How It Works</span>
            <h2 className="section-title">The 3-Part <span className="gradient-text">Engine</span></h2>
          </div>

          <div className="engine-showcase">
            {/* Step Content */}
            <div className="step-panels">
              <div className={`step-panel ${activeStep === 0 ? 'active' : ''} ${activeStep > 0 ? 'passed' : ''}`}>
                <div className={`step-number-indicator ${activeStep >= 0 ? 'active' : ''}`}>
                  <span>01</span>
                  <div className="step-line"></div>
                </div>
                <div className="panel-content">
                  <div className="panel-header">
                    <span className="panel-tag">STEP 01</span>
                    <h3>The Harvester Agent</h3>
                  </div>
                  <p className="panel-subtitle">Autonomous Data Collection</p>
                  <p className="panel-desc">
                    Instantly locates, downloads, and parses the latest SEC 10-K filings and company websites for select stocks. 
                    Extracts financial metrics, risk factors, key disclosures, and web-based information without human intervention.
                  </p>
                  <div className="panel-metrics">
                    <div className="metric">
                      <span className="metric-value">200+</span>
                      <span className="metric-label">Pages Processed</span>
                    </div>
                    <div className="metric">
                      <span className="metric-value">&lt;30s</span>
                      <span className="metric-label">Processing Time</span>
                    </div>
                  </div>
                </div>
                <div className="panel-visual">
                  <div className="visual-box">
                    <div className="data-stream">
                      <div className="stream-line"></div>
                      <div className="stream-line"></div>
                      <div className="stream-line"></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className={`step-panel ${activeStep === 1 ? 'active' : ''} ${activeStep > 1 ? 'passed' : ''} ${activeStep < 1 ? 'upcoming' : ''}`}>
                <div className={`step-number-indicator ${activeStep >= 1 ? 'active' : ''}`}>
                  <span>02</span>
                  <div className="step-line"></div>
                </div>
                <div className="panel-content">
                  <div className="panel-header">
                    <span className="panel-tag">STEP 02</span>
                    <h3>The Skeptic Engine</h3>
                  </div>
                  <p className="panel-subtitle">Adversarial Analysis</p>
                  <p className="panel-desc">
                    Two AI analysts debate your stock - presenting both perspectives for informed decisions. Also surfaces official/related sites for the ticker when available.
                  </p>
                </div>
                <div className="panel-visual">
                  <div className="analyst-cards">
                    <div className="analyst-card bull-card">
                      <div className="analyst-header">
                        <span className="analyst-icon">📈</span>
                        <span className="analyst-name">BULL</span>
                      </div>
                      <p className="analyst-desc">Optimistic investor</p>
                      <div className="analyst-tags">
                        <span>Growth</span>
                        <span>Revenue</span>
                        <span>Opportunity</span>
                      </div>
                    </div>
                    <div className="analyst-card bear-card">
                      <div className="analyst-header">
                        <span className="analyst-icon">📉</span>
                        <span className="analyst-name">BEAR</span>
                      </div>
                      <p className="analyst-desc">Skeptical analyst</p>
                      <div className="analyst-tags">
                        <span>Risks</span>
                        <span>Red Flags</span>
                        <span>Valuations</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className={`step-panel ${activeStep === 2 ? 'active' : ''} ${activeStep < 2 ? 'upcoming' : ''}`}>
                <div className={`step-number-indicator ${activeStep >= 2 ? 'active' : ''}`}>
                  <span>03</span>
                </div>
                <div className="panel-content">
                  <div className="panel-header">
                    <span className="panel-tag">STEP 03</span>
                    <h3>The Broadcast Engine</h3>
                  </div>
                  <p className="panel-subtitle">Multi-Modal Delivery</p>
                  <p className="panel-desc">
                    Generates a dynamic podcast debate with AI hosts presenting bull and bear cases. 
                    Synchronized with visual dashboards for complete understanding.
                  </p>
                  <div className="panel-metrics">
                    <div className="metric">
                      <span className="metric-value">10min</span>
                      <span className="metric-label">Podcast Length</span>
                    </div>
                    <div className="metric">
                      <span className="metric-value">2</span>
                      <span className="metric-label">AI Hosts</span>
                    </div>
                  </div>
                </div>
                <div className="panel-visual">
                  <div className="visual-box">
                    <div className="waveform-display">
                      {[...Array(20)].map((_, i) => (
                        <div key={i} className="wave-bar-mini" style={{ animationDelay: `${i * 0.05}s` }}></div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Section */}
      <section id="architecture" className="architecture-section">
        <div className="section-container">
          <div className="section-header animate-on-scroll">
            <span className="section-label">Tech Stack</span>
            <h2 className="section-title">System <span className="gradient-text">Architecture</span></h2>
            <p className="section-subtitle">Enterprise-grade infrastructure powering intelligent analysis</p>
          </div>

          <div className="arch-diagram animate-on-scroll">
            {/* Frontend Layer */}
            <div className="arch-layer">
              <div className="layer-label">FRONTEND</div>
              <div className="arch-card main-card">
                <div className="main-card-icon">🖥️</div>
                <h4>Cypher Dashboard</h4>
                <p>Next.js 14 • React • TailwindCSS</p>
                <div className="arch-tags">
                  <span className="arch-tag">Voice Input</span>
                  <span className="arch-tag">Real-time Sync</span>
                  <span className="arch-tag">Podcast Player</span>
                </div>
              </div>
            </div>

            <div className="arch-connector">
              <div className="connector-line"></div>
              <div className="connector-dot"></div>
              <span className="connector-label">API Calls</span>
            </div>

            {/* AI Backend Layer */}
            <div className="arch-layer">
              <div className="layer-label">AI BACKEND</div>
              <div className="arch-cards-row">
                <div className="arch-card mini">
                  <div className="card-badge brain">THE BRAIN</div>
                  <h4>Claude 4</h4>
                  <p>Adversarial reasoning & debate generation</p>
                </div>
                <div className="arch-card mini">
                  <div className="card-badge voice">THE VOICE</div>
                  <h4>ElevenLabs API</h4>
                  <p>Multi-host podcast audio synthesis</p>
                </div>
                <div className="arch-card mini">
                  <div className="card-badge finder">THE FINDER</div>
                  <h4>Tavily Search</h4>
                  <p>Real-time news aggregation</p>
                </div>
                <div className="arch-card mini">
                  <div className="card-badge data">THE DATA</div>
                  <h4>Convex DB</h4>
                  <p>Real-time sync & storage</p>
                </div>
              </div>
            </div>

            <div className="arch-connector">
              <div className="connector-line"></div>
              <div className="connector-dot"></div>
              <span className="connector-label">Data Flow</span>
            </div>

            {/* External APIs Layer */}
            <div className="arch-layer">
              <div className="layer-label">EXTERNAL APIs</div>
              <div className="arch-card main-card external">
                <div className="external-apis">
                  <div className="external-api">
                    <span className="api-icon">📊</span>
                    <div>
                      <h5>SEC EDGAR & Websites</h5>
                      <p>10-K filings + company web data</p>
                    </div>
                    <span className="api-status success">200 OK</span>
                  </div>
                  <div className="external-api">
                    <span className="api-icon">📰</span>
                    <div>
                      <h5>News APIs</h5>
                      <p>Real-time market news</p>
                    </div>
                    <span className="api-status success">Live</span>
                  </div>
                  <div className="external-api">
                    <span className="api-icon">📈</span>
                    <div>
                      <h5>Market Data</h5>
                      <p>Stock prices & metrics</p>
                    </div>
                    <span className="api-status success">Streaming</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Section */}
      <section id="impact" className="impact-section">
        <div className="section-container">
          <div className="section-header animate-on-scroll">
            <span className="section-label">Impact</span>
            <h2 className="section-title">By The <span className="gradient-text">Numbers</span></h2>
          </div>

          <div className="impact-stats">
            <div className="impact-stat animate-on-scroll">
              <div className="stat-number"><AnimatedCounter end={60} suffix="M+" /></div>
              <div className="stat-label">Retail Investors</div>
            </div>
            <div className="impact-stat animate-on-scroll">
              <div className="stat-number"><AnimatedCounter end={99} suffix="%" /></div>
              <div className="stat-label">Time Saved</div>
            </div>
            <div className="impact-stat animate-on-scroll">
              <div className="stat-number"><AnimatedCounter end={24} suffix="/7" /></div>
              <div className="stat-label">Always Available</div>
            </div>
          </div>

          <div className="pricing-section">
            <h3 className="pricing-title animate-on-scroll">Pricing</h3>
            <div className="pricing-cards">
              <div className="pricing-card animate-on-scroll">
                <div className="pricing-badge">PRO</div>
                <div className="pricing-price">
                  <span className="currency">$</span>
                  <span className="amount">99</span>
                  <span className="period">/mo</span>
                </div>
                <ul className="pricing-features">
                  <li>✓ Unlimited queries</li>
                  <li>✓ Podcast generation</li>
                  <li>✓ Risk detection</li>
                </ul>
                <button className="pricing-cta">Start Free Trial</button>
              </div>

              <div className="pricing-card featured animate-on-scroll">
                <div className="pricing-badge cyan">ENTERPRISE</div>
                <div className="pricing-price">
                  <span className="amount">Custom</span>
                </div>
                <ul className="pricing-features">
                  <li>✓ API access</li>
                  <li>✓ White-label</li>
                  <li>✓ Dedicated support</li>
                </ul>
                <button className="pricing-cta">Contact Sales</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid Summary Section */}
      <section id="summary" className="bento-section">
        <div className="bento-container">
          <div className="bento-grid">
            {/* Voice Input Card */}
            <div className="bento-card bento-voice">
              <div className="voice-header">
                <span className="voice-badge">Voice-First</span>
              </div>
              <div className="voice-command">
                <span className="voice-icon">◉</span>
                <span className="voice-text">"Analyze NVIDIA"</span>
              </div>
              <div className="voice-response">
                <span className="response-label">Instant AI Analysis</span>
              </div>
            </div>

            {/* Skeptic Engine Card */}
            <div className="bento-card bento-skeptic">
              <div className="skeptic-header">
                <span className="skeptic-badge">Skeptic Engine™</span>
              </div>
              <div className="skeptic-content">
                <p className="skeptic-desc">AI <strong>challenges</strong> company claims against real-time news</p>
              </div>
              <div className="skeptic-visual">
                <div className="claim-box">
                  <span className="claim-label">Claim</span>
                  <span className="claim-icon">→</span>
                  <span className="verify-label">Verify</span>
                </div>
              </div>
            </div>

            {/* Main Feature Card */}
            <div className="bento-card bento-main-feature">
              <div className="main-header">
                <span className="main-badge">Core Feature</span>
              </div>
              <div className="main-content">
                <h3 className="main-title">
                  200+ Page<br/>
                  <span className="gradient-highlight">10-K Reports</span>
                </h3>
                <p className="main-desc">Analyzed in under 2 minutes</p>
              </div>
              <div className="main-visual">
                <div className="doc-stack">
                  <div className="doc doc-1"></div>
                  <div className="doc doc-2"></div>
                  <div className="doc doc-3"></div>
                </div>
                <div className="arrow-down">↓</div>
                <div className="result-badge">AI Summary</div>
              </div>
            </div>

            {/* Podcast Card */}
            <div className="bento-card bento-podcast">
              <div className="podcast-header">
                <span className="podcast-badge">Audio Output</span>
              </div>
              <div className="podcast-content">
                <h4>Bull vs Bear</h4>
                <p>Debate Podcast</p>
              </div>
              <div className="podcast-visual">
                <div className="podcast-bars">
                  {[...Array(20)].map((_, i) => (
                    <div 
                      key={i} 
                      className="podcast-bar"
                      style={{ height: `${8 + Math.sin(i * 0.6) * 16}px` }}
                    ></div>
                  ))}
                </div>
              </div>
              <span className="podcast-label">Listen on commute</span>
            </div>

            {/* Speed Comparison Card */}
            <div className="bento-card bento-speed">
              <div className="speed-comparison">
                <div className="speed-old">
                  <span className="speed-time">6h</span>
                  <span className="speed-label">Manual</span>
                </div>
                <div className="speed-arrow">→</div>
                <div className="speed-new">
                  <span className="speed-time">2m</span>
                  <span className="speed-label">Cypher</span>
                </div>
              </div>
              <span className="speed-savings">180x Faster</span>
            </div>

            {/* Multi-Agent Card */}
            <div className="bento-card bento-agents">
              <div className="agents-header">
                <span className="agents-badge">Multi-Agent AI</span>
              </div>
              <div className="agents-grid">
                <div className="agent">
                  <span className="agent-icon">◈</span>
                  <span>Collector</span>
                </div>
                <div className="agent">
                  <span className="agent-icon">◈</span>
                  <span>Analyst</span>
                </div>
                <div className="agent">
                  <span className="agent-icon">◈</span>
                  <span>Skeptic</span>
                </div>
                <div className="agent">
                  <span className="agent-icon">◈</span>
                  <span>Narrator</span>
                </div>
              </div>
            </div>

            {/* Data Sources Card */}
            <div className="bento-card bento-sources">
              <div className="sources-header">
                <span className="sources-badge">Real-Time Data</span>
              </div>
              <div className="sources-list">
                <div className="source-item">SEC Filings</div>
                <div className="source-item">News APIs</div>
                <div className="source-item">Market Data</div>
              </div>
              <span className="sources-label">Always Current</span>
            </div>

            {/* Powered By Card */}
            <div className="bento-card bento-powered">
              <div className="powered-content">
                <span className="powered-label">Powered by</span>
                <span className="powered-name">Claude 4.0</span>
                <span className="powered-sub">Opus</span>
                <span className="powered-features">200K context window • Powerful reasoning • Links to official stock sites</span>
              </div>
            </div>

            {/* Brand Card */}
            <div className="bento-card bento-brand">
              <div className="brand-icon">◈</div>
              <span className="brand-text">Cypher</span>
              <span className="brand-tagline">Decode the Market</span>
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="bento-cta animate-on-scroll">
            <h2>Ready to decode the market?</h2>
            <p>Join thousands of investors using Cypher AI</p>
            <button className="cta-primary large">Get Started Free</button>
          </div>
        </div>

        {/* Flowing Company Logos Marquee */}
        <div 
          className="marquee-section"
          onWheel={handleMarqueeWheel}
        >
          <div 
            className="marquee-track"
            ref={marqueeRef}
            style={{ transform: `translateX(-${marqueeOffset}px)` }}
          >
            <div className="marquee-content">
              <div className="logo-item bloomberg">Bloomberg</div>
              <div className="logo-item reuters">Reuters</div>
              <div className="logo-item yahoo">Yahoo! Finance</div>
              <div className="logo-item cnbc">CNBC</div>
              <div className="logo-item sec">SEC EDGAR</div>
              <div className="logo-item wsj">WSJ</div>
              <div className="logo-item marketwatch">MarketWatch</div>
              <div className="logo-item seekingalpha">Seeking Alpha</div>
              <div className="logo-item morningstar">Morningstar</div>
              <div className="logo-item finviz">FINVIZ</div>
            </div>
            <div className="marquee-content" aria-hidden="true">
              <div className="logo-item bloomberg">Bloomberg</div>
              <div className="logo-item reuters">Reuters</div>
              <div className="logo-item yahoo">Yahoo! Finance</div>
              <div className="logo-item cnbc">CNBC</div>
              <div className="logo-item sec">SEC EDGAR</div>
              <div className="logo-item wsj">WSJ</div>
              <div className="logo-item marketwatch">MarketWatch</div>
              <div className="logo-item seekingalpha">Seeking Alpha</div>
              <div className="logo-item morningstar">Morningstar</div>
              <div className="logo-item finviz">FINVIZ</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="main-footer">
        <div className="footer-container">
          <div className="footer-brand">
            <div className="footer-logo">
              <span className="logo-icon">◈</span>
              <span className="logo-text">Cypher</span>
            </div>
            <p>The Future of Financial Intelligence</p>
          </div>
          <div className="footer-links">
            <div className="footer-column">
              <h4>Product</h4>
              <a href="#features">Features</a>
              <a href="#solution">Solution</a>
              <a href="#impact">Pricing</a>
            </div>
            <div className="footer-column">
              <h4>Company</h4>
              <a href="#">About</a>
              <a href="#">Careers</a>
              <a href="#">Contact</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2024 Cypher AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default CypherPitch;
