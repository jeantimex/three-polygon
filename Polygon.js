import * as THREE from 'three';

/**
 * @typedef {Object} LatLng
 * @property {number} lat - Latitude in degrees (-90 to 90)
 * @property {number} lng - Longitude in degrees (-180 to 180)
 */

/**
 * @typedef {Object} PolygonOptions
 * @property {LatLng[]} path - Array of lat/lng points (minimum 3)
 * @property {number} [color=0xffffff] - Stroke color
 * @property {number} [fillColor] - Fill color (optional)
 * @property {number} [fillOpacity=0.5] - Fill opacity (0-1)
 * @property {number} [radius=1] - Sphere radius
 * @property {number} [segments=32] - Number of segments per edge for smooth geodesic curves
 */

export class Polygon extends THREE.Group {
  /**
   * @param {PolygonOptions} options
   */
  constructor(options) {
    super();

    const {
      path,
      color = 0xffffff,
      fillColor,
      fillOpacity = 0.5,
      radius = 1,
      segments = 32,
    } = options;

    if (!path || path.length < 3) {
      throw new Error('Polygon path must have at least 3 points');
    }

    const outlinePoints = [];

    // Create geodesic lines between each pair of consecutive points
    for (let i = 0; i < path.length; i++) {
      const start = path[i];
      const end = path[(i + 1) % path.length]; // Wrap to close the polygon

      const geodesicPoints = Polygon.getGeodesicPoints(start, end, radius, segments);

      // Add all points except the last one (to avoid duplicates)
      for (let j = 0; j < geodesicPoints.length - 1; j++) {
        outlinePoints.push(geodesicPoints[j]);
      }
    }

    // Close the polygon by adding the first point
    if (outlinePoints.length > 0) {
      outlinePoints.push(outlinePoints[0].clone());
    }

    // Create stroke line
    const lineGeometry = new THREE.BufferGeometry().setFromPoints(outlinePoints);
    const lineMaterial = new THREE.LineBasicMaterial({ color });
    const line = new THREE.Line(lineGeometry, lineMaterial);
    this.add(line);

    // Create fill mesh if fillColor is provided
    if (fillColor !== undefined) {
      const fillMesh = this.createFillMesh(outlinePoints, fillColor, fillOpacity, radius);
      this.add(fillMesh);
    }
  }

  /**
   * Create a filled mesh for the polygon
   * @param {THREE.Vector3[]} points - Outline points
   * @param {number} fillColor - Fill color
   * @param {number} fillOpacity - Fill opacity
   * @param {number} radius - Sphere radius
   * @returns {THREE.Mesh}
   */
  createFillMesh(points, fillColor, fillOpacity, radius) {
    // Remove the duplicate closing point for triangulation
    const vertices = points.slice(0, -1);

    // Calculate centroid
    const centroid = new THREE.Vector3();
    for (const v of vertices) {
      centroid.add(v);
    }
    centroid.divideScalar(vertices.length);
    // Project centroid onto sphere surface
    centroid.normalize().multiplyScalar(radius);

    // Create triangles using fan triangulation from centroid
    const positions = [];
    const n = vertices.length;

    for (let i = 0; i < n; i++) {
      const v1 = vertices[i];
      const v2 = vertices[(i + 1) % n];

      // Triangle: centroid, v1, v2
      positions.push(centroid.x, centroid.y, centroid.z);
      positions.push(v1.x, v1.y, v1.z);
      positions.push(v2.x, v2.y, v2.z);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.computeVertexNormals();

    const material = new THREE.MeshBasicMaterial({
      color: fillColor,
      transparent: true,
      opacity: fillOpacity,
      side: THREE.DoubleSide,
    });

    return new THREE.Mesh(geometry, material);
  }

  /**
   * Convert lat/lng to 3D Cartesian coordinates on a sphere
   * @param {number} lat - Latitude in degrees
   * @param {number} lng - Longitude in degrees
   * @param {number} radius - Sphere radius
   * @returns {THREE.Vector3}
   */
  static latLngToVector3(lat, lng, radius) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);

    const x = -radius * Math.sin(phi) * Math.cos(theta);
    const y = radius * Math.cos(phi);
    const z = radius * Math.sin(phi) * Math.sin(theta);

    return new THREE.Vector3(x, y, z);
  }

  /**
   * Get interpolated points along a path between two lat/lng points
   * Uses latitude line if same latitude, otherwise uses great circle
   * @param {LatLng} start - Start point
   * @param {LatLng} end - End point
   * @param {number} radius - Sphere radius
   * @param {number} segments - Number of segments
   * @returns {THREE.Vector3[]}
   */
  static getGeodesicPoints(start, end, radius, segments) {
    const points = [];

    // If same latitude, follow the latitude line (parallel)
    if (Math.abs(start.lat - end.lat) < 0.0001) {
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const lng = start.lng + (end.lng - start.lng) * t;
        points.push(Polygon.latLngToVector3(start.lat, lng, radius));
      }
    }
    // If same longitude, follow the longitude line (meridian)
    else if (Math.abs(start.lng - end.lng) < 0.0001) {
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const lat = start.lat + (end.lat - start.lat) * t;
        points.push(Polygon.latLngToVector3(lat, start.lng, radius));
      }
    }
    // Otherwise, use great circle interpolation
    else {
      const startVec = Polygon.latLngToVector3(start.lat, start.lng, radius);
      const endVec = Polygon.latLngToVector3(end.lat, end.lng, radius);

      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        // Spherical linear interpolation (slerp) for great circle path
        const point = new THREE.Vector3().lerpVectors(startVec, endVec, t);
        point.normalize().multiplyScalar(radius);
        points.push(point);
      }
    }

    return points;
  }
}
