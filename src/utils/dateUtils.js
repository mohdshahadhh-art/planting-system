// Date calculation & scheduling helper utilities

export function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function addHours(date, hours) {
  const result = new Date(date);
  result.setHours(result.getHours() + hours);
  return result;
}

export function isSameDay(d1, d2) {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

// Compute the exact next due date for an activity
export function calculateNextDueDate(lastCareIso, intervalDays, activityType, isWinterMode = false, snoozedUntilIso = null) {
  if (snoozedUntilIso) {
    const snoozeDate = new Date(snoozedUntilIso);
    if (snoozeDate > new Date()) {
      return snoozeDate;
    }
  }

  if (!lastCareIso || !intervalDays || intervalDays <= 0) {
    return null;
  }

  let effectiveInterval = intervalDays;
  if (isWinterMode) {
    if (activityType === 'water') {
      effectiveInterval = Math.round(intervalDays * 1.4); // Water less often in winter
    } else if (activityType === 'fertilize') {
      effectiveInterval = Math.round(intervalDays * 2.0); // Dormant fertilizing
    }
  }

  const lastCareDate = new Date(lastCareIso);
  const dueDate = addDays(lastCareDate, effectiveInterval);
  return dueDate;
}

// Determine status: 'overdue', 'due-today', 'due-tomorrow', 'upcoming'
export function evaluateTaskUrgency(dueDate) {
  if (!dueDate) return { status: 'none', daysDiff: 0, text: 'Not scheduled' };

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const startOfDueDay = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate(), 0, 0, 0);

  const msPerDay = 1000 * 60 * 60 * 24;
  const daysDiff = Math.round((startOfDueDay - startOfToday) / msPerDay);

  if (daysDiff < 0) {
    const absDays = Math.abs(daysDiff);
    return {
      status: 'overdue',
      daysDiff,
      text: absDays === 1 ? '1 day overdue' : `${absDays} days overdue`,
      urgency: 3
    };
  } else if (daysDiff === 0) {
    return {
      status: 'due-today',
      daysDiff: 0,
      text: 'Due today',
      urgency: 2
    };
  } else if (daysDiff === 1) {
    return {
      status: 'due-tomorrow',
      daysDiff: 1,
      text: 'Tomorrow',
      urgency: 1
    };
  } else {
    return {
      status: 'upcoming',
      daysDiff,
      text: `In ${daysDiff} days`,
      urgency: 0
    };
  }
}

// Generate all care tasks for a specific plant
export function getPlantCareTasks(plant, isWinterMode = false) {
  const tasks = [];
  const activities = ['water', 'fertilize', 'prune', 'mist', 'rotate', 'repot'];

  activities.forEach((act) => {
    const interval = plant.intervals?.[act];
    if (!interval || interval <= 0) return;

    const lastCare = plant.lastCare?.[act];
    const snoozedUntil = plant.snoozedUntil?.[act];
    const dueDate = calculateNextDueDate(lastCare, interval, act, isWinterMode, snoozedUntil);
    const urgency = evaluateTaskUrgency(dueDate);

    tasks.push({
      plantId: plant.id,
      plantName: plant.name,
      plantSpecies: plant.species,
      plantImage: plant.imageUrl,
      room: plant.room,
      activity: act,
      interval,
      lastCare,
      dueDate: dueDate ? dueDate.toISOString() : null,
      status: urgency.status,
      daysDiff: urgency.daysDiff,
      urgencyText: urgency.text,
      urgencyScore: urgency.urgency
    });
  });

  return tasks;
}

// Collect all pending and upcoming tasks across entire garden
export function collectGardenTasks(plants, isWinterMode = false) {
  const allTasks = [];
  plants.forEach((plant) => {
    const plantTasks = getPlantCareTasks(plant, isWinterMode);
    allTasks.push(...plantTasks);
  });

  // Sort by urgency: overdue first (most overdue at top), then due today, then due tomorrow, etc.
  allTasks.sort((a, b) => {
    if (a.urgencyScore !== b.urgencyScore) {
      return b.urgencyScore - a.urgencyScore;
    }
    return a.daysDiff - b.daysDiff;
  });

  return allTasks;
}

export function formatDateShort(isoString) {
  if (!isoString) return 'Never';
  const d = new Date(isoString);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatDateFull(isoString) {
  if (!isoString) return 'Never';
  const d = new Date(isoString);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export function formatTime(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
