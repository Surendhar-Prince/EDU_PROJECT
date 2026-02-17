# Apex Academic Intelligence - HTML Version

This is the converted HTML/CSS/JavaScript version of the Apex Academic Intelligence platform, converted from the original Next.js/React/TSX codebase for easier understanding and maintenance.

## Quick Start

### Option 1: Python HTTP Server

```bash
# Navigate to the html directory
cd html

# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

Then open `http://localhost:8000` in your browser.

### Option 2: Node.js HTTP Server

```bash
# Install http-server globally (if not already installed)
npm install -g http-server

# Navigate to the html directory
cd html

# Start server
http-server -p 8000
```

Then open `http://localhost:8000` in your browser.

### Option 3: VS Code Live Server

1. Install the "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

## Project Structure

```
html/
├── index.html              # Landing page
├── login.html              # Login page
├── staff/
│   ├── dashboard.html      # Staff dashboard
│   ├── grading.html        # Grading queue
│   ├── grading/
│   │   └── grading.html    # Individual grading page
│   └── assignments/
│       └── create.html     # Create assignment
├── student/
│   ├── dashboard.html      # Student dashboard
│   └── submit/
│       └── submit.html     # Submit assignment
├── hod/
│   └── console.html        # HOD console
└── js/
    ├── utils.js            # Utility functions
    ├── login.js            # Login functionality
    ├── components/         # Reusable components
    │   ├── StatusBadge.js
    │   ├── MetricCard.js
    │   ├── TopBar.js
    │   └── Sidebar.js
    ├── staff-dashboard.js
    ├── student-dashboard.js
    ├── hod-console.js
    ├── grading-queue.js
    ├── grading.js
    ├── create-assignment.js
    └── submit-assignment.js
```

## Features

- **No Build Step Required**: Open directly in browser (with local server)
- **Easy to Understand**: Plain HTML, CSS, and JavaScript
- **Modular Components**: Reusable JavaScript modules
- **Responsive Design**: Works on desktop and mobile
- **Mock Data**: Includes sample data for testing

## Pages

### Public Pages
- **Landing Page** (`index.html`) - Welcome page with login link
- **Login** (`login.html`) - User authentication

### Staff Pages
- **Dashboard** (`staff/dashboard.html`) - Overview of assignments and grading queue
- **Grading Queue** (`staff/grading.html`) - List of pending submissions
- **Grade Submission** (`staff/grading/grading.html?id=1`) - Grade individual submission
- **Create Assignment** (`staff/assignments/create.html`) - Create new assignment

### Student Pages
- **Dashboard** (`student/dashboard.html`) - Student overview with XP and assignments
- **Submit Assignment** (`student/submit/submit.html?id=1`) - Submit work for assignment

### HOD Pages
- **Console** (`hod/console.html`) - Department overview and monitoring

## API Integration

Currently, the pages use mock data. To integrate with your backend:

1. Replace mock functions in JavaScript files with real API calls
2. Update authentication flow in `js/login.js`
3. Configure CORS if serving from different origins
4. Update API endpoints in all JavaScript files

Example:
```javascript
// Replace this:
async function fetchAssignments() {
    return [{ id: '1', title: 'Mock Assignment' }];
}

// With this:
async function fetchAssignments() {
    const res = await fetch('/api/assignments');
    if (!res.ok) throw new Error('Failed to fetch');
    return await res.json();
}
```

## Authentication

The login page currently uses mock authentication. To integrate:

1. Update `js/login.js` to call your authentication API
2. Store session/token in localStorage or cookies
3. Add authentication checks to protected pages
4. Redirect to login if not authenticated

## Styling

- CSS files are in `../src/app/globals.css` and `../src/styles/`
- Uses CSS variables for theming
- Tailwind classes are used (requires Tailwind setup or use the CSS directly)

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- ES6 modules required
- Must be served over HTTP (not file://)

## Development Tips

1. **Use Browser DevTools**: Console, Network tab, and Elements inspector
2. **Check Console**: JavaScript errors will appear in browser console
3. **Network Tab**: Monitor API calls when integrating backend
4. **Local Storage**: Check Application tab for stored data

## Troubleshooting

### "Failed to load module" errors
- Make sure you're serving over HTTP (not file://)
- Check that file paths are correct
- Verify all JavaScript files are in the correct locations

### Styles not loading
- Check that CSS file paths are correct relative to HTML files
- Verify CSS files exist in `../src/` directory

### Components not rendering
- Check browser console for JavaScript errors
- Verify all imports are correct
- Ensure components are loaded before use

## Next Steps

1. **Integrate Backend**: Replace mock data with real API calls
2. **Add Authentication**: Implement proper session management
3. **Error Handling**: Add comprehensive error handling
4. **Loading States**: Add loading indicators for async operations
5. **Form Validation**: Enhance client-side validation
6. **Testing**: Test all pages and functionality

## Notes

- This is a static HTML version - no server-side rendering
- All data fetching happens client-side
- Forms submit via JavaScript fetch API
- Navigation uses standard HTML links

For more details, see `CONVERSION_SUMMARY.md`.

