# Dashboard Analyzer - Firefox Extension

AI-powered dashboard analysis using Claude Sonnet 4.5. Capture any dashboard screenshot and get instant, expert-level insights.

## About This Firefox Version

This is a Firefox extension that captures screenshots of dashboards and data visualizations, then uses Anthropic's Claude AI to provide expert-level analysis, insights, and recommendations. The extension offers multiple analysis types (comprehensive, quick insights, metrics focus, and trends) and maintains a local history of your analyses.

**Why Firefox?** This Firefox version was created because Salesforce manages our Google Chrome browser when signed in with a work profile. To test and demonstrate this extension on work laptops, a Firefox version was needed since we have more agency in that browser - many people don't use it as their default and haven't logged in with a work profile. If you've signed in to a work profile in Chrome and can't test the Chrome version on your computer, use this Firefox version instead.

## Features

- 📊 **Instant Analysis**: Capture and analyze dashboards with one click
- 🎯 **Multiple Analysis Types**: Comprehensive, quick insights, metrics focus, or trends
- 💾 **History Tracking**: Save and revisit past analyses
- 🎨 **Beautiful Sidebar**: Results displayed in an elegant sidebar overlay
- 🔐 **Secure**: Your API key stored locally, never shared

## Installation

### From Source (Development)

1. **Get an Anthropic API Key**
   - Visit [console.anthropic.com](https://console.anthropic.com/)
   - Create an account and generate an API key
   - You'll need this to analyze dashboards

2. **Install the Extension**
   - Open Firefox
   - Navigate to `about:debugging#/runtime/this-firefox`
   - Click "Load Temporary Add-on"
   - Navigate to the `dashboard-analyzer` folder
   - Select `manifest.json`

3. **Configure Your API Key**
   - Click the Dashboard Analyzer icon in your toolbar
   - Paste your Anthropic API key
   - Choose your preferred analysis type
   - You're ready to go!

## Usage

### Analyzing a Dashboard

1. Navigate to any page with a dashboard or data visualization
2. Click the Dashboard Analyzer extension icon
3. Click "Analyze Page"
4. Wait a few seconds while Claude analyzes the screenshot
5. View results in the sidebar that appears

### Analysis Types

- **Comprehensive Analysis**: Full breakdown of insights, metrics, and recommendations
- **Quick Insights**: Top 3 insights and one critical action item
- **Metrics Focus**: Deep dive into KPIs, performance, and targets
- **Trends & Patterns**: Time-based analysis, seasonality, and predictions

### Viewing History

1. Click the extension icon
2. Click "History"
3. Browse past analyses
4. Click any item to view full details

## What Makes a Good Dashboard to Analyze?

Best results with:
- Business intelligence dashboards (Tableau, Power BI, Looker, etc.)
- Analytics platforms (Google Analytics, Salesforce, etc.)
- Monitoring dashboards (Grafana, Datadog, etc.)
- Custom data visualizations
- Reports with charts, tables, and metrics

## Privacy & Security

- ✅ API key stored locally in your browser
- ✅ Screenshots processed by Anthropic's Claude API
- ✅ History stored locally on your device
- ✅ No third-party tracking or analytics
- ✅ No data collected by the extension

## Technical Details

- **Model**: Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)
- **Max Tokens**: 2048 per analysis
- **History Limit**: 50 most recent analyses
- **Permissions**: 
  - `activeTab`: Capture screenshots
  - `storage`: Save API key and history
  - `<all_urls>`: Inject sidebar on any page

## Troubleshooting

### "Please enter your API key"
Make sure you've pasted a valid Anthropic API key in the extension popup.

### "API error: 401"
Your API key is invalid or expired. Generate a new one at console.anthropic.com.

### "API error: 429"
You've hit rate limits. Wait a few minutes or upgrade your Anthropic plan.

### Sidebar won't appear
Try refreshing the page and analyzing again. Some sites with strict CSP may block the sidebar.

### Analysis seems incomplete
The screenshot might be cropped. Try zooming out to fit more of the dashboard in view.

## Development

### File Structure
```
dashboard-analyzer/
├── manifest.json          # Extension configuration
├── background.js          # API calls and coordination
├── content.js            # Page injection support
├── popup/
│   ├── popup.html        # Extension popup UI
│   └── popup.js          # Popup logic
├── sidebar/
│   ├── sidebar.html      # Analysis results display
│   └── sidebar.js        # Sidebar logic
└── icons/                # Extension icons
```

### Building for Production

For a production release:

1. Update version in `manifest.json`
2. Test thoroughly on various dashboards
3. Package: `cd dashboard-analyzer && zip -r ../dashboard-analyzer.zip .`
4. Submit to [addons.mozilla.org](https://addons.mozilla.org/)

## Cost Estimates

Using Claude Sonnet 4.5:
- Input: $3 per million tokens (~$0.006 per screenshot)
- Output: $15 per million tokens (~$0.03 per analysis)
- **Average cost per analysis: ~$0.035**

Most dashboards = 1 analysis. Budget approximately $3 for 100 analyses.

## Roadmap

Future enhancements:
- [ ] Export analysis to PDF/Markdown
- [ ] Compare multiple dashboards
- [ ] Custom analysis prompts
- [ ] Batch analysis mode
- [ ] Integration with Notion/Google Docs
- [ ] Keyboard shortcuts
- [ ] Dark mode

## Credits

Built with:
- [Claude Sonnet 4.5](https://www.anthropic.com/claude) by Anthropic
- Firefox WebExtensions API
- Modern JavaScript (ES2020+)

## License

MIT License - Feel free to modify and distribute!

## Support

Questions? Issues? Suggestions?
- Check existing GitHub issues
- Open a new issue with details
- Include browser version and error messages

---

**Happy analyzing! 📊**
