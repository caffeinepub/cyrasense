import { Clock, ExternalLink, MapPin, Phone, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { getProfile } from "../lib/storage";

interface Gynecologist {
  name: string;
  title: string;
  description: string;
  availability: string;
  avatarColor: string;
  avatarBg: string;
  initials: string;
}

const GYNECOLOGISTS: Gynecologist[] = [
  {
    name: "Dr. Priya Sharma",
    title: "Gynecologist & Obstetrician",
    description: "Specializes in PCOS, fertility, and prenatal care",
    availability: "Available Mon–Sat",
    initials: "PS",
    avatarColor: "oklch(0.98 0.01 0)",
    avatarBg:
      "linear-gradient(135deg, oklch(0.72 0.18 0), oklch(0.55 0.22 25))",
  },
  {
    name: "Dr. Ananya Mehta",
    title: "Reproductive Endocrinologist",
    description: "Expert in hormonal disorders, PCOS, and menopause management",
    availability: "Available Tue–Sun",
    initials: "AM",
    avatarColor: "oklch(0.98 0.01 0)",
    avatarBg:
      "linear-gradient(135deg, oklch(0.6 0.12 290), oklch(0.75 0.12 284))",
  },
  {
    name: "Dr. Lakshmi Rao",
    title: "Senior Gynecologist",
    description:
      "15 years of experience in women's reproductive health and minimally invasive surgery",
    availability: "Available Mon–Fri",
    initials: "LR",
    avatarColor: "oklch(0.98 0.01 0)",
    avatarBg:
      "linear-gradient(135deg, oklch(0.55 0.15 145), oklch(0.72 0.12 140))",
  },
  {
    name: "Dr. Sunita Patel",
    title: "Fertility Specialist",
    description: "IVF, egg freezing, and fertility preservation specialist",
    availability: "By appointment",
    initials: "SP",
    avatarColor: "oklch(0.98 0.01 0)",
    avatarBg:
      "linear-gradient(135deg, oklch(0.65 0.14 80), oklch(0.78 0.12 75))",
  },
  {
    name: "Dr. Meera Krishnan",
    title: "Women's Health Specialist",
    description:
      "Holistic approach to cycle disorders, endometriosis, and fibroid management",
    availability: "Available Mon–Sat",
    initials: "MK",
    avatarColor: "oklch(0.98 0.01 0)",
    avatarBg:
      "linear-gradient(135deg, oklch(0.68 0.16 355), oklch(0.55 0.2 10))",
  },
];

export default function SupportPage() {
  const [city, setCity] = useState("your city");

  useEffect(() => {
    const profile = getProfile();
    if (profile?.city) setCity(profile.city);
  }, []);

  const mapsUrl = `https://maps.google.com/?q=gynecologists+in+${encodeURIComponent(city)}`;

  return (
    <Layout>
      <div className="flex flex-col gap-5 animate-fade-in-up pb-4">
        {/* Header */}
        <div className="pt-2">
          <h1 className="text-2xl font-bold text-foreground font-display">
            Nearby Healthcare Options
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>in {city}</span>
          </p>
        </div>

        {/* CTA Search Button */}
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-ocid="maps-search-btn"
          className="flex items-center justify-center gap-2.5 py-4 rounded-2xl text-sm font-semibold shadow-lg transition-smooth hover:opacity-90 active:scale-95"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.55 0.22 25) 0%, oklch(0.6 0.12 290) 100%)",
            color: "oklch(0.98 0.01 0)",
          }}
        >
          <Search className="w-4 h-4" />
          Search Gynecologists Near You
          <ExternalLink className="w-3.5 h-3.5 opacity-75" />
        </a>

        {/* Specialist cards */}
        <div>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Sample Specialists
          </h3>
          <div className="flex flex-col gap-3">
            {GYNECOLOGISTS.map((doc) => (
              <div
                key={doc.name}
                className="bg-card rounded-2xl border border-border/60 p-4 transition-smooth hover:shadow-md"
                data-ocid={`doc-card-${doc.name.toLowerCase().replace(/[\s.]/g, "-")}`}
              >
                <div className="flex items-start gap-3.5">
                  {/* Avatar circle */}
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-sm font-bold shrink-0"
                    style={{
                      background: doc.avatarBg,
                      color: doc.avatarColor,
                    }}
                  >
                    {doc.initials}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-foreground text-sm leading-snug">
                        {doc.name}
                      </p>
                    </div>
                    <p className="text-xs font-medium text-primary mt-0.5">
                      {doc.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {doc.description}
                    </p>

                    {/* Availability badge + View Profile */}
                    <div className="flex items-center justify-between mt-2.5">
                      <span
                        className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full"
                        style={{
                          background: "oklch(0.82 0.15 136 / 0.15)",
                          color: "oklch(0.45 0.14 136)",
                        }}
                      >
                        <Clock className="w-3 h-3" />
                        {doc.availability}
                      </span>

                      <button
                        type="button"
                        aria-label={`View profile of ${doc.name}`}
                        data-ocid={`view-profile-${doc.name.toLowerCase().replace(/[\s.]/g, "-")}`}
                        className="text-xs font-semibold text-primary hover:text-primary/80 transition-smooth px-2 py-0.5 rounded-lg hover:bg-primary/8"
                      >
                        View Profile →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Disclaimer */}
        <div
          className="rounded-2xl border border-border/40 p-4"
          style={{ background: "oklch(0.95 0.03 60 / 0.6)" }}
          data-ocid="support-disclaimer"
        >
          <div className="flex gap-2.5">
            <Phone className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              These are sample healthcare providers shown for reference. Please
              verify availability and credentials before scheduling.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
