import { ScheduleSlot, Conflict, Course, Resource } from "../types";
import { FACULTY, RESOURCES, COURSES } from "../constants";

export const detectConflicts = (
  schedule: ScheduleSlot[],
  timeIndex: number,
  targetClass: string,
  proposal: { facultyId: string; resourceId: string; courseAbbr: string }
): Conflict[] => {
  const conflicts: Conflict[] = [];
  const slot = schedule[timeIndex];

  if (!slot || !proposal.facultyId || !proposal.resourceId || !proposal.courseAbbr) {
    return [];
  }

  // 1. HARD CONSTRAINT: Resource Availability
  // Iterate through ALL other classes at this time to see if resource is used
  Object.keys(slot.allocations).forEach((cls) => {
    if (cls === targetClass) return; // Skip self

    const sessions = slot.allocations[cls];
    sessions.forEach((session) => {
      // Check Resource
      if (session.resourceId === proposal.resourceId) {
        conflicts.push({
          type: 'RESOURCE',
          message: `Resource '${RESOURCES.find(r => r.id === session.resourceId)?.name}' is already occupied by ${cls}.`,
          severity: 'CRITICAL'
        });
      }

      // Check Faculty
      if (session.facultyId === proposal.facultyId) {
        conflicts.push({
          type: 'FACULTY',
          message: `${FACULTY.find(f => f.id === session.facultyId)?.name} is already teaching ${cls} (${session.courseAbbr}).`,
          severity: 'CRITICAL'
        });
      }
    });
  });

  // 2. SOFT CONSTRAINT: Resource Capability
  const course = COURSES.find(c => c.abbr === proposal.courseAbbr);
  const resource = RESOURCES.find(r => r.id === proposal.resourceId);

  if (course && resource) {
    // If course requires a specific Lab Type but resource doesn't have it
    if (course.labReq && resource.type === 'LAB') {
      if (!resource.subType?.includes(course.labReq)) {
        conflicts.push({
          type: 'CONSTRAINT',
          message: `Lab Mismatch: ${course.abbr} requires ${course.labReq}, but ${resource.name} is ${resource.subType?.join(', ')}.`,
          severity: 'WARNING'
        });
      }
    }

    // Trying to put Practical in Classroom
    if (resource.type === 'CLASSROOM' && course.load.practical > course.load.theory) {
      // Heuristic: simplistic check for demo
       conflicts.push({
          type: 'CONSTRAINT',
          message: `Resource Warning: Scheduling potential practical subject in a Classroom.`,
          severity: 'WARNING'
        });
    }
  }

  // 3. SKILL CONSTRAINT: Faculty Subject Expertise
  const faculty = FACULTY.find(f => f.id === proposal.facultyId);
  if (faculty && !faculty.skills.includes(proposal.courseAbbr)) {
    conflicts.push({
      type: 'CONSTRAINT',
      message: `${faculty.name} is not tagged for subject '${proposal.courseAbbr}'.`,
      severity: 'WARNING'
    });
  }

  return conflicts;
};