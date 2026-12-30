// Status entries are calendar dates. Format the ISO date in the same zone
// used to parse it, even when the visitor lives west of UTC.
const calendarDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function StatusDate({ date }: { date: string }) {
  return (
    <time dateTime={date} className="block text-sm font-medium text-brand-primary">
      {calendarDate.format(new Date(date))}
    </time>
  );
}
