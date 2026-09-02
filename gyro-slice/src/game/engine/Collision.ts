export interface Point {
  x: number;
  y: number;
}

export interface Circle {
  x: number;
  y: number;
  radius: number;
}

export class CollisionEngine {
  /**
   * Calculates minimum distance squared from point P to line segment AB.
   */
  public static pointToSegmentDistanceSq(p: Point, a: Point, b: Point): { distSq: number; closest: Point } {
    const abx = b.x - a.x;
    const aby = b.y - a.y;
    const apx = p.x - a.x;
    const apy = p.y - a.y;

    const abLenSq = abx * abx + aby * aby;
    if (abLenSq === 0) {
      // Segment is a single point A
      const dx = p.x - a.x;
      const dy = p.y - a.y;
      return { distSq: dx * dx + dy * dy, closest: { ...a } };
    }

    // Projection factor t
    let t = (apx * abx + apy * aby) / abLenSq;
    t = Math.max(0, Math.min(1, t));

    const closestX = a.x + t * abx;
    const closestY = a.y + t * aby;
    const dx = p.x - closestX;
    const dy = p.y - closestY;

    return {
      distSq: dx * dx + dy * dy,
      closest: { x: closestX, y: closestY },
    };
  }

  /**
   * Tests swept segment intersection between line segment (P1 -> P2) and circle (C, R).
   */
  public static segmentIntersectsCircle(p1: Point, p2: Point, circle: Circle): { hit: boolean; hitPoint?: Point } {
    const { distSq, closest } = this.pointToSegmentDistanceSq(circle, p1, p2);
    const radiusSq = circle.radius * circle.radius;

    if (distSq <= radiusSq) {
      return { hit: true, hitPoint: closest };
    }
    return { hit: false };
  }

  /**
   * Tests if a multi-point blade path intersects a target circle.
   */
  public static bladePathIntersectsCircle(path: Point[], circle: Circle): { hit: boolean; hitPoint?: Point; segmentIndex?: number } {
    if (path.length < 2) return { hit: false };

    for (let i = 0; i < path.length - 1; i++) {
      const result = this.segmentIntersectsCircle(path[i], path[i + 1], circle);
      if (result.hit) {
        return { hit: true, hitPoint: result.hitPoint, segmentIndex: i };
      }
    }

    return { hit: false };
  }
}
