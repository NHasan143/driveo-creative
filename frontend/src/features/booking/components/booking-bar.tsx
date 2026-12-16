"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { ArrowRightIcon, CaretDownIcon } from "@/components/icons/design-icons";
import { siteConfig } from "@/config/site";
import { HIRE_HOURS, type City, type ServiceType } from "@/domain/booking";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { cn } from "@/lib/cn";
import { bookHref } from "../book-link";

type Mode = "oneWay" | "hourly" | "tours";

interface BookingBarProps {
  locale: Locale;
  labels: Dictionary["site"]["booking"];
  /** The page's service, e.g. on a service page; "By the hour" always means hourly hire. */
  service?: ServiceType | null;
  city?: City;
  /** Tab selected first; defaults from `service`. */
  initialMode?: Mode;
  className?: string;
}

const HOUR_OPTIONS = Array.from({ length: HIRE_HOURS.max - HIRE_HOURS.min + 1 }, (_, index) => HIRE_HOURS.min + index);
/** The Business Van seats six, the largest car in the fleet. */
const PASSENGER_OPTIONS = [1, 2, 3, 4, 5, 6];

function todayIso() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

function Field({ label, htmlFor, children, className }: { label: string; htmlFor: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      <label htmlFor={htmlFor} className="text-sm leading-[1.2] font-bold text-[#e8e1d6] uppercase xl:text-[0.8125rem]">
        {label}
      </label>
      {children}
    </div>
  );
}

const boxClass =
  "relative flex h-10 items-center rounded-[0.625rem] border border-field-border bg-white/10 text-white transition-colors focus-within:border-gold/80";
const inputClass =
  "h-full w-full min-w-0 appearance-none border-0 bg-transparent px-3 text-[0.9375rem] leading-[1.2] font-medium text-white placeholder:font-normal placeholder:text-[#adadad] focus:outline-none [color-scheme:dark]";
/* Native date and time pickers stay usable but invisible, under the design's chevron. */
const pickerClass =
  "pe-9 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-y-0 [&::-webkit-calendar-picker-indicator]:end-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-10 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0";

function Chevron() {
  return <CaretDownIcon aria-hidden="true" className="pointer-events-none absolute end-3 size-4 text-[#d9d2c7]" />;
}

/** Date or time input that shows "Select Date" / "Select Time" until a value is picked, as designed. */
function PickerInput({ id, name, type, placeholder, min }: { id: string; name: string; type: "date" | "time"; placeholder: string; min?: string }) {
  const [value, setValue] = useState("");
  return (
    <div className={boxClass}>
      <input
        id={id}
        name={name}
        type={type}
        required
        min={min}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className={cn(inputClass, pickerClass, !value && "text-transparent [&::-webkit-datetime-edit]:opacity-0")}
      />
      {!value && (
        <span aria-hidden="true" className="pointer-events-none absolute start-3 text-[0.9375rem] font-medium text-white">
          {placeholder}
        </span>
      )}
      <Chevron />
    </div>
  );
}

/**
 * "Where to next?": the booking panel on dark glass. One way and By the hour go
 * on to the booking page with the choices pre-filled; Chauffeur Tours opens an
 * enquiry email, since tours are quoted by hand.
 */
