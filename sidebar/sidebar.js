// sidebar.js - Render analysis results and history

document.addEventListener('DOMContentLoaded', async () => {
  // Close button
  document.getElementById('closeBtn').addEventListener('click', () => {
    // Send message to content script to remove sidebar
    window.parent.postMessage({ action: 'closeSidebar' }, '*');
  });
  
  // Initial load
  await loadAndRender();
  
  // Listen for storage changes to auto-update
  browser.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.currentAnalysis) {
      loadAndRender();
    }
  });
});

async function loadAndRender() {
  const { showHistory, currentAnalysis } = await browser.storage.local.get(['showHistory', 'currentAnalysis']);
  
  if (showHistory) {
    await renderHistory();
    await browser.storage.local.remove('showHistory');
  } else if (currentAnalysis) {
    renderAnalysis(currentAnalysis);
  } else {
    renderEmpty();
  }
}

function renderAnalysis({ analysis, screenshot, metadata }) {
  document.getElementById('headerTitle').textContent = '📊 Analysis Results';
  
  const content = document.getElementById('content');
  content.innerHTML = '';
  
  // Screenshot section
  const screenshotDiv = document.createElement('div');
  screenshotDiv.className = 'screenshot-container';
  screenshotDiv.innerHTML = `
    <img src="${screenshot}" alt="Dashboard Screenshot">
    <div class="metadata">
      <div class="metadata-item">
        <span class="metadata-label">Page:</span> ${escapeHtml(metadata.title)}
      </div>
      <div class="metadata-item">
        <span class="metadata-label">URL:</span> ${escapeHtml(metadata.url)}
      </div>
      <div class="metadata-item">
        <span class="metadata-label">Analyzed:</span> ${formatDate(metadata.timestamp)}
      </div>
    </div>
  `;
  content.appendChild(screenshotDiv);
  
  // Analysis section
  const analysisDiv = document.createElement('div');
  analysisDiv.className = 'analysis-container';
  analysisDiv.innerHTML = formatAnalysis(analysis);
  content.appendChild(analysisDiv);
}

async function renderHistory() {
  document.getElementById('headerTitle').textContent = '📜 Analysis History';
  
  const { history = [] } = await browser.storage.local.get('history');
  const content = document.getElementById('content');
  content.innerHTML = '';
  
  if (history.length === 0) {
    renderEmpty();
    return;
  }
  
  const historyContainer = document.createElement('div');
  historyContainer.className = 'history-container';
  
  history.forEach((item, index) => {
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    
    const preview = item.analysis.substring(0, 150).replace(/[#*\n]/g, ' ');
    
    historyItem.innerHTML = `
      <div class="history-item-title">${escapeHtml(item.title)}</div>
      <div class="history-item-meta">
        ${formatDate(item.timestamp)} • ${item.analysisType}
      </div>
      <div class="history-item-preview">${escapeHtml(preview)}...</div>
    `;
    
    historyItem.addEventListener('click', async () => {
      await browser.storage.local.set({ 
        currentAnalysis: {
          analysis: item.analysis,
          screenshot: item.screenshot,
          metadata: {
            url: item.url,
            title: item.title,
            timestamp: item.timestamp
          }
        }
      });
      renderAnalysis({
        analysis: item.analysis,
        screenshot: item.screenshot,
        metadata: {
          url: item.url,
          title: item.title,
          timestamp: item.timestamp
        }
      });
    });
    
    historyContainer.appendChild(historyItem);
  });
  
  content.appendChild(historyContainer);
}

function renderEmpty() {
  const content = document.getElementById('content');
  content.innerHTML = `
    <div class="empty-state">
      <div class="empty-state-icon">📊</div>
      <div>No analysis yet</div>
      <div style="margin-top: 8px; font-size: 12px;">
        Click the extension icon to analyze a dashboard
      </div>
    </div>
  `;
}

function formatAnalysis(text) {
  // Convert markdown-style formatting to HTML
  let html = text;
  
  // Headers
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h2>$1</h2>');
  
  // Bold
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  
  // Paragraphs
  html = html.split('\n\n').map(para => {
    if (para.startsWith('<h') || para.startsWith('<ul') || para.startsWith('<ol')) {
      return para;
    }
    return `<p>${para.replace(/\n/g, '<br>')}</p>`;
  }).join('');
  
  // Lists
  html = html.replace(/^- (.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
  html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');
  
  return html;
}

function formatDate(isoString) {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
