import { CalendarDays, MapPin, Search } from "lucide-react";

// Give each release a new ID to show it once to returning students.
export const announcement = {
  id: "find-peers-v2",
  title: "Find peers on your project",
  description: "See who’s working on the same project at your campus.",
  features: [
    { icon: Search, text: "Search by project name and compare student levels." },
    { icon: MapPin, text: "Turn on Online only to see who’s on campus and where they’re sitting." },
    { icon: CalendarDays, text: "See when each student registered and when their registration last changed." },
  ],
  action: { label: "Explore Find Peers", href: "/peers" },
};
