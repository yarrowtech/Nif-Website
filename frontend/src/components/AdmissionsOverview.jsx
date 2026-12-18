import { Link, useLocation } from 'react-router-dom';
import { ADMISSIONS_PATH } from '../utils/admissionsTopics';
export default function AdmissionsOverview() {
  const { pathname } = useLocation();
  if (!['/', '/fashion-design-course-kolkata', '/interior-design-course-kolkata', '/about-nif-kolkata-lindsay-campus', '/placement-support-kolkata'].includes(pathname.replace(/\/+$/, '') || '/')) return null;
  return <section className="mx-auto max-w-6xl px-6 py-10 font-poppins" aria-labelledby="admission-planning">
    <h2 id="admission-planning" className="text-2xl font-bold">Planning design course admission in Kolkata for 2027?</h2>
    <p className="mt-4 leading-8 text-gray-700">Compare Fashion Design and Interior Design degree courses, including B.Des and B.Voc. Ask about diploma, advanced diploma and certificate course availability, course fees and duration, university affiliation and recognition, eligibility criteria, and placement or internship support.</p>
    <p className="mt-3 leading-7 text-gray-700">Confirm current programme information and admission dates with the Lindsay Street campus.</p>
    <Link to={ADMISSIONS_PATH} className="mt-4 inline-block font-semibold text-[#b6361c] underline">Read the 2027 admissions and course-selection guide</Link>
  </section>;
}
