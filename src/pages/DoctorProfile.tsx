import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Star, Stethoscope } from "lucide-react";
import { Link } from "react-router-dom";

interface DoctorDetail {
  id: string;
  name: string;
  specialization: string;
  qualification: string;
  experience: number;
  available_slots: string[];
  hospitals: { name: string } | null;
}

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  profiles: { full_name: string | null } | null;
}

const DoctorProfile = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [doctor, setDoctor] = useState<DoctorDetail | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const { data: doc } = await supabase
      .from("doctors")
      .select("*, hospitals(name)")
      .eq("id", id)
      .maybeSingle();
    setDoctor(doc as unknown as DoctorDetail);

    const { data: revs } = await supabase
      .from("reviews")
      .select("*, profiles(full_name)")
      .eq("doctor_id", id)
      .order("created_at", { ascending: false });
    setReviews((revs as unknown as Review[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    if (id) fetchData();
  }, [id]);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to leave a review");
      return;
    }
    const { error } = await supabase.from("reviews").insert({
      user_id: user.id,
      doctor_id: id!,
      rating,
      comment: comment || null,
    });
    if (error) {
      toast.error("Failed to submit review");
    } else {
      toast.success("Review submitted!");
      setComment("");
      setRating(5);
      fetchData();
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!doctor) {
    return <div className="container mx-auto px-4 py-10 text-center text-muted-foreground">Doctor not found.</div>;
  }

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : "N/A";

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary/10">
            <Stethoscope className="h-8 w-8 text-secondary" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-card-foreground">{doctor.name}</h1>
            <Badge variant="secondary" className="mt-1">{doctor.specialization}</Badge>
            <p className="mt-2 text-sm text-muted-foreground">{doctor.qualification} • {doctor.experience} yrs experience</p>
            {doctor.hospitals && <p className="text-sm text-muted-foreground">🏥 {(doctor.hospitals as any).name}</p>}
            <div className="mt-2 flex items-center gap-1">
              <Star className="h-4 w-4 fill-accent text-accent" />
              <span className="text-sm font-medium">{avgRating}</span>
              <span className="text-xs text-muted-foreground">({reviews.length} reviews)</span>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-sm font-medium text-foreground">Available Slots</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {doctor.available_slots?.map((slot) => (
              <span key={slot} className="rounded-lg bg-muted px-3 py-1 text-sm text-muted-foreground">{slot}</span>
            ))}
          </div>
        </div>

        <Button asChild className="mt-4 bg-secondary text-secondary-foreground hover:bg-secondary/90">
          <Link to={`/book?doctor=${doctor.id}`}>Book Appointment</Link>
        </Button>
      </div>

      {/* Reviews */}
      <div className="mt-8">
        <h2 className="font-display text-xl font-bold text-foreground">Reviews</h2>

        {user && (
          <form onSubmit={submitReview} className="mt-4 rounded-xl border bg-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Label>Rating:</Label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setRating(n)}>
                    <Star className={`h-5 w-5 ${n <= rating ? "fill-accent text-accent" : "text-muted-foreground"}`} />
                  </button>
                ))}
              </div>
            </div>
            <Textarea placeholder="Write your review..." value={comment} onChange={(e) => setComment(e.target.value)} />
            <Button type="submit" size="sm" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">Submit Review</Button>
          </form>
        )}

        <div className="mt-4 space-y-3">
          {reviews.length === 0 && <p className="text-sm text-muted-foreground">No reviews yet.</p>}
          {reviews.map((r) => (
            <div key={r.id} className="rounded-lg border bg-card p-4">
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className={`h-4 w-4 ${n <= r.rating ? "fill-accent text-accent" : "text-muted-foreground"}`} />
                  ))}
                </div>
                <span className="text-sm font-medium text-foreground">{(r.profiles as any)?.full_name || "Anonymous"}</span>
              </div>
              {r.comment && <p className="mt-2 text-sm text-muted-foreground">{r.comment}</p>}
              <p className="mt-1 text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DoctorProfile;
