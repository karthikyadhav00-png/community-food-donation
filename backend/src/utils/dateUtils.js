/**
 * Check if a date is expired
 * @param {Date} expiryDate - The expiry date to check
 * @returns {Boolean} - True if expired
 */
exports.isExpired = (expiryDate) => {
  return new Date() > new Date(expiryDate);
};

/**
 * Format date to string
 * @param {Date} date - Date to format
 * @param {String} format - Format string
 * @returns {String}
 */
exports.formatDate = (date, format = 'yyyy-MM-dd HH:mm') => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Check if a donation is valid (not expired, within available period)
 * @param {Object} donation - Donation object
 * @returns {Boolean}
 */
exports.isDonationValid = (donation) => {
  const now = new Date();
  return now < donation.expiryDate &&
         now >= donation.availableFrom &&
         now <= donation.availableTo &&
         donation.status === 'Available';
};

/**
 * Calculate remaining time until expiry
 * @param {Date} expiryDate - Expiry date
 * @returns {Object} - Object with days, hours, minutes
 */
exports.timeUntilExpiry = (expiryDate) => {
  const now = new Date();
  const expiry = new Date(expiryDate);
  const diff = expiry - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, isExpired: true };
  }

  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const remainingMinutes = minutes % 60;
  const remainingHours = hours % 24;

  return {
    days,
    hours: remainingHours,
    minutes: remainingMinutes,
    isExpired: false
  };
};

/**
 * Check if a date range is valid
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Boolean}
 */
exports.isValidDateRange = (startDate, endDate) => {
  return new Date(startDate) < new Date(endDate);
};

/**
 * Get start and end of day
 * @param {Date} date - Input date
 * @returns {Object} - Object with start and end dates
 */
exports.getDayRange = (date = new Date()) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);

  const end = new Date(date);
  end.setHours(23, 59, 59, 999);

  return { start, end };
};

/**
 * Get date range for days
 * @param {Number} days - Number of days to look back
 * @returns {Object} - Object with start and end dates
 */
exports.getDateRange = (days = 7) => {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - days);

  return { start, end };
};