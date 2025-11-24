/**
 * Shared Water Body Search Utilities
 * 
 * Common search logic for water bodies across web and mobile applications.
 * Handles result parsing, sorting, and filtering.
 */

import { SharedWaterBody, SharedWaterBodySection } from '../types';

export interface WaterBodySearchResult {
  type: 'shared' | 'section';
  id: string;
  name: string;
  distance?: number;
  source?: 'shared_database' | 'openstreetmap';
  sharedWaterBody?: SharedWaterBody;
  section?: SharedWaterBodySection;
  osmId?: string;
  osmType?: string;
  confidence?: 'high' | 'medium' | 'low';
}

export interface OSMStatus {
  success: boolean;
  error?: string;
  candidateCount: number;
}

export interface WaterBodySearchResponse {
  results: WaterBodySearchResult[];
  osmStatus?: OSMStatus;
}

/**
 * Parse backend API response and convert to standardized WaterBodySearchResult format
 */
export function parseWaterBodyCandidates(candidates: any[]): WaterBodySearchResult[] {
  const results: WaterBodySearchResult[] = [];

  candidates.forEach((candidate: any) => {
    const waterBodyId = candidate.waterBodyId || candidate.sharedWaterBodyId;
    const sectionId = candidate.sectionId;
    const sectionName = candidate.sectionName || candidate.section;
    const source = candidate.source || 'shared_database';

    if (sectionName && sectionId) {
      // SharedWaterBody section
      results.push({
        type: 'section',
        id: sectionId,
        name: `${candidate.name} - ${sectionName}`,
        sharedWaterBody: {
          _id: waterBodyId,
          name: candidate.name,
          type: candidate.type || 'other',
          location: {
            type: 'Point',
            coordinates: candidate.coordinates || candidate.sectionCoordinates || [0, 0]
          }
        },
        section: {
          _id: sectionId,
          sharedWaterBody: waterBodyId,
          name: sectionName,
          coordinates: {
            type: 'Point',
            coordinates: candidate.coordinates || candidate.sectionCoordinates || [0, 0]
          }
        },
        distance: candidate.distance,
        source: source as 'shared_database' | 'openstreetmap'
      });
    } else if (candidate.osmId) {
      // OSM candidate
      results.push({
        type: 'shared',
        id: `osm-${candidate.osmType}-${candidate.osmId}`,
        name: candidate.name,
        osmId: candidate.osmId?.toString(),
        osmType: candidate.osmType,
        sharedWaterBody: {
          _id: candidate.osmId?.toString() || '',
          name: candidate.name,
          type: candidate.type || 'other',
          location: {
            type: 'Point',
            coordinates: candidate.coordinates || [0, 0]
          }
        },
        distance: candidate.distance,
        source: source as 'shared_database' | 'openstreetmap',
        confidence: candidate.confidence as 'high' | 'medium' | 'low'
      });
    } else if (waterBodyId) {
      // SharedWaterBody without section
      results.push({
        type: 'shared',
        id: waterBodyId,
        name: candidate.name,
        sharedWaterBody: {
          _id: waterBodyId,
          name: candidate.name,
          type: candidate.type || 'other',
          location: {
            type: 'Point',
            coordinates: candidate.coordinates || [0, 0]
          }
        },
        distance: candidate.distance,
        source: source as 'shared_database' | 'openstreetmap'
      });
    }
  });

  return results;
}

/**
 * Sort water body search results by priority
 * Priority: Community data > OSM data, then by distance
 */
export function sortWaterBodyResults(results: WaterBodySearchResult[]): WaterBodySearchResult[] {
  return results.sort((a, b) => {
    // Priority 1: Community data (shared_database) comes before OSM data
    const aIsCommunity = a.source === 'shared_database';
    const bIsCommunity = b.source === 'shared_database';

    if (aIsCommunity && !bIsCommunity) return -1;
    if (!aIsCommunity && bIsCommunity) return 1;

    // Priority 2: Within same source type, sort by distance
    if (a.distance !== undefined && b.distance !== undefined) {
      return a.distance - b.distance;
    }

    return 0;
  });
}

/**
 * Filter water body results by source
 */
export function filterBySource(
  results: WaterBodySearchResult[],
  source: 'shared_database' | 'openstreetmap'
): WaterBodySearchResult[] {
  return results.filter(r => r.source === source);
}

/**
 * Calculate distance between two GPS coordinates using Haversine formula
 * @param lat1 Latitude of point 1
 * @param lon1 Longitude of point 1
 * @param lat2 Latitude of point 2
 * @param lon2 Longitude of point 2
 * @returns Distance in meters
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * Format distance for display
 * @param meters Distance in meters
 * @returns Formatted string (e.g., "1.2km" or "450m")
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  } else {
    return `${(meters / 1000).toFixed(1)}km`;
  }
}

/**
 * Group results by source type
 */
export function groupBySource(results: WaterBodySearchResult[]): {
  community: WaterBodySearchResult[];
  osm: WaterBodySearchResult[];
} {
  return {
    community: results.filter(r => r.source === 'shared_database'),
    osm: results.filter(r => r.source === 'openstreetmap')
  };
}
