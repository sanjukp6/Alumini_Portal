import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Briefcase, HandHeart, Search } from "lucide-react";

const features = [
  {
    icon: Search,
    title: "Alumni directory",
    description:
      "Search alumni by batch year, department, company, location, or industry to find the right person to connect with.",
  },
  {
    icon: Briefcase,
    title: "Jobs & opportunities board",
    description:
      "Alumni post full-time roles, internships, freelance projects, hackathons, and workshops for current students.",
  },
  {
    icon: HandHeart,
    title: "Referral requests",
    description:
      "Students request referrals with one click. Alumni approve or decline, and get credit for every hire they help make.",
  },
  {
    icon: Users,
    title: "One community",
    description:
      "Students and alumni stay connected to each other and to the college long after graduation.",
  },
];

const benefits = [
  {
    title: "For alumni",
    items: [
      "Stay connected with college and old friends",
      "Get recognition for helping students",
      "Network with other alumni for career growth",
      "Give back to the college community",
    ],
  },
  {
    title: "For students",
    items: [
      "Access real job opportunities from trusted alumni",
      "Get referrals and mentorship from seniors",
      "Learn from alumni success stories",
      "Build a professional network before graduating",
    ],
  },
  {
    title: "For the college",
    items: [
      "A stronger alumni network improves reputation",
      "Better placement rates through alumni referrals",
      "Fundraising support for scholarships",
      "Data on alumni careers for accreditation",
    ],
  },
];

export default function LandingPage() {
  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Connect your college&apos;s alumni and students
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          A single place for alumni to share opportunities, offer referrals
          and mentorship, and stay close to the community that shaped them.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button render={<Link href="/register" />} size="lg">
            Join the network
          </Button>
          <Button render={<Link href="/login" />} size="lg" variant="outline">
            Sign in
          </Button>
        </div>
      </section>

      <section className="border-t bg-muted/30 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-semibold tracking-tight">
            Everything alumni and students need to help each other
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title}>
                <CardContent className="space-y-3 pt-6">
                  <feature.icon className="size-8 text-primary" />
                  <p className="font-medium">{feature.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-semibold tracking-tight">
            Built for everyone in the community
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {benefits.map((group) => (
              <Card key={group.title}>
                <CardContent className="space-y-3 pt-6">
                  <p className="font-medium">{group.title}</p>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {group.items.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="text-primary">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t bg-primary py-16 text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold tracking-tight">
            Ready to get started?
          </h2>
          <p className="mt-2 text-primary-foreground/80">
            Create your profile in minutes and start connecting with your
            college community.
          </p>
          <Button
            render={<Link href="/register" />}
            size="lg"
            variant="secondary"
            className="mt-6"
          >
            Join now
          </Button>
        </div>
      </section>
    </div>
  );
}
