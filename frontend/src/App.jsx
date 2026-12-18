import Admissions2027 from './pages/Admissions2027';
import Seo from "./components/Seo";
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import About from "./pages/About";
import FashionDesign from "./pages/FashionDesign";
import InteriorDesign from "./pages/InteriorDesign";
import RetailManagement from "./pages/RetailManagement";
import ExploreNIF from "./pages/ExploreNIF";
import Placement from "./pages/Placement";
import Blog from "./pages/Blog";
import Contact from "./pages/Contact";
import FloatingActions from "./components/FloatingActions"; 
import ChatWidget from "./components/ChatWidget";
import SuccessStories from "./pages/SuccessStories";  
import Blog1 from "./pages/Blog1.jsx";
import Blog2 from "./pages/Blog2.jsx";
import Blog3 from "./pages/Blog3.jsx";
import Blog4 from "./pages/Blog4.jsx";
import Blog5 from "./pages/Blog5.jsx";
import Blog6 from "./pages/Blog6.jsx";
import Blog7 from "./pages/Blog7.jsx";
import Blog8 from "./pages/Blog8.jsx";
import Blog9 from "./pages/Blog9.jsx";
import Blog10 from "./pages/Blog10.jsx";
import Blog11 from "./pages/Blog11.jsx";
import Blog13 from "./pages/Blog13.jsx";
import Blog14 from "./pages/Blog14.jsx";
import Blog15 from "./pages/Blog15.jsx";
import Blog16 from "./pages/Blog16.jsx";
import Blog17 from "./pages/Blog17.jsx";
import Blog18 from "./pages/Blog18.jsx";
import Blog19 from "./pages/Blog19.jsx";
import Blog20 from "./pages/Blog20.jsx";
import Blog21 from "./pages/Blog21.jsx";
import OurMentors from "./pages/OurMentors.jsx";
import Gallery from "./pages/Gallery.jsx";
import OurFaculties from "./pages/OurFaculties.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";
import Terms from "./pages/Terms.jsx";
import FAQ from "./pages/FAQ.jsx";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import InquiriesPage from "./pages/InquiriesPages";
import Blog12 from "./pages/Blog12.jsx";

export default function App() {
  return (
    <>
   <Routes>

  {/* All pages that use the Layout */}
  <Route element={<Layout />}>
    <Route path="/" element={<HomePage />} />
    <Route path="/about-nif-kolkata-lindsay-campus" element={<About />} />
    <Route path="/fashion-design-course-kolkata" element={<FashionDesign />} />
    <Route path="/interior-design-course-kolkata" element={<InteriorDesign />} />
    <Route path="/retail-management-course-kolkata" element={<RetailManagement />} />
    <Route path="/explore" element={<ExploreNIF />} />
    <Route path="/placement-support-kolkata" element={<Placement />} />
    <Route path="/blog" element={<Blog />} />
    <Route path="/students/success-stories" element={<SuccessStories />} />

    {/* Blog pages */}
    <Route path="/fashion-design-vs-interior-design-after-12th" element={<Blog19 />} />
    <Route path="/how-to-build-your-first-fashion-design-portfolio" element={<Blog20 />} />
    <Route path="/from-sketch-to-runway-nif-student-collection" element={<Blog21 />} />
    <Route path="/InteriorDesign" element={<Blog1 />} />
    <Route path="/fashiondesign" element={<Blog2 />} />
    <Route path="/interiordesignprocess" element={<Blog3 />} />
    <Route path="/TerraFutura" element={<Blog4 />} />
    <Route path="/Body-PositiveFashionblog/5" element={<Blog5 />} />
    <Route path="/fashioninstitute" element={<Blog6 />} />
    <Route path="/interiordesigninginstituteinKolkata" element={<Blog7 />} />
    <Route path="/fashiondesigncourseKolkata" element={<Blog8 />} />
    <Route path="/designinstituteinKolkata" element={<Blog9 />} />
    <Route path="/fashiondesigners" element={<Blog10 />} />
    <Route path="/fashiondesigncourse" element={<Blog11 />} />
    <Route path="/blog/11" element={<Blog11 />} />
    <Route path="/fashiondesignskills" element={<Blog12 />} />
    <Route path="/benefits-of-an-interior-design-course" element={<Blog13 />} />
    <Route
      path="/skills-you-gain-from-an-interior-design-institute-in-kolkata"
      element={<Blog14 />}
    />
    <Route
      path="/why-we-wear-what-we-wear-psychology-behind-fashion-choices"
      element={<Blog15 />}
    />
    <Route
      path="/small-room-big-impact-smart-design-tricks"
      element={<Blog16 />}
    />
    <Route
      path="/job-opportunities-after-fashion-designing-training-in-kolkata"
      element={<Blog17 />}
    />
    <Route
      path="/how-i-use-chatgpt-to-improve-my-fashion-design-assignments"
      element={<Blog18 />}
    />


    <Route path="/ourmentors" element={<OurMentors />} />
    <Route path="/gallery" element={<Gallery />} />
    <Route path="/ourfaculties" element={<OurFaculties />} />
    <Route path="/faq" element={<FAQ />} />
    <Route path="/design-admissions-2027-kolkata" element={<Admissions2027 />} />
    <Route path="/privacypolicy" element={<PrivacyPolicy />} />
    <Route path="/terms-and-condition" element={<Terms />} />

    {/* Admin dashboard (protected layout) */}
    <Route path="/admin/dashboard" element={<AdminDashboard />} />
    <Route path="/admin/inquiries" element={<InquiriesPage />} />
  </Route>

  {/* Contact page — NO LAYOUT */}
  <Route path="/contact" element={<Contact />} />

  {/* Admin login — NO LAYOUT */}
  <Route path="/admin" element={<AdminLogin />} />

</Routes>

   
      <FloatingActions
        whatsappUrl="https://api.whatsapp.com/send/?phone=919836796000&text&type=phone_number&app_absent=0"
        useRouter={true}
      />
      <ChatWidget />
      <Seo />
   </>
  );
}
