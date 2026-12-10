import React from "react";

export default function InquiryTable({ data }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white shadow rounded-lg">
        <thead>
          <tr className="bg-gray-200 text-left">
            <th className="px-4 py-2">Name</th>
            <th className="px-4 py-2">Email</th>
            <th className="px-4 py-2">WhatsApp</th>
            <th className="px-4 py-2">Source</th>
            <th className="px-4 py-2">Consent</th>
            <th className="px-4 py-2">Course</th>
            <th className="px-4 py-2">Message</th>
          </tr>
        </thead>
        <tbody>
          {data.map((inq) => (
            <tr key={inq._id} className="border-b hover:bg-gray-50">
              <td className="px-4 py-2">{inq.name}</td>
              <td className="px-4 py-2">{inq.email}</td>
              <td className="px-4 py-2">{inq.whatsappNumber || inq.number}</td>
              <td className="px-4 py-2">{inq.sourceForm || "enquiry"}</td>
              <td className="px-4 py-2">{inq.consentGiven ? "Yes" : "No"}</td>
              <td className="px-4 py-2">{inq.course}</td>
              <td className="px-4 py-2">{inq.message}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
