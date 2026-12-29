export const EVENT_TYPES = ["Health Program", "Immunization", "Maternal & Child Health", "Health Education", "Medical Mission", "Meeting", "Community Event", "Other"];
export const EVENT_FIELDS = ["title", "event_type", "event_date", "start_time", "end_time", "location", "description"] as const;
export type EventField = typeof EVENT_FIELDS[number];
export type EventValues = Record<EventField, string>;
export type EventState = { errors: Partial<Record<EventField, string>>; message: string };
export function emptyEventValues(): EventValues {
  return { title: "", event_type: "", event_date: "", start_time: "", end_time: "", location: "", description: "" };
}
export function readEventValues(form: FormData): EventValues {
  const values = emptyEventValues();
  for (const field of EVENT_FIELDS) {
    const value = form.get(field);
    values[field] = typeof value === "string" ? value.trim() : "";
  }
  return values;
}
export function validateEvent(values: EventValues, today: string): EventState["errors"] {
  const errors: EventState["errors"] = {};
  if (!values.title || [...values.title].length > 255) errors.title = "Enter an event title of up to 255 characters.";
  if (!EVENT_TYPES.includes(values.event_type)) errors.event_type = "Select a valid event type.";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(values.event_date) ? new Date(`${values.event_date}T00:00:00Z`) : new Date(NaN);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== values.event_date || values.event_date < today) errors.event_date = "Enter a valid date that is today or later.";
  const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  for (const field of ["start_time", "end_time"] as const) if (values[field] && !timePattern.test(values[field])) errors[field] = "Enter a valid time.";
  if (!errors.start_time && !errors.end_time && values.start_time && values.end_time && values.end_time <= values.start_time) errors.end_time = "The end time must be later than the start time.";
  if ([...values.location].length > 255) errors.location = "Location may not exceed 255 characters.";
  if ([...values.description].length > 5000) errors.description = "Description may not exceed 5000 characters.";
  return errors;
}
