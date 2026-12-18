import { useLocation } from 'react-router-dom';
import JsonLd from './JsonLd';
import { createFaqSchema } from '../utils/schema';

const courses = {
  '/fashion-design-course-kolkata': ['Fashion Design', 'Fashion design focuses on clothing, illustration and garment development. NIF Global Kolkata Lindsay Street offers fashion design training with practical learning and career guidance.'],
  '/interior-design-course-kolkata': ['Interior Design', 'Interior design focuses on planning functional and visually considered spaces. NIF Global Kolkata Lindsay Street offers interior design training with practical projects and career guidance.'],
  '/retail-management-course-kolkata': ['Retail Management', 'Retail management focuses on retail operations, customers and brands. NIF Global Kolkata Lindsay Street offers retail management training and career guidance.'],
};

export default function CourseAnswers() {
  const { pathname } = useLocation();
  const course = courses[pathname.replace(/\/+$/, '').toLowerCase()];
  if (!course) return null;
  const [name, summary] = course;
  const answers = [
    { q: `What does the ${name} course cover?`, a: summary },
    { q: `How do I check eligibility for ${name}?`, a: `Contact the Lindsay Street admissions team with your highest completed qualification to confirm eligibility for your chosen ${name} programme.` },
    { q: `What are the fees and duration of the ${name} course?`, a: 'Fees, duration and class schedules depend on the selected programme. Request the current course details and a fee breakdown from the admissions team before applying.' },
    { q: `How do I enquire about ${name} admissions in Kolkata?`, a: 'Call +91 98367 96000 or submit the website contact form. Ask about course options, entry requirements, documents and admission dates. The campus is at 20A, Lindsay Street, 2nd Floor, Humayan Court, Kolkata 700087.' },
    { q: 'Does placement assistance guarantee a job?', a: 'Placement assistance and career guidance support your job search. They do not guarantee employment; outcomes depend on skills, employer requirements and available opportunities.' },
  ];
  answers.push({ q: `How do I enquire about ${name} admission 2027 in Kolkata?`, a: 'Ask admissions for confirmed 2027 application dates, programme eligibility, required documents and current course fees. See the design admissions guide for questions about degree, diploma, advanced diploma and certificate options.' });
  if (name !== 'Retail Management') {
    answers.push(
      { q: `Can I study ${name.toLowerCase()} after 12th in Kolkata?`, a: 'The course page describes 10+2 entry for undergraduate study. Confirm the requirements for your selected programme, including accepted qualifications, any portfolio or assessment, and documents for the 2027 intake.' },
      { q: `What are the B.Des and B.Voc ${name.toLowerCase()} course durations?`, a: `The published ${name} course information describes a four-year Bachelor of Design (B.Des) and a three-year Bachelor of Vocation (B.Voc). Compare the syllabus, practical projects, qualification awarded and entry requirements before choosing.` },
      { q: `Are diploma, advanced diploma and certificate courses in ${name.toLowerCase()} available?`, a: 'Ask for the current programme list and exact qualification title. A certificate, diploma and advanced diploma are different awards; compare their syllabus, duration, awarding body and eligibility, and confirm availability for your intended intake.' },
      { q: `How do I check ${name.toLowerCase()} university affiliation and recognition?`, a: 'Request current documentation naming the awarding university or body and the exact qualification for your programme and intake. Verify the information with that awarding body before enrolling.' },
      { q: `What ${name.toLowerCase()} placement and internship opportunities should I ask about?`, a: 'Ask about portfolio reviews, interview preparation, internship support and recent opportunities relevant to your course. Check the student responsibilities and employer selection requirements; assistance does not guarantee a job or internship.' },
    );
  }
  return <section className="max-w-6xl mx-auto px-6 py-12" aria-labelledby="course-answers">
    <h2 id="course-answers" className="text-2xl font-bold mb-6">{name} course: common questions</h2>
    <div className="space-y-6">{answers.map((item, index) => <article key={item.q} id={`course-question-${index + 1}`}>
      <h3 className="text-lg font-semibold">{item.q}</h3>
      <p className="mt-2 leading-relaxed text-gray-800">{item.a}</p>
    </article>)}</div>
    <p className="mt-6"><a className="underline" href="/design-admissions-2027-kolkata">Read the 2027 admissions guide</a>, <a className="underline" href="/contact">Contact the admissions team</a> or <a className="underline" href="/faq">read all student FAQs</a>. Explore <a className="underline" href="/placement-support-kolkata">placement support</a>.</p>
    <JsonLd id="course-answers" data={createFaqSchema(answers)} />
  </section>;
}
