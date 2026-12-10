import { faqItems } from "../utils/answers";
import React from "react";
import { Helmet } from "react-helmet-async";
import JsonLd from "../components/JsonLd";
import aboutbg from "../assets/New Folder/about-bg.jpg";
import {
  createBreadcrumbSchema,
  createFaqSchema,
  SITE_URL,
} from "../utils/schema";



export default function FAQ() {
  const breadcrumbSchema = createBreadcrumbSchema([
    { name: "Home", url: `${SITE_URL}/` },
    { name: "FAQ", url: `${SITE_URL}/faq` },
  ]);

  const faqSchema = createFaqSchema(faqItems);

  return (
    <>
      <Helmet>
        <title>FAQ - NIF Global Kolkata | Courses, Fees, Admission & Placement</title>
        <meta
          name="description"
          content="Find answers to FAQs about Fashion Design, Interior Design and Retail Management courses at NIF Global Kolkata. Learn about fees, admission, course duration and placement support."
        />
        <meta name="keywords" content="FAQs" />
        <link rel="canonical" href="https://nifglobalkolkatalindsay.com/faq" />
        <meta
          property="og:title"
          content="FAQ - NIF Global Kolkata | Courses, Fees, Admission & Placement"
        />
        <meta
          property="og:description"
          content="Find answers to common questions about courses, admissions, fees, training and placement support at NIF Global Kolkata Lindsay Street."
        />
        <meta property="og:url" content="https://nifglobalkolkatalindsay.com/faq" />
        <meta property="og:type" content="website" />
      </Helmet>

      <JsonLd id="faq-page-schema" data={faqSchema} />
      <JsonLd id="faq-breadcrumbs" data={breadcrumbSchema} />

      <div className="font-poppins bg-white text-gray-900">
        <header className="relative overflow-hidden">
          <div
            className="h-[260px] md:h-[320px] w-full bg-cover bg-top"
            style={{ backgroundImage: `url(${aboutbg})` }}
          >
            <div className="absolute inset-0 bg-black/70" />
            <div className="relative mx-auto flex h-full max-w-7xl items-center justify-center px-4 text-center sm:px-6 md:px-10">
              <div className="max-w-3xl">
                <p className="mb-4 inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-1 text-sm font-medium text-white/90 backdrop-blur-sm">
                  Student Support
                </p>
                <h1 className="text-4xl font-extrabold leading-tight text-white md:text-5xl">
                  Frequently Asked Questions
                </h1>
                <p className="mt-4 text-sm leading-7 text-white/85 md:text-base">
                  Everything you may want to know about courses, admissions,
                  fees, practical training, and placements at NIF Global Kolkata
                  Lindsay Street.
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:px-10 md:py-16">
          <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: "Admissions",
                blurb: "Fees, eligibility, and how to get started.",
              },
              {
                title: "Courses",
                blurb: "Program options and course duration details.",
              },
              {
                title: "Careers",
                blurb: "Placement support and future opportunities.",
              },
              {
                title: "Training",
                blurb: "Workshops, projects, events, and practical learning.",
              },
            ].map((group) => (
              <div
                key={group.title}
                className="rounded-2xl border border-gray-200 bg-[#fcfcfc] p-6 shadow-[0_12px_28px_rgba(0,0,0,0.05)]"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#e94e2b] text-lg font-bold text-white">
                  {faqItems.filter((item) => item.group === group.title).length}
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{group.title}</h2>
                <p className="mt-3 text-sm leading-7 text-gray-600">{group.blurb}</p>
              </div>
            ))}
          </section>

          <section className="mt-12 rounded-3xl border border-gray-200 bg-[#fff8f6] px-6 py-8 text-center shadow-[0_16px_38px_rgba(0,0,0,0.05)] sm:px-8">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#e94e2b]">
              FAQ Library
            </p>
            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              Answers for students and parents
            </h2>
            <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-gray-600 md:text-base">
              We have kept this page simple so you can quickly scan the most
              common questions about admissions, courses, training, and career
              support at NIF Global Kolkata Lindsay Street.
            </p>
          </section>

          <section className="mt-10 space-y-5">
            {faqItems.map((item, index) => (
              <article
                key={item.q}
                id={`question-${index + 1}`}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.04)]"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#e94e2b]">
                  {item.group}
                </p>
                <h3 className="mt-3 text-lg font-semibold leading-8 text-gray-900 md:text-xl">
                  {index + 1}. {item.q}
                </h3>
                <p className="mt-3 text-sm leading-7 text-gray-700 md:text-base">
                  {item.a}
                </p>
              </article>
            ))}
          </section>

          <section className="mt-12 rounded-3xl border border-gray-200 bg-[#fcfcfc] px-6 py-8 text-center shadow-[0_12px_32px_rgba(0,0,0,0.04)] sm:px-8">
            <h2 className="text-2xl font-bold text-gray-900 md:text-3xl">
              Still need help?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-600 md:text-base">
              If you want course guidance, fee details, or admission support,
              our team is available to help you with the next step.
            </p>
            <div className="mt-6">
              <a
                href="/contact"
                className="inline-flex rounded-full bg-[#e94e2b] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#cf4423]"
              >
                Contact Us
              </a>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
