import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Star, Stethoscope } from "lucide-react";

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  qualification: string;
  experience: number;
  available_slots: string[];
  image_url: string | null;
  hospital_id: string | null;
  hospitals?: { name: string } | null;
}

import { departments } from "@/lib/data";

const Doctors = () => {
  const [searchParams] = useSearchParams();
  const hospitalId = searchParams.get("hospital");
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetch = async () => {
      let query = supabase
        .from("doctors")
        .select("*, hospitals(name)")
        .eq("is_active", true);
      if (hospitalId) query = query.eq("hospital_id", hospitalId);
      const { data } = await query;
      setDoctors((data as unknown as Doctor[]) || []);
      setLoading(false);
    };
    fetch();
  }, [hospitalId]);

  const filtered = doctors
    .filter((d) => filter === "All" || d.specialization === filter)
    .filter((d) => d.name.toLowerCase().includes(search.toLowerCase()));

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-foreground">Our Doctors</h1>
      <p className="mt-2 text-muted-foreground">Browse specialists across departments and book your appointment.</p>

      <div className="mt-6 max-w-md">
        <Input placeholder="Search doctors..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {["All", ...departments].map((dept) => (
          <button
            key={dept}
            onClick={() => setFilter(dept)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              filter === dept
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {dept}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((doc) => (
          <div key={doc.id} className="flex flex-col rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-secondary/10">
              <Stethoscope className="h-6 w-6 text-secondary" />
            </div>
            <h3 className="font-body text-lg font-semibold text-card-foreground">{doc.name}</h3>
            <Badge variant="secondary" className="mt-1 w-fit">{doc.specialization}</Badge>
            <p className="mt-2 text-sm text-muted-foreground">{doc.qualification}</p>
            <p className="text-sm text-muted-foreground">{doc.experience} years experience</p>
            {doc.hospitals && (
              <p className="mt-1 text-xs text-muted-foreground">🏥 {(doc.hospitals as any).name}</p>
            )}
            <p className="mt-2 text-xs text-muted-foreground">{doc.available_slots?.length || 0} slots available</p>
            <div className="mt-4 flex gap-2">
              <Button asChild size="sm" className="flex-1 bg-secondary text-secondary-foreground hover:bg-secondary/90">
                <Link to={`/book?doctor=${doc.id}`}>Book</Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="flex-1">
                <Link to={`/doctor/${doc.id}`}>Profile</Link>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Doctors;
