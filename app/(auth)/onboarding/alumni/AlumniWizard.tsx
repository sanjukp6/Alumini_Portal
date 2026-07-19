"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { completeAlumniOnboarding } from "../../actions";
import { alumniOnboardingSchema } from "@/lib/validations/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StepIndicator } from "@/components/onboarding/StepIndicator";

interface AlumniWizardProps {
  departments: { id: string; name: string }[];
  industries: { id: string; name: string }[];
  defaultFullName: string;
}

const STEP_LABELS = ["Identity", "Professional details", "Contact & privacy"];

export function AlumniWizard({
  departments,
  industries,
  defaultFullName,
}: AlumniWizardProps) {
  const [state, formAction, isPending] = useActionState(
    completeAlumniOnboarding,
    undefined,
  );
  const [step, setStep] = useState(1);
  const [stepError, setStepError] = useState<string | undefined>();
  const [values, setValues] = useState({
    full_name: defaultFullName,
    batch_year: "",
    department_id: "",
    current_company: "",
    job_title: "",
    industry_id: "",
    skills: "",
    bio: "",
    location_city: "",
    location_country: "",
    phone: "",
    linkedin_url: "",
    show_email: false,
    show_phone: false,
    show_location: true,
    show_company: true,
    show_job_title: true,
  });

  function set<K extends keyof typeof values>(key: K, value: (typeof values)[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function goNext() {
    const stepSchema =
      step === 1
        ? alumniOnboardingSchema.pick({
            full_name: true,
            batch_year: true,
            department_id: true,
          })
        : alumniOnboardingSchema.pick({
            current_company: true,
            job_title: true,
            industry_id: true,
            skills: true,
          });

    const parsed = stepSchema.safeParse(values);
    if (!parsed.success) {
      setStepError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }
    setStepError(undefined);
    setStep((s) => s + 1);
  }

  function goBack() {
    setStepError(undefined);
    setStep((s) => s - 1);
  }

  function handleFinish() {
    const parsed = alumniOnboardingSchema.safeParse(values);
    if (!parsed.success) {
      setStepError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }
    setStepError(undefined);

    const fd = new FormData();
    fd.append("full_name", values.full_name);
    fd.append("batch_year", values.batch_year);
    fd.append("department_id", values.department_id);
    fd.append("current_company", values.current_company);
    fd.append("job_title", values.job_title);
    fd.append("industry_id", values.industry_id);
    fd.append("skills", values.skills);
    fd.append("bio", values.bio);
    fd.append("location_city", values.location_city);
    fd.append("location_country", values.location_country);
    fd.append("phone", values.phone);
    fd.append("linkedin_url", values.linkedin_url);
    fd.append("show_email", String(values.show_email));
    fd.append("show_phone", String(values.show_phone));
    fd.append("show_location", String(values.show_location));
    fd.append("show_company", String(values.show_company));
    fd.append("show_job_title", String(values.show_job_title));
    formAction(fd);
  }

  return (
    <div className="space-y-5">
      <StepIndicator step={step} totalSteps={3} labels={STEP_LABELS} />

      {step === 1 && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="full_name">Full name</Label>
            <Input
              id="full_name"
              value={values.full_name}
              onChange={(e) => set("full_name", e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="batch_year">Graduation year</Label>
              <Input
                id="batch_year"
                type="number"
                min={1950}
                max={2100}
                value={values.batch_year}
                onChange={(e) => set("batch_year", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="department_id">Department</Label>
              <Select
                value={values.department_id}
                onValueChange={(value) => set("department_id", value ?? "")}
              >
                <SelectTrigger id="department_id" className="w-full">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Link
            href="/onboarding"
            className="inline-block text-sm text-muted-foreground hover:underline"
          >
            ← Not an alum? Choose a different role
          </Link>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="current_company">Current company</Label>
              <Input
                id="current_company"
                value={values.current_company}
                onChange={(e) => set("current_company", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="job_title">Job title</Label>
              <Input
                id="job_title"
                value={values.job_title}
                onChange={(e) => set("job_title", e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="industry_id">Industry</Label>
            <Select
              value={values.industry_id}
              onValueChange={(value) => set("industry_id", value ?? "")}
            >
              <SelectTrigger id="industry_id" className="w-full">
                <SelectValue placeholder="Select (optional)" />
              </SelectTrigger>
              <SelectContent>
                {industries.map((i) => (
                  <SelectItem key={i.id} value={i.id}>
                    {i.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="skills">Skills (comma-separated)</Label>
            <Input
              id="skills"
              placeholder="e.g. Python, React, Product Management"
              value={values.skills}
              onChange={(e) => set("skills", e.target.value)}
            />
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="location_city">City</Label>
              <Input
                id="location_city"
                value={values.location_city}
                onChange={(e) => set("location_city", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location_country">Country</Label>
              <Input
                id="location_country"
                value={values.location_country}
                onChange={(e) => set("location_country", e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={values.phone}
                onChange={(e) => set("phone", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="linkedin_url">LinkedIn URL</Label>
              <Input
                id="linkedin_url"
                placeholder="https://linkedin.com/in/..."
                value={values.linkedin_url}
                onChange={(e) => set("linkedin_url", e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              placeholder="A short intro students will see on your profile"
              rows={4}
              value={values.bio}
              onChange={(e) => set("bio", e.target.value)}
            />
          </div>

          <div className="space-y-2 rounded-lg border p-3">
            <p className="text-sm font-medium">Who can see this?</p>
            <label htmlFor="show_email" className="flex items-center gap-2 text-sm">
              <Checkbox
                id="show_email"
                checked={values.show_email}
                onCheckedChange={(checked) => set("show_email", checked === true)}
              />
              Show my email on my profile
            </label>
            <label htmlFor="show_phone" className="flex items-center gap-2 text-sm">
              <Checkbox
                id="show_phone"
                checked={values.show_phone}
                onCheckedChange={(checked) => set("show_phone", checked === true)}
              />
              Show my phone number on my profile
            </label>
            <label htmlFor="show_location" className="flex items-center gap-2 text-sm">
              <Checkbox
                id="show_location"
                checked={values.show_location}
                onCheckedChange={(checked) => set("show_location", checked === true)}
              />
              Show my location on my profile
            </label>
            <label htmlFor="show_company" className="flex items-center gap-2 text-sm">
              <Checkbox
                id="show_company"
                checked={values.show_company}
                onCheckedChange={(checked) => set("show_company", checked === true)}
              />
              Show my current company on my profile
            </label>
            <label htmlFor="show_job_title" className="flex items-center gap-2 text-sm">
              <Checkbox
                id="show_job_title"
                checked={values.show_job_title}
                onCheckedChange={(checked) => set("show_job_title", checked === true)}
              />
              Show my job title on my profile
            </label>
          </div>
        </div>
      )}

      {(stepError || state?.error) && (
        <p className="text-sm text-destructive">{stepError ?? state?.error}</p>
      )}

      <div className="flex items-center justify-between gap-3">
        {step > 1 ? (
          <Button type="button" variant="outline" onClick={goBack} disabled={isPending}>
            Back
          </Button>
        ) : (
          <span />
        )}

        {step < 3 ? (
          <Button type="button" onClick={goNext}>
            Continue
          </Button>
        ) : (
          <Button type="button" onClick={handleFinish} disabled={isPending}>
            {isPending ? "Saving..." : "Finish"}
          </Button>
        )}
      </div>
    </div>
  );
}
