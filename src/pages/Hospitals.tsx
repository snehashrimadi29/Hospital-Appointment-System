import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { Building2, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Hospital {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  phone: string | null;
  email: string | null;
  image_url: string | null;
}

const Hospitals = () => {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("hospitals").select("*").eq("is_active", true);
      setHospitals((data as Hospital[]) || []);
      setLoading(false);
    };
    fetch();
  }, []);

  const filtered = hospitals.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.city.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-foreground">Government Hospitals</h1>
      <p className="mt-2 text-muted-foreground">Browse hospitals and find doctors near you.</p>

      <div className="mt-6 max-w-md">
        <Input placeholder="Search by hospital name or city..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((h) => (
          <div key={h.id} className="flex flex-col rounded-xl border bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-display text-lg font-semibold text-card-foreground">{h.name}</h3>
            <div className="mt-2 flex items-start gap-1.5 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{h.address}, {h.city}, {h.state}</span>
            </div>
            {h.phone && (
              <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Phone className="h-4 w-4" />
                <span>{h.phone}</span>
              </div>
            )}
            <Button asChild size="sm" className="mt-4 bg-secondary text-secondary-foreground hover:bg-secondary/90">
              <Link to={`/doctors?hospital=${h.id}`}>View Doctors</Link>
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Hospitals;