export function BookingBar({ locale, labels, service, city, initialMode, className }: BookingBarProps) {
  const router = useRouter();
  const id = useId();
  const [mode, setMode] = useState<Mode>(initialMode ?? (service === "hourly_hire" ? "hourly" : "oneWay"));
  const [minDate, setMinDate] = useState<string>();

  // "Today" must come from the visitor's clock, not the build server's.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMinDate(todayIso()), []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim();

    if (mode === "tours") {
      const body = [
        `${labels.tour}: ${text("tour")}`,
        `${labels.pickup}: ${text("pickup")}`,
        `${labels.date}: ${text("date")} ${text("time")}`,
        `${labels.passengers}: ${text("passengers")}`,
      ].join("\n");
      window.location.href = `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(labels.tourSubject)}&body=${encodeURIComponent(body)}`;
      return;
    }

    const oneWayService = service && service !== "hourly_hire" ? service : "";
    const hourly = mode === "hourly";
    router.push(
      bookHref(locale, {
        service: hourly ? "hourly_hire" : oneWayService,
        city,
        pickup: text("pickup"),
        dropoff: hourly ? undefined : text("dropoff"),
        hours: hourly ? Number(data.get("hours")) : undefined,
        date: text("date"),
        time: text("time"),
        passengers: Number(data.get("passengers")) || undefined,
      }),
    );
  }

  const tabs: { key: Mode; label: string }[] = [
    { key: "oneWay", label: labels.oneWay },
    { key: "hourly", label: labels.byTheHour },
    { key: "tours", label: labels.tours },
  ];

  const selectBox = (name: string, options: { value: string | number; label: string }[], defaultValue?: string | number) => (
    <div className={boxClass}>
      <select id={`${id}-${name}`} name={name} defaultValue={defaultValue} className={cn(inputClass, "cursor-pointer pe-9")}>
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-char">
            {option.label}
          </option>
        ))}
      </select>
      <Chevron />
    </div>
  );

  return (
    <form
      onSubmit={handleSubmit}
      aria-label={labels.label}
      className={cn(
        "flex w-full flex-col gap-6 bg-[rgba(18,17,16,0.9)] p-5 text-start backdrop-blur-[10px] sm:rounded-3xl sm:border sm:border-white/12 sm:p-8 sm:shadow-[0_24px_60px_rgba(0,0,0,0.45)] xl:gap-8",
        className,
      )}
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-xl leading-[1.2] font-bold text-white uppercase">{labels.title}</h2>
        <div role="group" aria-label={labels.label} className="flex flex-wrap items-center gap-1.5 sm:gap-3">
          {tabs.map((tab) => {
            const active = mode === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(tab.key)}
                className={cn(
                  "inline-flex h-9 items-center rounded-full px-2 text-[0.8125rem] leading-[1.2] font-bold whitespace-nowrap transition-colors sm:px-3.5 sm:text-[0.9375rem]",
                  active ? "bg-gold text-char" : "border border-field-border text-white hover:border-white/60",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-6 sm:grid sm:grid-cols-2 sm:gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
        <Field label={labels.pickup} htmlFor={`${id}-pickup`}>
          <div className={boxClass}>
            <input
              id={`${id}-pickup`}
              name="pickup"
              required
              minLength={2}
              maxLength={300}
              autoComplete="off"
              placeholder={labels.placeholder}
              className={inputClass}
            />
          </div>
        </Field>

        {mode === "oneWay" && (
          <Field label={labels.dropoff} htmlFor={`${id}-dropoff`}>
            <div className={boxClass}>
              <input
                id={`${id}-dropoff`}
                name="dropoff"
                required
                minLength={2}
                maxLength={300}
                autoComplete="off"
                placeholder={labels.placeholder}
                className={inputClass}
              />
            </div>
          </Field>
        )}
        {mode === "hourly" && (
          <Field label={labels.duration} htmlFor={`${id}-hours`}>
            {selectBox(
              "hours",
              HOUR_OPTIONS.map((hours) => ({ value: hours, label: labels.hours.replace("{count}", String(hours)) })),
              HIRE_HOURS.min,
            )}
          </Field>
        )}
        {mode === "tours" && (
          <Field label={labels.tour} htmlFor={`${id}-tour`}>
            {selectBox("tour", labels.tourOptions.map((option) => ({ value: option, label: option })))}
          </Field>
        )}

        <Field label={labels.date} htmlFor={`${id}-date`}>
          <PickerInput id={`${id}-date`} name="date" type="date" min={minDate} placeholder={labels.selectDate} />
        </Field>

        <Field label={labels.time} htmlFor={`${id}-time`}>
          <PickerInput id={`${id}-time`} name="time" type="time" placeholder={labels.selectTime} />
        </Field>

        <Field label={labels.passengers} htmlFor={`${id}-passengers`} className="sm:col-span-2 lg:col-span-1">
          {selectBox("passengers", PASSENGER_OPTIONS.map((count) => ({ value: count, label: String(count) })), 1)}
        </Field>
      </div>

      <div className="flex flex-col gap-6">
        <button
          type="submit"
          className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-gold px-5 text-[0.9375rem] leading-[1.2] font-semibold text-char transition-[background-color,transform] hover:-translate-y-px hover:bg-[#f7c45c] sm:w-fit"
        >
          {mode === "tours" ? labels.enquire : labels.submit}
          <ArrowRightIcon aria-hidden="true" className="size-3.5 rtl:-scale-x-100" />
        </button>
        <p className="text-center text-[0.8125rem] leading-[1.4] text-[#d9d2c7] sm:text-start sm:text-sm">
          {labels.notePrefix} <strong className="font-bold text-gold">{labels.noteTime}</strong> {labels.noteSuffix}
        </p>
      </div>
    </form>
  );
}
