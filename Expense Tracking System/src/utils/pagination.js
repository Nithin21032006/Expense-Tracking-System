/**
 * Pagination utilities
 */

class PaginationUtils {
  /**
   * Calculate pagination metadata
   * @param {number} page - Current page
   * @param {number} limit - Items per page
   * @param {number} total - Total items
   * @returns {object} Pagination metadata
   */
  static getPaginationInfo(page, limit, total) {
    const currentPage = Math.max(1, parseInt(page) || 1);
    const itemsPerPage = Math.max(1, Math.min(parseInt(limit) || 20, 100));
    const totalItems = Math.max(0, parseInt(total) || 0);
    
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const hasNextPage = currentPage < totalPages;
    const hasPrevPage = currentPage > 1;
    
    return {
      currentPage,
      itemsPerPage,
      totalItems,
      totalPages,
      hasNextPage,
      hasPrevPage,
      offset: (currentPage - 1) * itemsPerPage
    };
  }

  /**
   * Generate pagination links
   * @param {string} baseUrl - Base URL for links
   * @param {number} currentPage - Current page
   * @param {number} totalPages - Total pages
   * @param {object} queryParams - Additional query parameters
   * @returns {object} Pagination links
   */
  static generateLinks(baseUrl, currentPage, totalPages, queryParams = {}) {
    const links = {
      first: null,
      last: null,
      prev: null,
      next: null,
      self: null
    };
    
    // Helper function to build URL with query params
    const buildUrl = (page) => {
      const params = new URLSearchParams({
        ...queryParams,
        page: page.toString(),
        limit: queryParams.limit || '20'
      });
      
      return `${baseUrl}?${params.toString()}`;
    };
    
    links.self = buildUrl(currentPage);
    links.first = buildUrl(1);
    links.last = buildUrl(totalPages);
    
    if (currentPage > 1) {
      links.prev = buildUrl(currentPage - 1);
    }
    
    if (currentPage < totalPages) {
      links.next = buildUrl(currentPage + 1);
    }
    
    return links;
  }

  /**
   * Generate pagination response
   * @param {Array} data - Paginated data
   * @param {number} page - Current page
   * @param {number} limit - Items per page
   * @param {number} total - Total items
   * @param {string} baseUrl - Base URL for links
   * @param {object} queryParams - Additional query parameters
   * @returns {object} Paginated response
   */
  static paginate(data, page, limit, total, baseUrl, queryParams = {}) {
    const pagination = this.getPaginationInfo(page, limit, total);
    const links = this.generateLinks(baseUrl, pagination.currentPage, pagination.totalPages, queryParams);
    
    return {
      data,
      pagination: {
        ...pagination,
        links
      }
    };
  }

  /**
   * Generate page numbers for pagination controls
   * @param {number} currentPage - Current page
   * @param {number} totalPages - Total pages
   * @param {number} maxPages - Maximum pages to show
   * @returns {Array} Array of page numbers
   */
  static generatePageNumbers(currentPage, totalPages, maxPages = 7) {
    const pages = [];
    const half = Math.floor(maxPages / 2);
    
    let start = Math.max(1, currentPage - half);
    let end = Math.min(totalPages, start + maxPages - 1);
    
    // Adjust start if we're near the end
    if (end - start + 1 < maxPages) {
      start = Math.max(1, end - maxPages + 1);
    }
    
    // Always show first page
    if (start > 1) {
      pages.push(1);
      if (start > 2) pages.push('...');
    }
    
    // Show page range
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    // Always show last page
    if (end < totalPages) {
      if (end < totalPages - 1) pages.push('...');
      pages.push(totalPages);
    }
    
    return pages;
  }

  /**
   * Validate and sanitize pagination parameters
   * @param {object} query - Query parameters
   * @returns {object} Sanitized pagination parameters
   */
  static sanitizePaginationParams(query) {
    const page = Math.max(1, parseInt(query.page) || 1);
    const limit = Math.min(Math.max(1, parseInt(query.limit) || 20), 100);
    
    return {
      page,
      limit,
      offset: (page - 1) * limit
    };
  }

  /**
   * Get sorting parameters
   * @param {object} query - Query parameters
   * @param {Array} allowedFields - Allowed sort fields
   * @param {string} defaultField - Default sort field
   * @param {string} defaultOrder - Default sort order
   * @returns {object} Sorting parameters
   */
  static getSortParams(query, allowedFields = [], defaultField = 'created_at', defaultOrder = 'desc') {
    let sortBy = query.sortBy || defaultField;
    let sortOrder = (query.sortOrder || defaultOrder).toLowerCase();
    
    // Validate sort field
    if (allowedFields.length > 0 && !allowedFields.includes(sortBy)) {
      sortBy = defaultField;
    }
    
    // Validate sort order
    if (!['asc', 'desc'].includes(sortOrder)) {
      sortOrder = defaultOrder;
    }
    
    return {
      sortBy,
      sortOrder,
      orderBy: `${sortBy} ${sortOrder}`
    };
  }

  /**
   * Format SQL LIMIT and OFFSET clause
   * @param {number} page - Current page
   * @param {number} limit - Items per page
   * @returns {string} SQL LIMIT/OFFSET clause
   */
  static formatSqlLimitOffset(page, limit) {
    const offset = (page - 1) * limit;
    return `LIMIT ${limit} OFFSET ${offset}`;
  }

  /**
   * Calculate total pages
   * @param {number} totalItems - Total number of items
   * @param {number} itemsPerPage - Items per page
   * @returns {number} Total pages
   */
  static calculateTotalPages(totalItems, itemsPerPage) {
    return Math.ceil(Math.max(0, totalItems) / Math.max(1, itemsPerPage));
  }

  /**
   * Check if page exists
   * @param {number} page - Page number to check
   * @param {number} totalItems - Total number of items
   * @param {number} itemsPerPage - Items per page
   * @returns {boolean} True if page exists
   */
  static pageExists(page, totalItems, itemsPerPage) {
    const totalPages = this.calculateTotalPages(totalItems, itemsPerPage);
    return page >= 1 && page <= totalPages;
  }
}

module.exports = PaginationUtils;