import { Link } from "react-router-dom";
import type { CampusEvent } from "../../types/campus-event";
import { apiDateToInput, formatDate } from "../../utils/format-date";

interface EventDetailProps {
  event: CampusEvent;
  canEdit: boolean; // giriş yapan kullanıcı etkinliğin sahibi mi?
}

function EventDetail({ event, canEdit }: EventDetailProps) {
  return (
    <article className="detay">
      <section className="detay-grid">
        {event.image && (
          <figure>
            <img src={event.image} alt={`${event.title} afişi`} width={480} />
            <figcaption>{event.title} afişi</figcaption>
          </figure>
        )}

        <div className="kunye-kart">
          <h2>Etkinlik Künyesi</h2>
          <dl>
            <dt>Tarih</dt>
            <dd>
              <time dateTime={`${apiDateToInput(event.date)}T${event.time}`}>
                {formatDate(event.date)}, {event.time}
              </time>
            </dd>

            <dt>Yer</dt>
            <dd>{event.location}</dd>

            <dt>Kategori</dt>
            <dd>{event.category}</dd>

            <dt>Kontenjan</dt>
            <dd>{event.capacity} kişi</dd>
          </dl>
        </div>
      </section>

      <h2>Açıklama</h2>
      <p className="aciklama-paragraf">{event.description}</p>

      <div className="detay-aksiyonlar">
        <Link to="/events" className="listeye-don-link">
          &larr; Listeye dön
        </Link>
        {canEdit && (
          <Link to={`/admin/${event._id}/edit`} className="buton-guncelle-link">
            Bu etkinliği güncelle
          </Link>
        )}
      </div>
    </article>
  );
}

export default EventDetail;
