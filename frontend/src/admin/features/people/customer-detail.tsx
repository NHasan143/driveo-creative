"use client";

import { ExternalLink, Inbox, Map as MapIcon } from "lucide-react";
import { useParams } from "next/navigation";
import { Suspense,useState, type ReactNode } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/admin/components/layout/page-header";
import { Button } from "@/admin/components/ui/button";
import { ConfirmDialog } from "@/admin/components/ui/confirm-dialog";
import { Badge, Card, CardBody, CardHeader, EmptyState, Skeleton } from "@/admin/components/ui/primitives";
import { IS_LOCAL_DEMO } from "@/admin/lib/content";
import { formatDate, fullName, useCustomer, useSetCustomerActive, type CustomerDetail } from "@/admin/lib/people";
import { env } from "@/config/env";
import { formatDistance, formatDuration, RouteMap } from "@/features/maps";
import { en } from "@/i18n/dictionaries/en";
import { hasLocale, localeMeta } from "@/i18n/config";
import { NeedsApi } from "./needs-api";

const STATUS = {
  pending: { label: "Pending", tone: "warning" },
  confirmed: { label: "Confirmed", tone: "primary" },
  completed: { label: "Completed", tone: "success" },
  cancelled: { label: "Cancelled", tone: "neutral" },
} as const;

/** Bookings are confirmed and assigned in Django's admin, on the API's own origin. */
function djangoAdminUrl(bookingId: number) {
  return `${new URL(env.apiBaseUrl).origin}/admin/bookings/booking/${bookingId}/change/`;
}

const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR" });

export function CustomerDetailScreen() {
  // const { id } = useParams<{ id: string }>();
  if (IS_LOCAL_DEMO) return <NeedsApi />;
  return (
    <Suspense fallback = {<Skeleton className="h-64" />}>
      <CustomerLoader />
    </Suspense>
    );
  }

function CustomerLoader() {
  const {id} = useParams<{id: string}>();
  const { data, isPending, isError, error } = useCustomer(id);
  if (isPending) return <Skeleton className="h-64" />;
  if (isError) {
    return (
      <p role="alert" className="text-sm text-danger">
        {(error as Error).message}
      </p>
    );
  }
  return <CustomerView customer={data} />;
}

function CustomerView({ customer }: { customer: CustomerDetail }) {
  const setActive = useSetCustomerActive(customer.id);
  const [confirmOpen, setConfirmOpen] = useState(false);
  // One route map at a time, opened on request.
  const [openRoute, setOpenRoute] = useState<number | null>(null);

  async function toggleActive() {
    try {
      await setActive.mutateAsync(!customer.is_active);
      toast.success(customer.is_active ? "Account deactivated" : "Account reactivated");
    } catch (error) {
      toast.error("Couldn't change the account", { description: (error as Error).message });
    } finally {
      setConfirmOpen(false);
    }
  }

  const language = hasLocale(customer.locale) ? localeMeta[customer.locale].label : customer.locale;

  return (
    <>
      <PageHeader
        title={fullName(customer)}
        breadcrumbs={[{ label: "Customers", href: "/admin/customers" }]}
        actions={
          customer.is_active ? (
            <Button variant="danger-ghost" onClick={() => setConfirmOpen(true)}>
              Deactivate account
            </Button>
          ) : (
            <Button variant="secondary" onClick={toggleActive} loading={setActive.isPending}>
              Reactivate account
            </Button>
          )
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <Card>
          <CardHeader title="Details" />
          <CardBody>
            <dl className="grid gap-3 text-sm">
              <Detail label="Email">{customer.email}</Detail>
              <Detail label="Phone">
                <span dir="ltr">{customer.phone || "—"}</span>
              </Detail>
              <Detail label="Email language">{language}</Detail>
              <Detail label="Joined">{formatDate(customer.date_joined)}</Detail>
              <Detail label="Last sign-in">{formatDate(customer.last_login, true)}</Detail>
              <Detail label="Status">
                <Badge tone={customer.is_active ? "success" : "neutral"} dot>
                  {customer.is_active ? "Active" : "Deactivated"}
                </Badge>
              </Detail>
            </dl>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Bookings"
            description="Bookings made while signed in. Confirm, assign a chauffeur or cancel them in the Django admin."
          />
          {customer.bookings.length === 0 ? (
            <EmptyState
              icon={<Inbox aria-hidden="true" />}
              title="No bookings yet"
              description="Bookings this customer makes while signed in will appear here."
            />
          ) : (
            <ul className="divide-y divide-border">
              {customer.bookings.map((request) => (
                <li key={request.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm">
                  <span className="font-mono font-semibold" dir="ltr">
                    {request.reference}
                  </span>
                  <Badge tone={STATUS[request.status].tone}>{STATUS[request.status].label}</Badge>
                  <span className="min-w-0 flex-1 text-muted-foreground">
                    {en.booking.serviceOptions[request.service as keyof typeof en.booking.serviceOptions] ??
                      request.service}{" "}
                    · {en.cities.names[request.city as keyof typeof en.cities.names] ?? request.city} ·{" "}
                    {formatDate(request.journey_date)} {request.journey_time.slice(0, 5)}
                  </span>
                  <span className="tabular-nums">
                    {request.currency === "EUR"
                      ? money.format(Number(request.total_price))
                      : `${request.total_price} ${request.currency}`}
                  </span>
                  <button
                    type="button"
                    aria-expanded={openRoute === request.id}
                    onClick={() => setOpenRoute((current) => (current === request.id ? null : request.id))}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <MapIcon aria-hidden="true" className="size-3.5" />
                    {openRoute === request.id ? "Hide route" : "Route"}
                  </button>
                  <a
                    href={djangoAdminUrl(request.id)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    Open <ExternalLink aria-hidden="true" className="size-3.5" />
                  </a>
                  {request.route?.distance_meters != null && (
                    <span className="basis-full text-xs text-muted-foreground">
                      {request.pickup_location}
                      {request.destination && ` → ${request.destination}`} ·{" "}
                      {formatDistance(request.route.distance_meters, "en-GB", request.city)}
                      {request.route.duration_seconds != null &&
                        `, about ${formatDuration(request.route.duration_seconds, "en-GB")}`}
                    </span>
                  )}
                  {openRoute === request.id && (
                    <RouteMap
                      className="mt-2 basis-full"
                      route={request.route}
                      labels={en.routeMap}
                      locale="en"
                      city={request.city}
                      origin={request.pickup_location}
                      destination={request.destination || undefined}
                      hourly={!request.destination}
                      height="18rem"
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Deactivate this account?"
        description={`${fullName(customer)} won't be able to sign in on the website. Their bookings stay. You can reactivate the account later.`}
        confirmLabel="Deactivate"
        busy={setActive.isPending}
        onConfirm={toggleActive}
      />
    </>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 break-words">{children}</dd>
    </div>
  );
}
