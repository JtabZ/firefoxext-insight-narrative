// background.js - Handle API calls and coordination

browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'analyze') {
    analyzeScreenshot(message)
      .then(result => sendResponse(result))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Keep channel open for async response
  }
  
  if (message.action === 'showResults') {
    openResultsSidebar(message.analysis, message.screenshot, message.metadata);
    return false;
  }
  
  if (message.action === 'showHistory') {
    openHistorySidebar();
    return false;
  }
});

async function analyzeScreenshot({ screenshot, analysisType, apiKey, url, title }) {
  const prompts = {
    comprehensive: `You are an expert data analyst. Analyze this dashboard and explain:
1. **What This Shows**: What's the main story or business question this dashboard answers?
2. **Key Insights**: What are the most important insights visible in the data? What patterns, trends, or anomalies stand out?
3. **Metrics & Context**: What metrics are being tracked and what do they tell us about the business?
4. **Deeper Analysis**: What additional questions or drill-downs would reveal more valuable insights?
Be concise and focus on the data story, not just describing the visuals.`,
    
    quick: `Analyze this dashboard and provide:
1. The main business question it answers
2. Top 3 most important insights
3. One critical action item based on the data`,
    
    metrics: `Focus on the metrics in this dashboard:
1. What KPIs are being tracked?
2. Which metrics are performing well/poorly?
3. What targets or benchmarks are visible?
4. What metric relationships or correlations stand out?`,
    
    trends: `Analyze trends and patterns in this dashboard:
1. What time-based trends are visible?
2. What patterns or anomalies stand out?
3. What seasonal or cyclical behaviors appear?
4. What predictions or forecasts can be inferred?`
  };
  
  const prompt = prompts[analysisType] || prompts.comprehensive;
  
  // Convert base64 to proper format for Claude
  const base64Data = screenshot.split(',')[1];
  
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 2048,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: 'image/png',
                  data: base64Data
                }
              },
              {
                type: 'text',
                text: prompt
              }
            ]
          }
        ]
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `API error: ${response.status}`);
    }
    
    const data = await response.json();
    const analysis = data.content[0].text;
    
    // Save to history
    await saveToHistory({
      analysis,
      screenshot,
      url,
      title,
      analysisType,
      timestamp: new Date().toISOString()
    });
    
    return { success: true, analysis };
    
  } catch (error) {
    console.error('Analysis error:', error);
    return { success: false, error: error.message };
  }
}

async function saveToHistory(entry) {
  const { history = [] } = await browser.storage.local.get('history');
  
  // Keep last 50 analyses
  const newHistory = [entry, ...history].slice(0, 50);
  
  await browser.storage.local.set({ history: newHistory });
}

async function openResultsSidebar(analysis, screenshot, metadata) {
  // Store current analysis for sidebar to retrieve
  await browser.storage.local.set({ currentAnalysis: { analysis, screenshot, metadata } });
  
  // Get active tab
  const tabs = await browser.tabs.query({ active: true, currentWindow: true });
  const tab = tabs[0];
  
  // Inject or reuse sidebar
  await browser.tabs.executeScript(tab.id, {
    code: `
      if (!document.getElementById('dashboard-analyzer-sidebar')) {
        const sidebar = document.createElement('iframe');
        sidebar.id = 'dashboard-analyzer-sidebar';
        sidebar.src = browser.runtime.getURL('sidebar/sidebar.html');
        sidebar.style.cssText = \`
          position: fixed;
          top: 0;
          right: 0;
          width: 500px;
          height: 100vh;
          border: none;
          border-left: 2px solid #ddd;
          z-index: 2147483647;
          background: white;
          box-shadow: -2px 0 10px rgba(0,0,0,0.1);
        \`;
        document.body.appendChild(sidebar);
      }
      // If sidebar already exists, it will auto-update via storage listener
    `
  });
}

async function openHistorySidebar() {
  await browser.storage.local.set({ showHistory: true });
  
  const tabs = await browser.tabs.query({ active: true, currentWindow: true });
  const tab = tabs[0];
  
  await browser.tabs.executeScript(tab.id, {
    code: `
      if (!document.getElementById('dashboard-analyzer-sidebar')) {
        const sidebar = document.createElement('iframe');
        sidebar.id = 'dashboard-analyzer-sidebar';
        sidebar.src = browser.runtime.getURL('sidebar/sidebar.html');
        sidebar.style.cssText = \`
          position: fixed;
          top: 0;
          right: 0;
          width: 500px;
          height: 100vh;
          border: none;
          border-left: 2px solid #ddd;
          z-index: 2147483647;
          background: white;
          box-shadow: -2px 0 10px rgba(0,0,0,0.1);
        \`;
        document.body.appendChild(sidebar);
      }
      // If sidebar already exists, it will auto-update via storage listener
    `
  });
}
