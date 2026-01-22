export const serverApi: string = process.env.REACT_APP_API_URL || 'http://localhost:3003';

console.log('API URL configured as:', serverApi);

/**
 * Normalizes member image path from /members/uploads/members/{filename} to /uploads/members/{filename}
 * Leaves /members/{filename} unchanged
 */
export const normalizeMemberImagePath = (imagePath: string | undefined | null): string | null => {
  if (!imagePath) return null;
  
  let normalized = imagePath.trim();
  
  // If it's already a full URL, return as is
  if (normalized.startsWith('http://') || normalized.startsWith('https://')) {
    return normalized;
  }
  
  // Only replace /members/uploads/members/ pattern, leave /members/{filename} unchanged
  if (normalized.includes('/members/uploads/members/')) {
    normalized = normalized.replace(/\/members\/uploads\/members\//g, '/uploads/members/');
  } else if (normalized.match(/^members\/uploads\/members\//)) {
    // If it starts with members/uploads/members/ (without leading slash)
    normalized = normalized.replace(/^members\/uploads\/members\//g, '/uploads/members/');
  }
  
  // Ensure it starts with / if it's a relative path and doesn't already (and isn't a full URL)
  if (normalized && !normalized.startsWith('/') && !normalized.startsWith('http')) {
    normalized = '/' + normalized;
  }
  
  return normalized;
};

export const Messages = {
  error1: "Something went wrong!",
  error2: "Please login first!",
  error3: "Please fullfill all inputs!",
  error4: "Message is empty!",
  error5: "Only images with jpeg, jpg, png format allowed!",
};
