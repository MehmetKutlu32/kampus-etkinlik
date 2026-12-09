import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { getEventById } from "../api/event-service";
import { ErrorMessage, Loading } from "../components/common/Status";
import EventDetail from "../components/events/EventDetail";
import { useAuth } from "../context/AuthContext";
import type { CampusEvent } from "../types/campus-event";

// Detay listeden bulunmaz: adres doğrudan açılabilir, o an liste henüz
// yüklenmemiş olabilir. Sayfa kendi verisini id ile kendisi ister.
function EventDetailPage() {
  const { id = "" } = useParams(); // 1. adres
  const { user } = useAuth();
  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 2. veri: id değişince (başka etkinliğe geçilince) yeniden istenir
  useEffect(() => {
    let ignore = false;
    getEventById(id)
      .then((data) => {
        if (ignore) return;
        setEvent(data);
        setError("");
      })
      .catch((err: unknown) => {
        // Etkinlik yoksa backend 404 döner -> "Kayıt bulunamadı."
        if (!ignore) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  // 3. üç durum
  if (loading) return <Loading />;
  if (error || !event) {
    return (
      <>
        <h2>Etkinlik</h2>
        <ErrorMessage message={error} />
        <Link to="/events" className="listeye-don-link">
          &larr; Listeye dön
        </Link>
      </>
    );
  }

  return (
    <>
      <h2>{event.title}</h2>
      {/* "Bu etkinliği güncelle" yalnızca sahibine */}
      <EventDetail event={event} canEdit={user !== null && event.owner === user._id} />
    </>
  );
}

export default EventDetailPage;
