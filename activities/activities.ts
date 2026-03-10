import { useDb, createDb } from "@/db/provider";
import { activities, type Activity } from "@/db/schema";
import { and, gte, lt, lte } from "drizzle-orm";
import { ActivityIndicatorProperties } from "react-native";

export interface StreakData {
  day: number,
  activity: boolean
}

export function getAllActivities() {
  const db = createDb();
  return db.get(activities);
}

export function getCountByDay(date: Date) {
  const db = createDb();
  const start = new Date(date);
  const end = new Date(date);

  start.setHours(0, 0, 0);
  end.setHours(23, 59, 0);

  const result = db.select().from(activities).where(
    and(
      gte(activities.timestamp, start.toISOString()),
      lt(activities.timestamp, end.toISOString())
    )
  ).all().length;

  return result;
}

export function getStreak(date: Date, days: number = 3) {
  const db = createDb();

  const start = new Date(date);

  start.setDate(date.getDate() - 3);

  const result: StreakData[] = [];

  while (start.getDate() != date.getDate()) {
    const dayBegin = new Date(start);
    dayBegin.setHours(0, 0);
    const dayEnd = new Date(start);
    dayEnd.setHours(23, 59);
    const hasActivity = db.select().from(activities).where(
      and(
        gte(activities.timestamp, dayBegin.toISOString()),
        lt(activities.timestamp, dayEnd.toISOString())
      )
    ).all();

    result.push({
      day: start.getDay(),
      activity: hasActivity.length != 0
    })

    start.setDate(start.getDate() + 1);
  }

  return result;
}

export function insertActivity(name: string, timestamp: string) {
  const db = createDb();

  const activityAtDate = getActivityAtDate(new Date(timestamp));

  if (activityAtDate.length !== 0) {
    // Activity already exists at this date
  } else {
    db.insert(activities)
      .values({
        name,
        timestamp,
      })
      .run();
  }
}

export function getActivityAtDate(date: Date) {
  const db = createDb();

  if (date.getMinutes() < 30) {
    const start = new Date(date);
    start.setMinutes(0);
    const end = new Date(date);
    end.setMinutes(30);
    const result = db
      .select()
      .from(activities)
      .where(
        and(
          gte(activities.timestamp, start.toISOString()),
          lt(activities.timestamp, end.toISOString()),
        ),
      )
      .all();

    return result;
  } else {
    const start = new Date(date);
    start.setMinutes(30);
    const end = new Date(date);
    end.setMinutes(0);
    end.setHours(end.getHours() + 1);

    const result = db
      .select()
      .from(activities)
      .where(
        and(
          gte(activities.timestamp, start.toISOString()),
          lt(activities.timestamp, end.toISOString()),
        ),
      )
      .all();

    return result;
  }
}

export function getActivitiesByDay(date: Date) {
  const db = createDb();
  const start = new Date(date);
  const end = new Date(date);

  start.setHours(0, 0, 0);
  end.setHours(23, 59, 0);

  const result: Activity[] = db
    .select()
    .from(activities)
    .where(
      and(
        gte(activities.timestamp, start.toISOString()),
        lt(activities.timestamp, end.toISOString()),
      ),
    )
    .all();

  const allActivities: Activity[] = [];
  while (start < end) {
    let found = false;
    for (const activity of result) {
      if (activity.timestamp != null) {
        const currentDate = new Date(activity.timestamp);
        if (currentDate.getHours() === start.getHours()) {
          if (start.getMinutes() < 30) {
            if (currentDate.getMinutes() < 30) {
              allActivities.push(activity);
              found = true;
            }
          } else {
            if (currentDate.getMinutes() >= 30) {
              allActivities.push(activity);
              found = true;
            }
          }
        }
      }
    }
    if (!found) {
      allActivities.push({
        id: 0,
        name: "",
        timestamp: start.toISOString(),
      });
    }
    start.setMinutes(start.getMinutes() + 30);
  }

  return allActivities;
}
