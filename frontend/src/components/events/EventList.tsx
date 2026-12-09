import type { CampusEvent } from "../../types/campus-event";
import EventCard from "./EventCard";

interface EventListProps {
  events: CampusEvent[];
  emptyText?: string;
}

function EventList({
  events,
  emptyText = "Etkinlik bulunamadı.",
}: EventListProps) {
  if (events.length === 0) {
    return (
      <p className="sonuc" aria-live="polite">
        {emptyText}
      </p>
    );
  }

  return (
    <section className="etkinlik-kartlari etkinlik-listesi">
      {events.map((event) => (
        <EventCard key={event._id} event={event} />
      ))}
    </section>
  );
}

export default EventList;
