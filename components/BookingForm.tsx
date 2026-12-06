"use client";

import { useActionState, useState } from "react";
import { createBookingAction } from "@/app/booking-actions";
import { money, type Hotel, type Room } from "@/lib/stays";
import { StayPhoto } from "./Shared";

interface BookingProps {
  hotel: Hotel;
  room: Room;
  minimumDate: string;
}

export default function BookingForm({ hotel, room, minimumDate }: BookingProps) {
  const [arrival, setArrival] = useState("");
  const [departure, setDeparture] = useState("");
  const [state, dispatch, pending] = useActionState(createBookingAction, {});
  const nights = arrival >= minimumDate && departure > arrival
    ? (Date.parse(departure) - Date.parse(arrival)) / 86_400_000
    : 0;

  return (
    <div className="grid items-start gap-6 md:grid-cols-[1.2fr_1fr]">
      <form action={dispatch} className="panel">
        <input type="hidden" name="room" value={room.id} />
        <h2 className="">Guest and dates</h2>
        <div className="my-5 grid gap-4 sm:grid-cols-2">
          <label className="field sm:col-span-2">
            Guest name
            <input
              autoComplete="name"
              required
              name="guestName"
              minLength={2}
              maxLength={100}
            />
          </label>
          <label className="field">
            Check-in
            <input
              type="date"
              required
              name="arrival"
              min={minimumDate}
              value={arrival}
              onChange={(e) => setArrival(e.target.value)}
            />
          </label>
          <label className="field">
            Checkout
            <input
              type="date"
              required
              name="departure"
              min={arrival || minimumDate}
              value={departure}
              onChange={(e) => setDeparture(e.target.value)}
            />
            {arrival && (
              <span className="small">
                Choose a checkout date after your check-in date.
              </span>
            )}
          </label>
        </div>
        <div className="mb-5 border-y border-line py-4" aria-live="polite">
          {nights > 0 ? (
            <>
              <p className="small">
                {money(room.rate)} × {nights}{" "}
                {nights === 1 ? "night" : "nights"}
              </p>
              <p className="mt-1 ">
                Total <strong>{money(nights * room.rate)}</strong>
              </p>
            </>
          ) : (
            <p className="small">Choose valid dates to see your total.</p>
          )}
        </div>
        {state.error && <p role="alert" className="error mb-4">{state.error}</p>}
        <button type="submit" className="primary" disabled={pending}>
          {pending ? "Saving…" : "Request booking"}
        </button>
      </form>
      <aside className="panel">
        <div className="aspect-[2.4] overflow-hidden rounded-md">
          <StayPhoto
            src={room.image}
            alt={"Representative interior of the " + room.name}
          />
        </div>
        <p className="eyebrow mt-4">{hotel.city}</p>
        <h3 className="mt-1">{hotel.name}</h3>
        <p>{room.name}</p>
        <p className="small mt-2">
          Up to {room.capacity} guests · {money(room.rate)} / night
        </p>
      </aside>
    </div>
  );
}
