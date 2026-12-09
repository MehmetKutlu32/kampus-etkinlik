import { useNavigate, useParams } from "react-router-dom";
import { ErrorMessage, Loading } from "../components/common/Status";
import EventForm from "../components/forms/EventForm";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import { findEventById } from "../utils/filter-events";
import { apiDateToInput } from "../utils/format-date";
import NotFoundPage from "./NotFoundPage";

function EditEventPage() {
  const { id = "" } = useParams();
  const { events, loading, error, updateEvent } = useEvents();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;

  const event = findEventById(events, id);
  if (!event) return <NotFoundPage />;

  // Adres elle yazılarak da açılabilir: sahibi değilse form yerine mesaj
  if (user === null || event.owner !== user._id) {
    return (
      <>
        <h2>Etkinlik Güncelle</h2>
        <ErrorMessage message="Bu etkinlik size ait değil." />
      </>
    );
  }

  return (
    <div className="form-kart">
      <h2>Etkinlik Güncelle</h2>
      <EventForm
        // Etkinlikte kontenjan sayı, formda metin; tarih kutunun biçimine çevrilir
        initialData={{
          title: event.title,
          category: event.category,
          capacity: String(event.capacity),
          date: apiDateToInput(event.date),
          time: event.time,
          location: event.location,
          description: event.description,
        }}
        submitText="Güncelle"
        onSubmit={async (data) => {
          await updateEvent(event._id, data); // hata olursa form gösterir
          navigate("/admin");
        }}
      />
    </div>
  );
}

export default EditEventPage;
