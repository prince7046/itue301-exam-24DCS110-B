const SPECIALTY_PORTRAITS = {
  cardiology: '/images/doc-1.jpg',
  dermatology: '/images/doc-2.jpg',
  orthopedics: '/images/doc-3.jpg',
  'general medicine': '/images/doc-4.jpg',
};

const FALLBACK_PORTRAITS = [
  '/images/doc-1.jpg',
  '/images/doc-2.jpg',
  '/images/doc-3.jpg',
  '/images/doc-4.jpg',
];

/**
 * Returns a curated studio portrait path for a doctor based on specialization or index.
 */
export const getDoctorPortrait = (doctor, index = 0) => {
  const specKey = doctor?.specialization?.toLowerCase().trim();
  if (specKey && SPECIALTY_PORTRAITS[specKey]) {
    return SPECIALTY_PORTRAITS[specKey];
  }
  return FALLBACK_PORTRAITS[index % FALLBACK_PORTRAITS.length];
};

/**
 * Returns doctor initials as a clean fallback if an image fails to load.
 */
export const getInitials = (name = '') => {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
};
