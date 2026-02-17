# Setup Guide

## Quick Start

### 1. Using Node.js Server (Recommended)

```bash
# Navigate to html directory
cd html

# Start server (no installation needed if Node.js is installed)
node server.js

# Or use npm script
npm start
```

Server will start on `http://localhost:8000`

### 2. Using Python

```bash
cd html
python -m http.server 8000
```

### 3. Using VS Code Live Server

1. Install "Live Server" extension
2. Right-click `index.html`
3. Select "Open with Live Server"

## File Structure

```
html/
├── index.html              # Landing page
├── login.html              # Login page
├── README.md               # Main documentation
├── SETUP.md                # This file
├── CONVERSION_SUMMARY.md   # Conversion details
├── server.js               # Simple HTTP server
├── package.json            # Node.js config
├── staff/                  # Staff pages
├── student/                # Student pages
├── hod/                    # HOD pages
└── js/                     # JavaScript modules
    ├── api.js              # API utilities
    ├── auth.js             # Authentication utilities
    ├── init.js             # Shared initialization
    ├── utils.js            # Utility functions
    ├── login.js            # Login functionality
    └── components/         # Reusable components
```

## Configuration

### API Endpoints

Edit `js/api.js` to configure your API base URL:

```javascript
const API_BASE_URL = '/api'; // Change to your API URL
```

### Authentication

The authentication system uses localStorage by default. To integrate with your backend:

1. Update `js/api.js` - modify `authAPI.login()` to match your API
2. Update `js/auth.js` - modify session management if needed
3. Update `js/login.js` - ensure it calls your authentication endpoint

## Testing

### Demo Accounts

The login page includes demo account buttons:
- **Student**: raj@college.edu / student123
- **Staff**: dr.sharma@college.edu / staff123
- **HOD**: admin@college.edu / admin123

### Mock Data

All pages currently use mock data. To test with real data:

1. Set up your backend API
2. Update API calls in JavaScript files
3. Configure CORS if needed

## Troubleshooting

### CORS Errors

If you see CORS errors when calling APIs:
- Configure your backend to allow requests from your frontend origin
- Or use a proxy server

### Module Import Errors

- Make sure you're serving over HTTP (not file://)
- Check that all file paths are correct
- Verify JavaScript files are in the correct locations

### Styles Not Loading

- Check CSS file paths in HTML files
- Verify CSS files exist in `../src/` directory
- Check browser console for 404 errors

## Development

### Adding New Pages

1. Create HTML file in appropriate directory
2. Include necessary CSS files
3. Create corresponding JavaScript file in `js/`
4. Import and use components from `js/components/`

### Adding New Components

1. Create component file in `js/components/`
2. Export functions that create/return DOM elements
3. Import and use in page JavaScript files

### API Integration

1. Add API functions to `js/api.js`
2. Import and use in page JavaScript files
3. Replace mock data functions with API calls

## Production Deployment

### Static Hosting

This HTML version can be deployed to any static hosting service:
- Netlify
- Vercel
- GitHub Pages
- AWS S3 + CloudFront
- Any web server

### Build Steps (Optional)

If you want to minify/bundle for production:

```bash
# Install bundler (e.g., esbuild)
npm install -g esbuild

# Bundle JavaScript files
esbuild js/**/*.js --bundle --outdir=dist/js --format=esm
```

### Environment Variables

For production, you may want to:
- Set API_BASE_URL as environment variable
- Use different API endpoints
- Configure authentication differently

## Next Steps

1. ✅ Set up local server
2. ✅ Test all pages
3. ⬜ Integrate with backend API
4. ⬜ Configure authentication
5. ⬜ Add error handling
6. ⬜ Deploy to production

## Support

For issues or questions:
1. Check browser console for errors
2. Check network tab for failed requests
3. Review `CONVERSION_SUMMARY.md` for conversion details
4. Review `README.md` for general information

