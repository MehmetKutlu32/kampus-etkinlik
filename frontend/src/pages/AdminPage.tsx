import { useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { ErrorMessage, Loading } from "../components/common/Status";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import type { CampusEvent } from "../types/campus-event";
import { formatDate } from "../utils/format-date";

function AdminPage() {
  const { events, loading, error, deleteEvent } = useEvents();
  const { user } = useAuth();
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  // Düğmeleri gizlemek arayüzü sadeleştirir; asıl kontrol backend'de (403).
  const isOwner = (event: CampusEvent) => user !== null && event.owner === user._id;

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`"${title}" silinsin mi?`)) return; // 1. onay
    setActionError("");
    setDeletingId(id);
    try {
      await deleteEvent(id); // 2. API, 3. başarılıysa state'ten çıkar
    } catch (err) {
      // 403 gelirse "Bu etkinlik size ait değil."
      setActionError(getErrorMessage(err));
    } finally {
      setDeletingId("");
    }
  }

  return (
    <>
      <h2>Etkinlik Yönetimi</h2>
      <p>
        <Link to="/admin/new" className="buton-link">
          + Yeni etkinlik
        </Link>
      </p>

      {actionError && <ErrorMessage message={actionError} />}

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : events.length === 0 ? (
        <p className="sonuc">Henüz etkinlik yok.</p>
      ) : (
        <table className="tablo">
          <thead>
            <tr>
              <th>Etkinlik</th>
              <th>Tarih</th>
              <th>Kategori</th>
              <th>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event._id}>
                <td data-baslik="Etkinlik">{event.title}</td>
                <td data-baslik="Tarih">{formatDate(event.date)}</td>
                <td data-baslik="Kategori">{event.category}</td>
                <td className="islemler">
                  {/* Düzenle ve Sil yalnızca etkinliğin sahibine */}
                  {isOwner(event) ? (
                    <>
                      <Link to={`/admin/${event._id}/edit`} className="buton-link">
                        Düzenle
                      </Link>
                      <button
                        type="button"
                        className="buton-link buton-sil"
                        disabled={deletingId === event._id}
                        onClick={() => handleDelete(event._id, event.title)}
                      >
                        {deletingId === event._id ? "Siliniyor…" : "Sil"}
                      </button>
                    </>
                  ) : (
                    <span className="sahip-degil">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

export default AdminPage;
