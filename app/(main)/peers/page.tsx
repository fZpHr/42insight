"use client";
import React from 'react';
import { avatarSrc } from "@/lib/avatar";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"
import { ProjectPicker } from "./ProjectPicker";
import {
    Empty,
    EmptyContent,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from "@/components/ui/empty"
import { TriangleAlert, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Project } from "@/types";
import { PROJECT_ORDER } from "@/lib/forty-two/peer-projects";
import { useSession } from 'next-auth/react';
import { useCampus } from "@/contexts/CampusContext";
import { LoadingScreen } from "@/components/LoadingScreen";
import { fetchJson } from "@/lib/api-client";

const ALL_PROJECTS = "all";

function levelLabel(level: number | null) {
    return level == null ? "Level unavailable" : `Level ${level.toFixed(2)}`;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "short", year: "numeric",
});

function RegistrationDates({ registeredAt, updatedAt }: {
    registeredAt: string | null;
    updatedAt: string | null;
}) {
    const registered = Date.parse(registeredAt ?? "");
    const age = Math.max(0, Math.floor((Date.now() - registered) / 86400000));
    const updated = Date.parse(updatedAt ?? "");
    const days = Math.floor((Date.now() - updated) / 86400000);
    const recent = days >= 0 && days < 7;

    return (
        <div className="space-y-1 text-xs text-muted-foreground">
            {Number.isFinite(registered) && (
                <p title={dateFormat.format(registered)}>
                    Registered {age === 0 ? "within 24h" : age === 1 ? "1 day ago" : `${age} days ago`}
                </p>
            )}
            {Number.isFinite(updated) && (
                <p className={recent ? "font-medium text-emerald-700 dark:text-emerald-400" : ""}>
                    Updated {recent ? (days === 0 ? "within 24h" : days === 1 ? "1 day ago" : `${days} days ago`)
                        : dateFormat.format(updated)}
                </p>
            )}
        </div>
    );
}

async function fetchPeersData(campus?: string, projectId?: string) {
    const params = new URLSearchParams();
    if (campus) params.set("campus", campus);
    if (projectId && projectId !== ALL_PROJECTS) params.set("project", projectId);
    const query = params.toString();
    return fetchJson<Project[]>(`/api/peers${query ? `?${query}` : ""}`);
}





type ActiveLocation = { user?: { login?: string }; host?: string | null };

async function fetchPresence(campus: string) {
    const rows = await fetchJson<ActiveLocation[]>(`/api/locations/${encodeURIComponent(campus)}`);
    const hosts = new Map<string, string>();
    for (const row of rows) {
        if (row.user?.login) hosts.set(row.user.login, row.host || "On campus");
    }
    return hosts;
}

