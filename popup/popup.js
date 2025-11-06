// popup.js - Handle popup interactions

document.addEventListener('DOMContentLoaded', async () => {
  // Load saved API key
  const stored = await browser.storage.local.get(['apiKey', 'analysisType']);
  if (stored.apiKey) {
    document.getElementById('apiKey').value = stored.apiKey;
  }
  if (stored.analysisType) {
    document.getElementById('analysisType').value = stored.analysisType;
  }
  
  // Save API key on change
  document.getElementById('apiKey').addEventListener('change', async (e) => {
    await browser.storage.local.set({ apiKey: e.target.value });
    showStatus('API key saved', 'success');
  });
  
  // Save analysis type on change
  document.getElementById('analysisType').addEventListener('change', async (e) => {
    await browser.storage.local.set({ analysisType: e.target.value });
  });
  
  // Analyze button
  document.getElementById('analyzeBtn').addEventListener('click', async () => {
    const apiKey = document.getElementById('apiKey').value;
    const analysisType = document.getElementById('analysisType').value;
    
    if (!apiKey) {
      showStatus('Please enter your API key', 'error');
      return;
    }
    
    showStatus('Capturing screenshot...', 'info');
    document.getElementById('analyzeBtn').disabled = true;
    
    try {
      // Get active tab
      const tabs = await browser.tabs.query({ active: true, currentWindow: true });
      const tab = tabs[0];
      
      // Capture screenshot
      const screenshot = await browser.tabs.captureVisibleTab(null, { format: 'png' });
      
      showStatus('Analyzing with Claude...', 'info');
      
      // Send to background script for analysis
      const response = await browser.runtime.sendMessage({
        action: 'analyze',
        screenshot: screenshot,
        analysisType: analysisType,
        apiKey: apiKey,
        url: tab.url,
        title: tab.title
      });
      
      if (response.success) {
        showStatus('Analysis complete! Opening results...', 'success');
        
        // Open sidebar with results
        await browser.runtime.sendMessage({
          action: 'showResults',
          analysis: response.analysis,
          screenshot: screenshot,
          metadata: {
            url: tab.url,
            title: tab.title,
            timestamp: new Date().toISOString()
          }
        });
        
        window.close();
      } else {
        showStatus(response.error || 'Analysis failed', 'error');
      }
    } catch (error) {
      showStatus(`Error: ${error.message}`, 'error');
    } finally {
      document.getElementById('analyzeBtn').disabled = false;
    }
  });
  
  // History button
  document.getElementById('historyBtn').addEventListener('click', async () => {
    await browser.runtime.sendMessage({
      action: 'showHistory'
    });
    window.close();
  });
});

function showStatus(message, type) {
  const statusEl = document.getElementById('status');
  statusEl.textContent = message;
  statusEl.className = `status ${type}`;
  statusEl.style.display = 'block';
  
  if (type === 'success') {
    setTimeout(() => {
      statusEl.style.display = 'none';
    }, 3000);
  }
}
