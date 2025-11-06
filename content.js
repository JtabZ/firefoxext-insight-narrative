// content.js - Injected into pages for sidebar support

// Listen for messages from the sidebar iframe
window.addEventListener('message', (event) => {
  if (event.data.action === 'closeSidebar') {
    const sidebar = document.getElementById('dashboard-analyzer-sidebar');
    if (sidebar) {
      sidebar.remove();
    }
  }
});

console.log('Dashboard Analyzer: Content script loaded');