export default function PeersPage() {
    const { data: session } = useSession();
    const user = session?.user;
    const { selectedCampus } = useCampus();
    const effectiveCampus = selectedCampus || user?.campus;
    const [showTimeoutError, setShowTimeoutError] = React.useState(false);
    // Every project in one call is the expensive default -- nine pages a
    // campus. Picking one is the cheap path for a visitor who already knows
    // who they want to pair with.
    const [projectFilter, setProjectFilter] = React.useState<string>(ALL_PROJECTS);


    React.useEffect(() => {
        const timer = setTimeout(() => {
            setShowTimeoutError(true);
        }, 15000);
        return () => clearTimeout(timer);
    }, [effectiveCampus, projectFilter]);

    const { data, error, isLoading, isSuccess, isFetching, refetch } = useQuery<Project[]>({
        queryKey: ['peersData', 'v2', effectiveCampus, projectFilter],
        queryFn: () => fetchPeersData(effectiveCampus, projectFilter),
        enabled: !!user && !!effectiveCampus,
        staleTime: 30 * 60 * 1000,
    });

    const [onlineOnly, setOnlineOnly] = React.useState(false);
    const presence = useQuery({
        queryKey: ["peerPresence", effectiveCampus],
        queryFn: () => fetchPresence(effectiveCampus!),
        enabled: !!effectiveCampus && !!data?.length,
        staleTime: 60_000,
        refetchInterval: 60_000,
        retry: false,
    });
    const hosts = presence.isError ? undefined : presence.data;
    const filterOnline = onlineOnly && !!hosts;

    const projectPicker = (
        <div className="w-[min(65vw,280px)]">
            <ProjectPicker value={projectFilter} onChange={setProjectFilter} />
        </div>
    );


    // Keep the loading screen for as long as the request is actually running.
    // The timeout used to dismiss it at 15s while the fetch was still going,
    // so a slow campus rendered "No Peers found" over data that then arrived.
    if ((isLoading || isFetching) && !isSuccess) {
        return (
            <div className="container mx-auto px-2 py-6 space-y-4">
                <div className="flex justify-end">{projectPicker}</div>
                <LoadingScreen message="Loading peers..." />
            </div>
        );
    }


    function formatDate(isoString: string) {
        const d = new Date(isoString);

        const day = String(d.getDate()).padStart(2, "0");
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const year = d.getFullYear();

        const hour = String(d.getHours()).padStart(2, "0");
        const minute = String(d.getMinutes()).padStart(2, "0");

        return `${day}/${month}/${year} - ${hour}:${minute}`;
    }

    const filteredProjects = data?.map((project) => {
        const filteredSubscribers = project.subscribers.filter(sub =>
            sub.campus?.toLowerCase() === effectiveCampus?.toLowerCase() &&
            (!filterOnline || hosts?.has(sub.login))
        );
        return {
            ...project,
            subscribers: filteredSubscribers?.slice().sort((a, b) =>
                (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""),
            ),
        };
    })?.filter(project => project.subscribers && project.subscribers.length > 0) ?? [];

    const sortedProjects = filteredProjects?.slice().sort((a, b) => {
        const orderA = Object.values(PROJECT_ORDER).indexOf(a.id);
        const orderB = Object.values(PROJECT_ORDER).indexOf(b.id);

        if (orderA !== -1 && orderB !== -1) {
            return orderA - orderB;
        }
        if (orderA !== -1) return -1;
        if (orderB !== -1) return 1;
        return 0;
    });

    const handleLoginClick = (login: string) => {
        window.open(`https://profile.intra.42.fr/users/${login}`, '_blank');
    };

    if (error || !data?.length) {
        return <div className="container mx-auto px-2 py-6 space-y-4">
            <div className="flex justify-end">{projectPicker}</div>
            <div className="flex items-center justify-center">
                <Empty>
                    <EmptyHeader>
                        <EmptyMedia variant="icon">
                            <TriangleAlert />
                        </EmptyMedia>
                        <EmptyTitle>{error ? "Couldn’t load peers" : "No peers found"}</EmptyTitle>
                    </EmptyHeader>
                    <EmptyContent>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => refetch()}
                            disabled={isFetching}
                            className="gap-2"
                        >
                            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
                            Refresh
                        </Button>
                    </EmptyContent>
                </Empty>
            </div>
        </div>;
    }

    return (
        <div className="container mx-auto px-2 py-6">
            {/* Message d'erreur après timeout */}
            {/* Only a request that has not come back. An empty answer that arrived
                is not an API failure -- a campus with nobody logged in, or a
                piscine promotion of one person who turned out to be staff, was
                being reported as "42 API Issue" fifteen seconds later. */}
            {showTimeoutError && !isSuccess && (
                <Alert variant="destructive" className="mb-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>42 API Issue</AlertTitle>
                    <AlertDescription className="flex items-center justify-between">
                        <span>
                            The 42 API is taking longer than expected to respond. Please wait
                            a moment and refresh the page.
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.location.reload()}
                            className="ml-4 shrink-0"
                        >
                            Refresh
                        </Button>
                    </AlertDescription>
                </Alert>
            )}
            
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                    <p className="text-xl font-bold">
                        {sortedProjects.reduce((acc, project) => acc + project.subscribers.length, 0)} registrations
                    </p>
                    <p className="text-sm text-muted-foreground">
                        Registrations fetched {formatDate(data[0].updatedAt)}
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={filterOnline} disabled={!hosts}
                            onChange={event => setOnlineOnly(event.target.checked)} />
                        Online only
                    </label>
                    {projectPicker}
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => {
                            void refetch();
                            void presence.refetch();
                        }}
                        disabled={isFetching || presence.isFetching}
                        aria-label="Refresh peers"
                    >
                        <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
                    </Button>
                </div>
            </div>
            <p className="mb-4 text-sm text-muted-foreground">
                Sorted by registration update. Green highlights updates in the last 7 days.
            </p>
            <div role="status" className="text-sm text-muted-foreground">
                {presence.isError && <p>Campus presence unavailable. Showing all registrations.</p>}
                {presence.isLoading && <p>Checking campus presence…</p>}
                {filterOnline && !sortedProjects.length && (
                    <div className="py-8 text-center">
                        <p>No matching students are online at this campus.</p>
                        <Button variant="link" onClick={() => setOnlineOnly(false)}>Show everyone</Button>
                    </div>
                )}
            </div>
            {sortedProjects?.map((project) => {
                const nonValidatedSubscribers = project.subscribers;
                return (
                    <Card key={project.id} className="mb-6 p-4">
                        <Accordion type="single" collapsible className="w-full"
                            key={projectFilter}
                            defaultValue={projectFilter === ALL_PROJECTS ? undefined : `project-${project.id}`}>
                            <AccordionItem className="group/project min-w-0" value={`project-${project.id}`}>
                                <AccordionTrigger className="text-2xl font-semibold flex items-center gap-2">
                                    <div className="flex items-center gap-3 text-left">
                                        <span className="truncate">{project.name}</span>
                                        <span className="ml-auto inline-flex items-center justify-center rounded-full bg-muted px-2 py-0.5 text-xs text-foreground/70">
                                            {nonValidatedSubscribers.length == 1 ? "1 subscriber" : `${nonValidatedSubscribers.length} subscribers`}
                                        </span>
                                    </div>
                                </AccordionTrigger>
                                {projectFilter === ALL_PROJECTS && (
                                    <ul aria-label={`${project.name} student levels`}
                                        className="flex gap-2 overflow-x-auto pb-2 group-data-[state=open]/project:hidden">
                                        {project.subscribers.map(student => (
                                            <li key={student.userId} className="shrink-0">
                                                <a href={`https://profile.intra.42.fr/users/${encodeURIComponent(student.login)}`}
                                                    target="_blank" rel="noopener noreferrer"
                                                    className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm hover:bg-accent">
                                                    <span className="font-medium">{student.login}</span>
                                                    <span className="text-xs tabular-nums text-muted-foreground">
                                                        {levelLabel(student.level)}
                                                    </span>
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                <AccordionContent>
                                    <div className="pt-4">
                                        <div className="flex gap-4 overflow-x-auto">
                                            {nonValidatedSubscribers.map((subscriber) => (
                                                <div
                                                    key={subscriber.userId}
                                                    className="flex-shrink-0 flex flex-col items-center space-y-2 gap-2 pb-4"
                                                >
                                                    <div className="relative">
                                                        <img className="h-20 w-20 rounded-lg object-cover"
                                                            src={avatarSrc(subscriber.photoUrl)} alt={subscriber.login} />
                                                        {hosts?.has(subscriber.login) && (
                                                            <span aria-hidden="true" className="absolute -right-1 -bottom-1 size-4 rounded-full border-2 border-card bg-emerald-500" />
                                                        )}
                                                    </div>
                                                    <div className="flex flex-col items-center text-center">
                                                        <span
                                                            className="text-lg font-medium cursor-pointer hover:underline transition-colors"
                                                            onClick={() => handleLoginClick(subscriber.login)}
                                                        >
                                                            {subscriber.login}
                                                        </span>
                                                        <p className="mb-2 text-xs text-muted-foreground">
                                                            {levelLabel(subscriber.level)}
                                                            {hosts?.has(subscriber.login) && (
                                                                <span className="ml-1 font-medium text-emerald-700 dark:text-emerald-400">
                                                                    <span className="sr-only">Online at </span>
                                                                    {hosts.get(subscriber.login)}
                                                                </span>
                                                            )}
                                                        </p>
                                                        <RegistrationDates registeredAt={subscriber.registeredAt} updatedAt={subscriber.updatedAt} />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </Card>
                );
            })}
        </div>
    );
}