import { Link } from 'react-router-dom';
import JsonLd from '../components/JsonLd';
import { createBreadcrumbSchema, createFaqSchema, SITE_URL } from '../utils/schema';
import { ADMISSIONS_PATH, admissionsQuestions } from '../utils/admissionsTopics';

const programmes = [
  ['B.Des in Fashion Design', '4 years', '/fashion-design-course-kolkata'],
  ['B.Voc in Fashion Design', '3 years', '/fashion-design-course-kolkata'],
  ['B.Des in Interior Design', '4 years', '/interior-design-course-kolkata'],
  ['B.Voc in Interior Design', '3 years', '/interior-design-course-kolkata'],
];
const topicLabels = [
  'Top fashion design colleges in Kolkata',
  'Top interior design colleges in Kolkata',
  'B.Des and B.Voc degree courses',
  'Diploma, advanced diploma and certificate courses',
  'Course fees and duration',
  'University affiliation and recognition',
  'Placement and internship opportunities',
  'Admission 2027',
  'Eligibility criteria',
];
export default function Admissions2027() {
  return <article className="mx-auto max-w-6xl px-6 py-12 font-poppins text-gray-900">
    <JsonLd id="admissions-2027-breadcrumbs" data={createBreadcrumbSchema([{ name: 'Home', url: SITE_URL + '/' }, { name: 'Design course admissions 2027', url: SITE_URL + ADMISSIONS_PATH }])} />
    <JsonLd id="admissions-2027-faq" data={createFaqSchema(admissionsQuestions)} />
    <p className="text-sm font-semibold uppercase tracking-wider text-[#e94e2b]">NIF Global Kolkata Lindsay Street</p>
    <h1 className="mt-4 text-3xl font-bold md:text-5xl">Fashion &amp; Interior Design Admission 2027 in Kolkata</h1>
    <p className="mt-6 max-w-4xl leading-8">Planning to study design in Kolkata? Explore the questions to ask about B.Des and B.Voc degree courses, diploma and advanced diploma options, certificate courses, fees, duration, university affiliation, recognition, eligibility, placements and internships.</p>
    <p className="mt-4 rounded-xl border border-orange-200 bg-orange-50 p-4 leading-7">This page supports 2027 admission enquiries. Confirm application dates, programme availability and all course details with the campus before applying.</p>
    <nav className="mt-8" aria-label="Course and admission topics">
      <h2 className="text-2xl font-bold">Compare design courses, fees and admission requirements</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">{topicLabels.map((label, index) => <li key={label}><a className="font-medium text-[#b6361c] underline" href={`#admission-question-${index + 1}`}>{label}</a></li>)}</ul>
    </nav>
    <section className="mt-10" aria-labelledby="degree-options">
      <h2 id="degree-options" className="text-2xl font-bold">B.Des and B.Voc courses: published duration</h2>
      <div className="mt-5 overflow-x-auto"><table className="w-full border-collapse text-left">
        <caption className="mb-3 text-left text-sm text-gray-600">Degree options described on the campus course pages. Confirm availability, eligibility and awarding arrangements for the 2027 intake.</caption>
        <thead><tr className="border-b"><th scope="col" className="p-3">Programme</th><th scope="col" className="p-3">Duration</th><th scope="col" className="p-3">Course information</th></tr></thead>
        <tbody>{programmes.map(([name, duration, path]) => <tr key={name} className="border-b"><th scope="row" className="p-3 font-medium">{name}</th><td className="p-3">{duration}</td><td className="p-3"><Link className="text-[#b6361c] underline" to={path}>View course details</Link></td></tr>)}</tbody>
      </table></div>
    </section>
    <section className="mt-10" aria-labelledby="design-after-12th">
      <h2 id="design-after-12th" className="text-2xl font-bold">Fashion designing and interior design courses after 12th</h2>
      <p className="mt-4 leading-8 text-gray-700">Choosing a design course after Class 12 starts with comparing the work you want to learn. Explore <Link className="text-[#b6361c] underline" to="/fashion-design-course-kolkata">fashion designing courses in Kolkata</Link> for garment development, illustration and textiles, or <Link className="text-[#b6361c] underline" to="/interior-design-course-kolkata">interior design courses in Kolkata</Link> for space planning, materials and design presentations. Review the qualification, portfolio work and entry requirements for each option.</p>
      <p className="mt-4 leading-8 text-gray-700">When comparing fashion design course fees or interior design course fees in Kolkata, ask for the total programme cost, including examinations, materials and software where applicable. A tuition figure alone may not cover every expense.</p>
      <p className="mt-4"><Link className="font-medium text-[#b6361c] underline" to="/fashion-design-vs-interior-design-after-12th">Compare fashion design vs interior design after 12th</Link></p>
    </section>
    <section className="mt-12" aria-labelledby="admission-questions"><h2 id="admission-questions" className="text-2xl font-bold">Courses, fees, recognition and admission questions</h2>
      <div className="mt-6 space-y-7">{admissionsQuestions.map((item, index) => <section key={item.q} id={'admission-question-' + (index + 1)} className="scroll-mt-24"><h3 className="text-lg font-semibold">{item.q}</h3><p className="mt-2 leading-8 text-gray-700">{item.a}</p></section>)}</div>
    </section>
    <nav aria-label="Admissions resources" className="mt-10 flex flex-wrap gap-5 font-semibold text-[#b6361c] underline">
      <Link to="/contact">Enquire about 2027 admission and fees</Link><Link to="/placement-support-kolkata">Placement and internship support</Link><Link to="/faq">Student FAQs</Link>
    </nav>
  </article>;
}
