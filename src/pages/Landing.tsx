import { Link } from "react-router-dom";
import { Calendar, Clock, Shield, Users, Building2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Calendar,
    title: "Easy Scheduling",
    desc: "Book appointments at Victoria Hospital, Sapthagiri, Bowring & more.",
  },
  {
    icon: Clock,
    title: "Save Time",
    desc: "No more waiting in long queues. Choose your preferred time slot online.",
  },
  {
    icon: Users,
    title: "Expert Doctors",
    desc: "Access qualified specialists across 10+ government hospitals in Bengaluru.",
  },
  {
    icon: Shield,
    title: "Secure & Free",
    desc: "Government-backed service — completely free for all citizens.",
  },
];

const hospitals = [
  { name: "Victoria Hospital", area: "City Market" },
  { name: "Bowring & Lady Curzon Hospital", area: "Shivajinagar" },
  { name: "Sapthagiri Institute of Medical Sciences", area: "Hesarghatta Road" },
  { name: "Vanivilas Women & Children Hospital", area: "K.R. Market" },
  { name: "KC General Hospital", area: "Malleshwaram" },
  { name: "Minto Eye Hospital", area: "Chamrajpet" },
];

const Landing = () => (
  <div className="flex flex-col">
    {/* Hero */}
    <section className="relative overflow-hidden bg-primary px-4 py-20 md:py-28">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,hsl(174_42%_41%/0.15),transparent_60%)]" />
      <div className="container relative mx-auto max-w-3xl text-center">
        <div className="mb-4 inline-block rounded-full border border-primary-foreground/20 px-4 py-1 text-xs font-medium text-primary-foreground/80">
          🏥 Karnataka Government Hospitals
        </div>
        <h1 className="font-display text-4xl font-extrabold leading-tight text-primary-foreground md:text-5xl lg:text-6xl">
          Book Your Hospital Appointment Online
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-primary-foreground/75">
          Skip the queues at Victoria Hospital, Sapthagiri, Bowring & more. Schedule appointments at government hospitals across Bengaluru — fast, free, and secure.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold px-8">
            <Link to="/book">Book Now</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
            <Link to="/hospitals">View Hospitals</Link>
          </Button>
        </div>
      </div>
    </section>

    {/* Hospitals Preview */}
    <section className="py-16 md:py-20">
      <div className="container mx-auto px-4">
        <h2 className="text-center font-display text-3xl font-bold text-foreground">
          Our Partner Hospitals
        </h2>
        <p className="mt-2 text-center text-muted-foreground">Real government hospitals across Bengaluru</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hospitals.map(({ name, area }) => (
            <div key={name} className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-body text-sm font-semibold text-card-foreground">{name}</p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" /> {area}, Bengaluru
                </p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 text-center">
          <Button asChild variant="outline">
            <Link to="/hospitals">View All 10 Hospitals →</Link>
          </Button>
        </div>
      </div>
    </section>

    {/* Features */}
    <section className="border-y bg-muted py-16 md:py-20">
      <div className="container mx-auto px-4">
        <h2 className="text-center font-display text-3xl font-bold text-foreground">
          Why Use Our Portal?
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-xl border bg-card p-6 text-center shadow-sm transition-shadow hover:shadow-md">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-secondary/10">
                <Icon className="h-6 w-6 text-secondary" />
              </div>
              <h3 className="font-body text-lg font-semibold text-card-foreground">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Stats */}
    <section className="py-12">
      <div className="container mx-auto grid grid-cols-2 gap-8 px-4 text-center md:grid-cols-4">
        {[
          ["10", "Hospitals"],
          ["20+", "Doctors"],
          ["11", "Departments"],
          ["100%", "Free"],
        ].map(([num, label]) => (
          <div key={label}>
            <p className="font-display text-3xl font-bold text-secondary">{num}</p>
            <p className="mt-1 text-sm text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
    </section>

    {/* CTA */}
    <section className="border-t py-16">
      <div className="container mx-auto max-w-2xl px-4 text-center">
        <h2 className="font-display text-3xl font-bold text-foreground">
          Ready to Book Your Appointment?
        </h2>
        <p className="mt-3 text-muted-foreground">
          Choose your hospital, pick a doctor, and select a convenient time — all online.
        </p>
        <Button asChild size="lg" className="mt-6 bg-secondary text-secondary-foreground hover:bg-secondary/90 px-8">
          <Link to="/book">Get Started</Link>
        </Button>
      </div>
    </section>
  </div>
);

export default Landing;
