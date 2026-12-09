import { useNavigate, useParams } from "react-router-dom";
import EventForm from "../components/forms/EventForm";
import { useEvents } from "../context/EventsContext";
import { findEventById } from "../utils/filter-events";
import { apiDateToInput } from "../utils/format-date";
import NotFoundPage from "./NotFoundPage";

function EditEventPage() {
  const { id } = useParams();
  const { events, updateEvent } = useEvents();
  const navigate = useNavigate();
  const event = findEventById(events, id ?? "");
  if (!event) return <NotFoundPage />;

  return (
    <div className="form-kart">
      <h2>Etkinlik Güncelle</h2>
      <EventForm
        // Etkinlikte kontenjan sayı, formda metin; tarih kutunun biçimine çevrilir
        initialData={{
          ...event,
          capacity: String(event.capacity),
          date: apiDateToInput(event.date),
        }}
        submitText="Güncelle"
        onSubmit={async (data) => {
          updateEvent(event._id, data);
          navigate("/admin");
        }}
      />
    </div>
  );
}

export default EditEventPage;
