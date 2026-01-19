import { createOptimizedPicture } from '../../scripts/aem.js';

// Default icons for different learning object types
const DEFAULT_ICONS = {
  course: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/>
  </svg>`,
  certification: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
  </svg>`,
  jobaid: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M9 2a1 1 0 000 2h6a1 1 0 100-2H9z"/>
    <path fill-rule="evenodd" d="M4 5a2 2 0 012-2h1a1 1 0 000 2H6v6.5a.5.5 0 01-.5.5h-1a.5.5 0 01-.5-.5V5z"/>
  </svg>`,
  learningprogram: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
  </svg>`
};

// ALM API configuration
const ALM_CONFIG = {
  baseUrl: 'https://learningmanager.adobe.com/primeapi/v2',
  endpoints: {
    recommendations: '/recommendations',
    learningObjects: '/learningObjects'
  }
};

/**
 * Get ALM access token from authentication
 */
async function getALMAccessToken() {
  // This should integrate with your ALM authentication system
  // For now, return a placeholder - you'll need to implement actual token retrieval
  const token = localStorage.getItem('alm_access_token') || 
                sessionStorage.getItem('alm_access_token');
  
  if (!token) {
    console.warn('ALM access token not found. Please ensure user is authenticated.');
    return null;
  }
  
  return token;
}

/**
 * Fetch recommendations from ALM API
 */
async function fetchRecommendations(userId, count = 6) {
  try {
    const token = await getALMAccessToken();
    if (!token) {
      throw new Error('Authentication required');
    }

    const response = await fetch(`${ALM_CONFIG.baseUrl}${ALM_CONFIG.endpoints.recommendations}?userId=${userId}&count=${count}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/vnd.api+json'
      }
    });

    if (!response.ok) {
      throw new Error(`ALM API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    throw error;
  }
}

/**
 * Get learning object details
 */
async function fetchLearningObjectDetails(learningObjectIds) {
  try {
    const token = await getALMAccessToken();
    if (!token) {
      throw new Error('Authentication required');
    }

    const ids = Array.isArray(learningObjectIds) ? learningObjectIds.join(',') : learningObjectIds;
    const response = await fetch(`${ALM_CONFIG.baseUrl}${ALM_CONFIG.endpoints.learningObjects}?ids=${ids}&include=skills,instances`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/vnd.api+json'
      }
    });

    if (!response.ok) {
      throw new Error(`ALM API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Error fetching learning object details:', error);
    throw error;
  }
}

/**
 * Create recommendation card HTML
 */
function createRecommendationCard(learningObject) {
  const {
    id,
    attributes: {
      name,
      loType,
      imageUrl,
      skills = [],
      enrollmentType = 'SELF_PACED'
    }
  } = learningObject;

  const skillsText = skills.length > 0 ? skills.map(skill => skill.name).join(', ') : 'General';
  const icon = DEFAULT_ICONS[loType.toLowerCase()] || DEFAULT_ICONS.course;
  
  return `
    <div class="recommendation-card">
      <div class="recommendation-header">
        <span class="recommendation-type">${enrollmentType.replace('_', '-')}</span>
        <button class="recommendation-menu" aria-label="More options">⋯</button>
      </div>
      <div class="recommendation-content">
        <div class="recommendation-icon">
          ${icon}
        </div>
        <h3 class="recommendation-title">${name}</h3>
        <p class="recommendation-category">${loType}</p>
      </div>
      <div class="recommendation-footer">
        <div class="recommendation-skills">
          <span class="icon">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
            </svg>
          </span>
          <span>Skills: ${skillsText}</span>
        </div>
      </div>
    </div>
  `;
}

/**
 * Render error state
 */
function renderError(block, message) {
  block.className = 'recommendations error';
  block.innerHTML = `
    <div class="error-message">
      <p>Unable to load recommendations</p>
      <p class="error-details">${message}</p>
      <button onclick="location.reload()" class="button secondary">Retry</button>
    </div>
  `;
}

/**
 * Render loading state
 */
function renderLoading(block) {
  block.className = 'recommendations loading';
  block.innerHTML = '<p>Loading recommendations...</p>';
}

/**
 * Get mock data for development/fallback
 */
function getMockRecommendations() {
  return [
    {
      id: '1',
      attributes: {
        name: 'Test Certificate 1501',
        loType: 'Certification',
        skills: [{ name: 'General' }],
        enrollmentType: 'SELF_PACED'
      }
    },
    {
      id: '2',
      attributes: {
        name: 'Copy Of Test Certificates Course 0412',
        loType: 'Course',
        skills: [{ name: 'General' }],
        enrollmentType: 'SELF_PACED'
      }
    },
    {
      id: '3',
      attributes: {
        name: 'Test Entitlement',
        loType: 'Course',
        skills: [{ name: 'General' }],
        enrollmentType: 'SELF_PACED'
      }
    },
    {
      id: '4',
      attributes: {
        name: 'Manager Nominated Test',
        loType: 'Course',
        skills: [{ name: 'General' }],
        enrollmentType: 'SELF_PACED'
      }
    },
    {
      id: '5',
      attributes: {
        name: 'Test Certifications _SM.',
        loType: 'Certification',
        skills: [{ name: 'General' }],
        enrollmentType: 'SELF_PACED'
      }
    },
    {
      id: '6',
      attributes: {
        name: 'Multiple Attempts Enabled',
        loType: 'Course',
        skills: [{ name: 'Proficiency Level' }],
        enrollmentType: 'SELF_PACED'
      }
    }
  ];
}

/**
 * Main decoration function
 */
export default async function decorate(block) {
  // Show loading state
  renderLoading(block);

  try {
    // Get user ID from block configuration or current user context
    const userId = block.dataset.userId || 
                   document.querySelector('meta[name="user-id"]')?.content ||
                   'current'; // ALM API might support 'current' for current user

    let recommendations;
    
    try {
      // Try to fetch real recommendations from ALM API
      recommendations = await fetchRecommendations(userId, 6);
      
      // If we have recommendation IDs, fetch detailed learning object data
      if (recommendations.length > 0) {
        const learningObjectIds = recommendations.map(rec => rec.relationships?.learningObject?.data?.id).filter(Boolean);
        if (learningObjectIds.length > 0) {
          recommendations = await fetchLearningObjectDetails(learningObjectIds);
        }
      }
    } catch (error) {
      console.warn('Failed to fetch ALM recommendations, using mock data:', error);
      // Fall back to mock data for development
      recommendations = getMockRecommendations();
    }

    if (!recommendations || recommendations.length === 0) {
      renderError(block, 'No recommendations available');
      return;
    }

    // Create the list structure
    const ul = document.createElement('ul');
    
    recommendations.forEach((recommendation) => {
      const li = document.createElement('li');
      li.innerHTML = createRecommendationCard(recommendation);
      
      // Add click handler for navigation
      li.addEventListener('click', (e) => {
        if (e.target.closest('.recommendation-menu')) {
          // Handle menu click
          e.stopPropagation();
          console.log('Menu clicked for:', recommendation.attributes.name);
          return;
        }
        
        // Navigate to learning object
        const learningObjectUrl = `/learning/${recommendation.id}`;
        window.location.href = learningObjectUrl;
      });
      
      ul.appendChild(li);
    });

    // Replace block content with the list
    block.className = 'recommendations';
    block.replaceChildren(ul);

  } catch (error) {
    console.error('Error decorating recommendations block:', error);
    renderError(block, error.message);
  }
}
