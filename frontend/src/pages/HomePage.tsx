import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { getUpcomingEvents } from "../api/event-service";
import { ErrorMessage, Loading } from "../components/common/Status";
import EventList from "../components/events/EventList";
import type { CampusEvent } from "../types/campus-event";

// Yaklaşanları backend hesaplar (/events/upcoming): bugün ve sonrası, en yakın önce.
function HomePage() {
  const [upcoming, setUpcoming] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    getUpcomingEvents()
      .then((list) => {
        if (!ignore) setUpcoming(list.slice(0, 2));
      })
      .catch((err: unknown) => {
        if (!ignore) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <>
      <h2>Yaklaşan Etkinlikler</h2>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <EventList events={upcoming} emptyText="Yaklaşan etkinlik yok." />
      )}
      <div className="tumunu-gor-kutusu">
        <Link to="/events" className="link-devam">
          Tüm etkinlikleri gör &rarr;
        </Link>
      </div>
    </>
  );
}

export default HomePage;
