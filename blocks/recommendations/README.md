# Recommendations Block

The Recommendations block displays personalized learning object recommendations from Adobe Learning Manager (ALM) in a visually appealing card grid layout.

## Features

- **ALM API Integration**: Fetches personalized recommendations from Adobe Learning Manager
- **Responsive Design**: Adapts to different screen sizes (mobile, tablet, desktop)
- **Multiple Learning Object Types**: Supports courses, certifications, job aids, and learning programs
- **Interactive Cards**: Clickable cards with hover effects and menu options
- **Loading & Error States**: Provides feedback during API calls and error handling
- **Fallback Data**: Uses mock data when ALM API is unavailable (for development)

## Usage

### Basic Usage

Add the recommendations block to your page:

```
Recommendations
```

### With User ID

Specify a particular user ID for recommendations:

```
Recommendations
data-user-id: 12345
```

## Configuration

### ALM Authentication

The block requires an ALM access token to fetch recommendations. The token should be stored in either:
- `localStorage.getItem('alm_access_token')`
- `sessionStorage.getItem('alm_access_token')`

### API Configuration

The block is configured to use Adobe Learning Manager API v2:
- Base URL: `https://learningmanager.adobe.com/primeapi/v2`
- Endpoints:
  - Recommendations: `/recommendations`
  - Learning Objects: `/learningObjects`

### Customization

#### Card Colors

The block uses a rotating color scheme for cards. You can customize the colors by modifying the CSS variables in `recommendations.css`:

```css
.recommendations > ul > li:nth-child(6n+1) .recommendation-content {
  background: linear-gradient(135deg, #your-color-1 0%, #your-color-2 100%);
}
```

#### Icons

Default icons are provided for different learning object types. You can customize them by modifying the `DEFAULT_ICONS` object in `recommendations.js`.

#### Grid Layout

The responsive grid can be customized by modifying the CSS grid properties:

```css
.recommendations > ul {
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  grid-gap: 24px;
}
```

## API Integration

### Authentication

Ensure users are authenticated with ALM before using this block. The authentication token should be available in browser storage.

### Error Handling

The block gracefully handles various error scenarios:
- Missing authentication token
- API connectivity issues
- Empty recommendation responses
- Invalid API responses

### Mock Data

For development and testing, the block includes mock data that matches the expected ALM API response format.

## Styling

The block follows the project's design system and uses CSS custom properties for consistent theming:

- Uses project fonts (`--body-font-family`, `--heading-font-family`)
- Follows color scheme (`--text-color`, `--link-color`, etc.)
- Responsive breakpoints at 768px and 1024px
- Smooth transitions and hover effects

## Accessibility

- Semantic HTML structure with proper headings
- ARIA labels for interactive elements
- Keyboard navigation support
- High contrast colors for readability
- Screen reader friendly content structure

## Browser Support

- Modern browsers with ES6+ support
- CSS Grid support required
- Fetch API support required

## Dependencies

- `../../scripts/aem.js` - For image optimization utilities
- ALM API access and authentication
- Modern browser with fetch API support

## Development

### Testing

The block includes mock data for testing without ALM API access. The mock data will be used automatically if the API is unavailable.

### Debugging

Enable console logging to debug API calls and data processing:

```javascript
console.log('Recommendations data:', recommendations);
```

## Troubleshooting

### Common Issues

1. **No recommendations showing**: Check ALM authentication token
2. **API errors**: Verify ALM API endpoint URLs and user permissions
3. **Styling issues**: Ensure CSS custom properties are defined in the global stylesheet
4. **Click handlers not working**: Check for JavaScript errors in browser console

### Error Messages

- "Authentication required": ALM access token not found
- "ALM API error": API request failed
- "No recommendations available": Empty response from API
- "Unable to load recommendations": General error with retry option
