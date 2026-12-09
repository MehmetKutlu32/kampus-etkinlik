import { useEffect, useState } from "react";
import { getErrorMessage } from "../api/client";
import { getEvents } from "../api/event-service";
import { ErrorMessage, Loading } from "../components/common/Status";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";
import { useEvents } from "../context/EventsContext";
import type { CampusEvent, Category } from "../types/campus-event";
import { CATEGORIES } from "../types/campus-event";

function EventsPage() {
  // Süzgeç yokken tam liste context'ten gelir (eklenen/silinen hemen görünür).
  const context = useEvents();
  // Arama metnini sadece bu sayfa kullanıyor: state burada kalır.
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<Category | "">("");

  // Süzgeç varsa sonuç API'den parametreyle istenir: süzmeyi backend yapar.
  const [filtered, setFiltered] = useState<CampusEvent[]>([]);
  const [filterLoading, setFilterLoading] = useState(false);
  const [filterError, setFilterError] = useState("");

  const isFiltering = searchText.trim() !== "" || category !== "";

  // Arama ya da kategori değişince getEvents yeniden çağrılır:
  // /events?search=atölye&category=Seminer
  useEffect(() => {
    if (!isFiltering) return;
    let ignore = false; // eski isteğin yanıtı yenisinin üstüne yazmasın
    // Her tuşta değil, yazma 300 ms durunca istek atılır
    const timer = setTimeout(() => {
      getEvents({ search: searchText, category })
        .then((list) => {
          if (ignore) return;
          setFiltered(list);
          setFilterError("");
        })
        .catch((err: unknown) => {
          if (!ignore) setFilterError(getErrorMessage(err));
        })
        .finally(() => {
          if (!ignore) setFilterLoading(false);
        });
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [searchText, category, isFiltering]);

  // Değer değiştiği anda "Yükleniyor" görünsün; istek 300 ms sonra gider.
  function handleSearchChange(text: string) {
    setSearchText(text);
    setFilterLoading(true);
  }

  function handleCategoryChange(value: Category | "") {
    setCategory(value);
    setFilterLoading(true);
  }

  const list = isFiltering ? filtered : context.events;
  const loading = isFiltering ? filterLoading : context.loading;
  const error = isFiltering ? filterError : context.error;

  return (
    <>
      <h2>Tüm Etkinlikler</h2>
      <EventFilter
        searchText={searchText}
        category={category}
        categories={CATEGORIES}
        onSearchChange={handleSearchChange}
        onCategoryChange={handleCategoryChange}
      />
      {/* Sırayla: yükleniyor mu? hata var mı? liste boş mu? değilse kartlar */}
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : list.length === 0 ? (
        <p className="sonuc" aria-live="polite">
          {isFiltering ? "Aramanıza uygun etkinlik bulunamadı." : "Henüz etkinlik yok."}
        </p>
      ) : (
        <>
          <p className="filtre-sonuc" aria-live="polite">
            {list.length} etkinlik listeleniyor.
          </p>
          <EventList events={list} />
        </>
      )}
    </>
  );
}

export default EventsPage;
