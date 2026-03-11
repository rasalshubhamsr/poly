import { ClassName, ScheduleSlot, Session, SubjectType, Batch, Resource, LabType } from "../types";
import { RESOURCES, COURSES, FACULTY } from "../constants";

// Helper to find a free lab of a specific type
const findFreeLab = (type: LabType, occupiedIds: Set<string>): Resource | undefined => {
  return RESOURCES.find(r => 
    r.type === 'LAB' && 
    !occupiedIds.has(r.id) && 
    r.subType?.includes(type)
  );
};

// Helper to find a free faculty
const findFreeFaculty = (subjectAbbr: string, occupiedIds: Set<string>): string | undefined => {
  const fac = FACULTY.find(f => 
    f.skills.includes(subjectAbbr) && 
    !occupiedIds.has(f.id)
  );
  return fac?.id;
};

export const runPhaseShiftAlgorithm = (baseSlots: ScheduleSlot[]): { slots: ScheduleSlot[], stats: any } => {
  const newSlots = JSON.parse(JSON.stringify(baseSlots)) as ScheduleSlot[];
  let conflictCount = 0;
  let allocatedLabs = 0;
  let assignedSessions = 0;

  // We rotate the "Phase" for each Academic P-Slot
  // Phase 0: SY Practical / TY Theory
  // Phase 1: TY Practical / SY Theory
  let phaseToggle = 0;

  newSlots.forEach((slot, index) => {
    if (slot.type !== 'ACADEMIC') return;

    const occupiedResources = new Set<string>();
    const occupiedFaculty = new Set<string>();

    // Determine if this is a "Long Block" (Practical capable) or "Short Block" (Theory only)
    const isPracticalCapable = (slot.timeEnd.replace(':', '') as any) - (slot.timeStart.replace(':', '') as any) > 100 
                               || (slot.label.includes('P1') || slot.label.includes('P2') || slot.label.includes('P3'));

    // List of classes
    const classes = [ClassName.SY_A, ClassName.SY_B, ClassName.TY_A, ClassName.TY_B];

    // Priority Set for Practicals based on Phase
    const priorityPracticalClasses = phaseToggle === 0 
      ? [ClassName.SY_A, ClassName.SY_B] 
      : [ClassName.TY_A, ClassName.TY_B];

    // Toggle phase for next long slot
    if (isPracticalCapable) phaseToggle = 1 - phaseToggle;

    classes.forEach(cls => {
      let sessions: Session[] = [];

      // DECISION: Practical or Theory?
      // Rule 4.1: Max 2 classes in labs.
      const tryPractical = isPracticalCapable && priorityPracticalClasses.includes(cls);

      if (tryPractical) {
        // Attempt to schedule 3 batches
        const course = COURSES.find(c => c.load.practical > 0 && c.labReq); // Naive selection: first available prac course
        
        if (course && course.labReq) {
          const batches = [Batch.B1, Batch.B2, Batch.B3];
          let allBatchesSuccess = true;
          const tempSessions: Session[] = [];

          for (const batch of batches) {
             const lab = findFreeLab(course.labReq, occupiedResources);
             const facultyId = findFreeFaculty(course.abbr, occupiedFaculty);

             if (lab && facultyId) {
                occupiedResources.add(lab.id);
                occupiedFaculty.add(facultyId);
                tempSessions.push({
                  id: `${cls}-${batch}-${index}`,
                  courseAbbr: course.abbr,
                  facultyId: facultyId,
                  resourceId: lab.id,
                  batch: batch,
                  type: SubjectType.PRACTICAL
                });
                allocatedLabs++;
             } else {
               allBatchesSuccess = false;
               conflictCount++; // Could not find resource for batch
             }
          }

          if (allBatchesSuccess) {
            sessions = tempSessions;
          } else {
             // Fallback to Theory if practical failed (partial fail not allowed in this simple model)
             // Clean up resources if failed (simplified: just don't assign sessions)
             sessions = []; 
          }
        }
      }

      // If no practical assigned (either not priority or failed), try Theory
      if (sessions.length === 0) {
        // Find a theory classroom
        // Hardcoded mapping for demo: SY-A -> CR_SYA
        const roomId = `CR_${cls.replace('-', '')}`;
        if (!occupiedResources.has(roomId)) {
           // Find a theory course
           const course = COURSES.find(c => c.load.theory > 0 && !sessions.some(s => s.courseAbbr === c.abbr));
           if (course) {
             const facultyId = findFreeFaculty(course.abbr, occupiedFaculty);
             if (facultyId) {
               occupiedResources.add(roomId);
               occupiedFaculty.add(facultyId);
               sessions.push({
                 id: `${cls}-Theory-${index}`,
                 courseAbbr: course.abbr,
                 facultyId: facultyId,
                 resourceId: roomId,
                 type: SubjectType.THEORY
               });
               assignedSessions++;
             } else {
               conflictCount++;
             }
           }
        }
      }

      slot.allocations[cls] = sessions;
    });
  });

  return {
    slots: newSlots,
    stats: {
      conflicts: conflictCount,
      labUtilization: Math.floor((allocatedLabs / (7 * 3)) * 100), // Approx utilization
      facultyLoad: assignedSessions + allocatedLabs,
      unassignedSlots: 0
    }
  };
};