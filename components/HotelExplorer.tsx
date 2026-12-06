"use client";
import { useState } from "react";
import type { Hotel } from "@/lib/stays";
import { HotelCard } from "./Shared";
interface ExplorerProps {
  hotels: Hotel[];
  initialCity: string;
  cities: string[];
}
export default function HotelExplorer({ hotels, cities, initialCity }: ExplorerProps) {
  const [city, setCity] = useState(initialCity);
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState("featured");
  const visible = hotels.filter(
    (hotel) =>
      (!city || hotel.city === city) &&
      [hotel.name, hotel.city, hotel.style]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (order !== "featured")
    visible.sort(
      (a, b) =>
        ((a.rooms[0]?.rate ?? 0) - (b.rooms[0]?.rate ?? 0)) * (order === "low" ? 1 : -1),
    );
  function reset() {
    setCity("");
    setQuery("");
    setOrder("featured");
  }
  return (
    <>
      <div className="panel grid gap-4 sm:grid-cols-3">
        <label className="field">
          Search hotels
          <input
            type="search"
            value={query}
            placeholder="Hotel, city or style"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="field">
          Destination
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">All destinations</option>
            {cities.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Sort by
          <select value={order} onChange={(e) => setOrder(e.target.value)}>
            <option value="featured">Featured</option>
            <option value="low">Price · low to high</option>
            <option value="high">Price · high to low</option>
          </select>
        </label>
      </div>
      <div className="my-6 flex justify-between">
        <p role="status" className="small">
          {visible.length} {visible.length === 1 ? "hotel" : "hotels"} found
        </p>
        {(query || city || order !== "featured") && (
          <button className="cursor-pointer  underline" onClick={reset}>
            Clear filters
          </button>
        )}
      </div>
      {visible.length ? (
        <div className="grid gap-x-7 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} showStyle />
          ))}
        </div>
      ) : (
        <div className="panel">
          <h2>No matching hotels</h2>
          <p className="mt-2">
            {query.trim() ? <>No hotels match &ldquo;{query.trim()}&rdquo;</> : "No hotels match your filters"}
            {city ? ` in ${city}.` : "."}
          </p>
          <button type="button" className="primary mt-4" onClick={reset}>
            Show all hotels
          </button>
        </div>
      )}
    </>
  );
}
