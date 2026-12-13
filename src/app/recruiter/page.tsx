import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { credentials } from "@/data/credentials";
import { facts } from "@/data/facts";
import { projects } from "@/data/projects";
import { getLiveProductionProjects } from "@/lib/agent-knowledge/helpers/project-queries";
import { createMetadata } from "@/lib/metadata";
import { formatElonAcademicProofLine } from "@/lib/proof";
import { Linkedin } from "@/components/brand-icons";
import {
  Award,
  Briefcase,
  Clock,
  Download,
  ExternalLink,
  FileText,
  FileUser,
  Mail,
  MapPin,
  Rocket,
  TrendingUp,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export const metadata = createMetadata({
  title: "Recruiters",
  description:
    "Quick overview, resume downloads, and contact information for recruiters and hiring managers.",
  path: "/recruiter",
});

const tldr = {
  availability: facts.professional.availability,
  location: facts.professional.workPreferences.location,
  experience: `${facts.professional.yearsOfExperience} years`,
  specialization: facts.personal.title,
  topSkills: facts.skills.languages
    .slice(0, 3)
    .concat(facts.skills.frontend.slice(0, 2))
    .concat(facts.skills.aiml.slice(0, 2)),
  preferredRoles: facts.professional.workPreferences.roles,
};

const liveProjectsCount = getLiveProductionProjects().length;
const certificates = credentials.filter((credential) => credential.certificateUrl);
const awsCourse = facts.certifications.find(
  (course) => course.issuer === "Amazon Web Services"
);
const totalProjectsCount = projects.length;
const clientProjectsCount = 3;

export default function RecruiterPage() {
  return (
    <div className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-4xl">
        {/* Enhanced Hero Section */}
        <div className="relative mb-20">
          {/* Background Gradient */}
          <div className="absolute inset-0 -z-10 bg-brand-primary/5 rounded-3xl blur-3xl" />

          <div className="text-center">
            {/* Profile Photo - Larger & More Prominent */}
            <div className="mb-8 flex justify-center">
              <div className="relative">
                {/* Decorative rings */}
                <div className="absolute inset-0 rounded-full bg-synth-volt text-synth-volt-fg opacity-20 blur-xl scale-110" />
                <div className="relative w-40 h-40 md:w-48 md:h-48 rounded-full overflow-hidden border-4 border-brand-primary shadow-2xl ring-4 ring-brand-primary/20">
                  <Image
                    src="/assets/me.jpeg"
                    alt={facts.personal.fullName}
                    width={192}
                    height={192}
                    className="w-full h-full object-cover"
                    priority
                  />
                </div>
                {/* Status Badge */}
                <div className="absolute top-0 -right-4 md:-right-6 flex items-center gap-1.5 px-3 py-1.5 bg-synth-volt text-synth-volt-fg text-xs font-semibold rounded-none shadow-lg">
                  <div
                    aria-hidden="true"
                    className="w-2 h-2 bg-current rounded-full motion-safe:animate-pulse"
                  />
                  Open to Work
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-none bg-surf-1 border border-border-line">
                <FileUser className="w-5 h-5 text-brand-primary" />
                <span className="text-sm font-medium text-text-2">
                  For Recruiters & Hiring Managers
                </span>
              </div>

              <h1 className="text-5xl md:text-6xl font-bold text-text-1 tracking-tight">
                Omer{" "}
                <span className="bg-synth-volt px-2 text-synth-volt-fg">
                  &quot;{facts.personal.nickname}&quot;
                </span>{" "}
                Akben
              </h1>

              <p className="text-xl md:text-2xl text-text-2 font-medium">
                {tldr.specialization}
              </p>

              <p className="text-lg text-text-2 max-w-2xl mx-auto">
                {tldr.experience} of SDET and quality engineering, now building
                production AI systems and full-stack applications.
              </p>

              <p className="mx-auto max-w-2xl text-text-1">{tldr.availability}.</p>
              <p className="mx-auto max-w-2xl text-sm text-text-2">
                {facts.professional.workAuthorization.summary}.
              </p>

              {/* Primary CTA - Download Resume */}
              <div className="pt-2">
                <Button
                  asChild
                  size="lg"
                  className="w-full sm:w-auto px-8 bg-synth-volt text-synth-volt-fg shadow-lg hover:shadow-xl transition-all"
                >
                  <a
                    href="/assets/Omer_Akben_Resume.pdf"
                    download="Omer_Akben_Resume.pdf"
                  >
                    <Download className="mr-2 h-5 w-5" />
                    Download Resume
                  </a>
                </Button>
              </div>

              {/* Quick Stats */}
              <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                <Badge variant="outline" className="text-sm px-4 py-2">
                  <MapPin className="w-4 h-4 mr-2" />
                  {tldr.location}
                </Badge>
                <Badge variant="outline" className="text-sm px-4 py-2">
                  <Briefcase className="w-4 h-4 mr-2" />
                  {liveProjectsCount} Live Projects
                </Badge>
                {awsCourse && (
                  <Badge variant="outline" className="text-sm px-4 py-2">
                    <Award className="mr-2 h-4 w-4 shrink-0" />
                    {awsCourse.name}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Production Metrics Dashboard - Enhanced */}
        <Card className="mb-16 border-brand-primary/30 bg-brand-primary/5 shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-xl bg-brand-primary/10">
                <Rocket className="h-6 w-6 text-brand-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Production Portfolio Metrics
                </h2>
                <p className="text-text-2 text-sm mt-1">
                  Live systems demonstrating production-ready skills
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              {/* Live Projects - Enhanced Card */}
              <div className="group relative text-center p-6 bg-surf-1 rounded-xl border border-border-line hover:border-brand-primary/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                <div className="absolute inset-0 bg-brand-primary/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl" />
                <div className="relative">
                  <div className="text-4xl font-bold text-brand-primary mb-2 group-hover:scale-110 transition-transform">
                    {liveProjectsCount}
                  </div>
                  <div className="text-sm font-medium text-text-1 mb-2">
                    Live Projects
                  </div>
                  <Badge variant="outline" className="text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-primary mr-1.5 motion-safe:animate-pulse" />
                    Public URLs
                  </Badge>
                </div>
              </div>

              {/* Client Projects */}
              <div className="group relative text-center p-6 bg-surf-1 rounded-xl border border-border-line hover:border-brand-primary/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                <div className="absolute inset-0 bg-brand-primary/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl" />
                <div className="relative">
                  <div className="text-4xl font-bold text-brand-primary mb-2 group-hover:scale-110 transition-transform">
                    {clientProjectsCount}
                  </div>
                  <div className="text-sm font-medium text-text-1 mb-2">
                    Client Projects
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Production Use
                  </Badge>
                </div>
              </div>

              {/* Total Projects */}
              <div className="group relative text-center p-6 bg-surf-1 rounded-xl border border-border-line hover:border-accent-primary/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                <div className="absolute inset-0 bg-accent-primary/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl" />
                <div className="relative">
                  <div className="text-4xl font-bold text-accent-primary mb-2 group-hover:scale-110 transition-transform">
                    {totalProjectsCount}
                  </div>
                  <div className="text-sm font-medium text-text-1 mb-2">
                    Total Projects
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Full Portfolio
                  </Badge>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-surf-1 rounded-lg border border-border-line">
                <Briefcase className="h-5 w-5 text-brand-primary mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-text-1 mb-1">
                    Real Client Work
                  </p>
                  <p className="text-sm text-text-2">
                    <strong>Elon University, Minor Use Foundation, North Glass LLC</strong>{" "}
                    - production deployments and automation outcomes
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-surf-1 rounded-lg border border-border-line">
                <TrendingUp className="h-5 w-5 text-brand-primary mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-text-1 mb-1">
                    Production-Validated AI
                  </p>
                  <p className="text-sm text-text-2">
                    <strong>Elon AI (TUEL AI platform)</strong> —{" "}
                    {formatElonAcademicProofLine()}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-surf-1 rounded-lg border border-border-line">
                <Zap className="h-5 w-5 text-brand-primary mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-text-1 mb-1">
                    Mixed Infrastructure
                  </p>
                  <p className="text-sm text-text-2">
                    Vercel + Azure App Service + AWS infrastructure with
                    cost-aware deployment and multi-cloud experience
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-border-line">
              <Button asChild size="lg" className="w-full">
                <Link href="/projects">
                  <Briefcase className="mr-2 h-5 w-5" />
                  View All Projects
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* TL;DR Section - Enhanced */}
        <Card className="mb-16 border-2 border-accent-primary/20 shadow-lg">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-accent-primary/10">
                <Zap className="h-6 w-6 text-accent-primary" />
              </div>
              <div>
                <h2 className="text-3xl font-bold tracking-tight">TL;DR</h2>
                <p className="text-text-2 text-sm mt-1">
                  Quick overview for busy recruiters
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Key Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-brand-primary/5 border border-border-line">
                <MapPin className="h-5 w-5 text-brand-primary mb-2" />
                <p className="text-xs font-medium text-text-2 mb-1">
                  Location
                </p>
                <p className="text-lg font-bold text-text-1">
                  {tldr.location}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-accent-primary/5 border border-border-line">
                <FileText className="h-5 w-5 text-accent-primary mb-2" />
                <p className="text-xs font-medium text-text-2 mb-1">
                  Experience
                </p>
                <p className="text-lg font-bold text-text-1">
                  {tldr.experience}
                </p>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-border-line" />

            {/* Specialization Highlight */}
            <div className="p-6 rounded-xl bg-brand-primary/10 border-2 border-brand-primary/20">
              <p className="text-sm font-semibold text-brand-primary mb-2">
                Core Specialization
              </p>
              <p className="text-xl font-bold text-text-1">
                {tldr.specialization}
              </p>
            </div>

            {/* Skills with Better Grouping */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Zap className="h-4 w-4 text-brand-primary" />
                <p className="font-semibold text-text-1">
                  Top Technical Skills
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {tldr.topSkills.map((skill, index) => (
                  <Badge
                    key={skill}
                    variant={index < 3 ? "default" : "outline"}
                    className="text-sm px-3 py-1.5"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Preferred Roles */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Briefcase className="h-4 w-4 text-accent-primary" />
                <p className="font-semibold text-text-1">Preferred Roles</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {tldr.preferredRoles.map((role) => (
                  <Badge
                    key={role}
                    variant="outline"
                    className="text-sm px-3 py-1.5"
                  >
                    {role}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Professional Documents Section - Enhanced */}
        <Card className="mb-16 shadow-lg">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-brand-primary/10">
                <FileText className="h-6 w-6 text-brand-primary" />
              </div>
              <div>
                <h2 className="text-3xl font-bold tracking-tight">
                  Professional Documents
                </h2>
                <p className="text-text-2 text-sm mt-1">
                  Download my resume and certificates as PDFs.
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {/* Resume Section */}
              <div>
                <h3 className="text-sm font-semibold text-text-1 mb-3 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-brand-primary" />
                  Resume
                </h3>
                <div className="max-w-md">
                  {/* Professional Resume PDF */}
                  <div className="p-4 border border-border-line rounded-lg bg-surf-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-brand-primary" />
                      <h4 className="font-medium text-text-1">Professional Resume (PDF)</h4>
                    </div>
                    <p className="text-xs text-text-2">Comprehensive 2-page PDF • 126KB</p>
                    <p className="text-xs text-text-3">{tldr.experience} in SDET and QA automation, plus AI and full-stack projects</p>
                    <div className="space-y-1.5">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="w-full"
                      >
                        <a
                          href="/assets/Omer_Akben_Resume.pdf"
                          download="Omer_Akben_Resume.pdf"
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Download Resume
                        </a>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Certifications Section */}
              <div>
                <h3 className="text-sm font-semibold text-text-1 mb-3 flex items-center gap-2">
                  <Award className="h-4 w-4 text-brand-primary" />
                  Certificates
                </h3>
                <ul className="space-y-2">
                  {certificates.map(({ id, title, date, certificateUrl }) => (
                    <li key={id} className="rounded-lg border border-border-line bg-surf-1 p-3">
                      <p className="mb-2 text-sm font-medium text-text-1">
                        {title} ({date})
                      </p>
                      <Button asChild size="sm" className="w-full">
                        <a
                          href={certificateUrl}
                          download
                          aria-label={`Download Certificate for ${title}`}
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Download Certificate
                        </a>
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Portfolio Link */}
            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full justify-start mt-4"
            >
              <Link href="/projects">
                <FileText className="mr-2 h-5 w-5" />
                View All Projects
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Contact Section - Enhanced */}
        <Card className="border-2 border-brand-primary/20 shadow-xl bg-brand-primary/5">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-brand-primary/10">
                <Mail className="h-6 w-6 text-brand-primary" />
              </div>
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Let&apos;s Connect</h2>
                <p className="text-text-2 text-sm mt-1">
                  Ready to discuss an opportunity?
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Primary CTA - Email */}
            <div className="p-1 rounded-xl bg-synth-volt text-synth-volt-fg">
              <Button
                asChild
                size="lg"
                className="h-auto min-h-10 w-full whitespace-normal bg-surf-0 text-text-1 hover:bg-surf-1"
              >
                <a href={`mailto:${facts.personal.email}`}>
                  <Mail className="mr-2 h-5 w-5" />
                  <span className="min-w-0 font-semibold wrap-anywhere">
                    Email: {facts.personal.email}
                  </span>
                  <ExternalLink className="ml-2 h-4 w-4 opacity-70" />
                </a>
              </Button>
            </div>

            {/* Secondary CTAs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-1 rounded-xl bg-synth-volt text-synth-volt-fg">
                <Button
                  asChild
                  size="lg"
                  className="w-full justify-start bg-surf-0 hover:bg-surf-1 text-text-1"
                >
                  <a
                    href={facts.social.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Linkedin aria-hidden="true" className="mr-2 h-5 w-5 text-brand-primary" />
                    <span className="font-semibold">LinkedIn</span>
                    <ExternalLink className="ml-auto h-4 w-4 opacity-70" />
                  </a>
                </Button>
              </div>

              <div className="p-1 rounded-xl bg-synth-volt text-synth-volt-fg">
                <Button
                  asChild
                  size="lg"
                  className="w-full justify-start bg-surf-0 hover:bg-surf-1 text-text-1"
                >
                  <Link href="/contact">
                    <Mail className="mr-2 h-5 w-5 text-accent-primary" />
                    <span className="font-semibold">Contact Form</span>
                  </Link>
                </Button>
              </div>
            </div>

            {/* Response Time Badge */}
            <div className="flex items-center justify-center gap-2 pt-4 pb-2 text-sm text-text-2">
              <Clock className="h-4 w-4 text-brand-primary" />
              <span>
                Usually responds within{" "}
                <strong className="text-text-1">24 hours</strong>
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
