import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDoctorById } from '../../store/slices/doctorSlice';
import { reviewAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StarRating from '../../components/common/StarRating';

const DoctorProfile = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentDoctor, loading } = useSelector((s) => s.doctors);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    dispatch(fetchDoctorById(id));
    loadReviews();
  }, [id, dispatch]);

  const loadReviews = async () => {
    setReviewsLoading(true);
    try {
      const res = await reviewAPI.getDoctorReviews(id, { limit: 5 });
      setReviews(res.data.data || []);
    } catch {}
    setReviewsLoading(false);
  };

  if (loading) return <LoadingSpinner text="Loading doctor profile..." />;
  if (!currentDoctor) return (
    <div className="text-center py-16">
      <p className="text-gray-600">Doctor not found</p>
      <Link to="/patient/doctors" className="btn-primary mt-4 inline-block">Back to Search</Link>
    </div>
  );

  const doc = currentDoctor;
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 flex items-center gap-2">
        <Link to="/patient/doctors" className="hover:text-blue-700">Find Doctors</Link>
        <span>/</span>
        <span className="text-gray-900">Dr. {doc.user?.firstName} {doc.user?.lastName}</span>
      </nav>

      {/* Hero */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-shrink-0">
            <div className="w-24 h-24 bg-blue-700 rounded-2xl flex items-center justify-center text-white font-bold text-3xl">
              {doc.user?.firstName?.[0]}{doc.user?.lastName?.[0]}
            </div>
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Dr. {doc.user?.firstName} {doc.user?.lastName}</h1>
                <p className="text-blue-700 font-semibold text-lg">{doc.specialization}</p>
                {doc.subSpecialization && <p className="text-gray-500 text-sm">{doc.subSpecialization}</p>}
                {doc.hospital && (
                  <p className="text-gray-500 text-sm flex items-center gap-1 mt-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    {doc.hospital}
                  </p>
                )}
              </div>
              <div className="flex gap-2 flex-wrap">
                <Link to={`/patient/doctors/${doc._id}/book`} className="btn-primary">
                  Book Appointment
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 mt-4">
              <div className="flex items-center gap-2">
                <StarRating rating={doc.averageRating} />
                <span className="font-bold text-gray-800">{doc.averageRating?.toFixed(1)}</span>
                <span className="text-gray-500 text-sm">({doc.totalReviews} reviews)</span>
              </div>
              <div className="text-sm text-gray-600">
                <span className="font-semibold text-gray-900">{doc.experience}</span> years experience
              </div>
              <div className="text-sm text-gray-600">
                Fee: <span className="font-semibold text-gray-900">${doc.consultationFee}</span>
              </div>
              {doc.address?.city && (
                <div className="text-sm text-gray-600 flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  </svg>
                  {doc.address.city}, {doc.address.state}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 mt-3">
              {doc.languages?.map((lang) => (
                <span key={lang} className="badge badge-blue">{lang}</span>
              ))}
              {doc.isAcceptingPatients ? (
                <span className="badge badge-green">Accepting Patients</span>
              ) : (
                <span className="badge badge-gray">Not Accepting</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex gap-1 overflow-x-auto">
          {['overview', 'education', 'schedule', 'reviews'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors capitalize ${
                activeTab === tab
                  ? 'border-blue-700 text-blue-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {doc.bio && (
              <div className="card">
                <h3 className="section-title mb-3">About</h3>
                <p className="text-gray-600 leading-relaxed">{doc.bio}</p>
              </div>
            )}
            <div className="card">
              <h3 className="section-title mb-3">Specialization Details</h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Specialization', value: doc.specialization },
                  { label: 'Experience', value: `${doc.experience} years` },
                  { label: 'Consultation Fee', value: `$${doc.consultationFee}` },
                  { label: 'Total Patients', value: doc.totalAppointments || '—' },
                  { label: 'License', value: doc.licenseNumber },
                  { label: 'Languages', value: doc.languages?.join(', ') || 'English' },
                ].map((item) => (
                  <div key={item.label} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-0.5">{item.label}</p>
                    <p className="font-semibold text-gray-900 text-sm">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="card bg-blue-50 border-blue-100">
              <h3 className="font-semibold text-blue-900 mb-3">Book an Appointment</h3>
              <p className="text-sm text-blue-700 mb-4">Available for in-person, video, and phone consultations</p>
              <Link to={`/patient/doctors/${doc._id}/book`} className="btn-primary w-full text-center block">
                Schedule Now
              </Link>
            </div>
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3">Rating Breakdown</h3>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-4xl font-bold text-blue-700">{doc.averageRating?.toFixed(1)}</span>
                <div>
                  <StarRating rating={doc.averageRating} />
                  <p className="text-xs text-gray-500">{doc.totalReviews} reviews</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'education' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="section-title mb-4">Education</h3>
            {doc.education?.length > 0 ? (
              <div className="space-y-3">
                {doc.education.map((edu, i) => (
                  <div key={i} className="flex gap-3 p-3 bg-blue-50 rounded-xl">
                    <div className="w-8 h-8 bg-blue-700 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{edu.degree}</p>
                      <p className="text-gray-600 text-xs">{edu.institution}</p>
                      <p className="text-gray-400 text-xs">{edu.year}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-gray-500 text-sm">No education information provided</p>}
          </div>
          <div className="card">
            <h3 className="section-title mb-4">Work Experience</h3>
            {doc.workHistory?.length > 0 ? (
              <div className="space-y-3">
                {doc.workHistory.map((work, i) => (
                  <div key={i} className="flex gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-8 h-8 bg-gray-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{work.position}</p>
                      <p className="text-gray-600 text-xs">{work.hospital}</p>
                      <p className="text-gray-400 text-xs">{work.startYear} – {work.current ? 'Present' : work.endYear}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-gray-500 text-sm">No work history provided</p>}
          </div>
        </div>
      )}

      {activeTab === 'schedule' && (
        <div className="card">
          <h3 className="section-title mb-4">Weekly Availability</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {days.map((day) => {
              const avail = doc.availability?.find((a) => a.day === day);
              return (
                <div key={day} className={`p-4 rounded-xl border ${avail?.isAvailable ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                  <p className="font-semibold text-sm text-gray-900 mb-1">{day}</p>
                  {avail?.isAvailable ? (
                    <>
                      <p className="text-green-700 text-xs font-medium">{avail.startTime} – {avail.endTime}</p>
                      <p className="text-gray-500 text-xs">{avail.slotDuration}min slots</p>
                    </>
                  ) : (
                    <p className="text-gray-400 text-xs">Not available</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {reviewsLoading ? <LoadingSpinner /> : reviews.length === 0 ? (
            <div className="card text-center py-10">
              <p className="text-gray-500">No reviews yet</p>
            </div>
          ) : (
            reviews.map((review) => (
              <div key={review._id} className="card">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
                    {review.isAnonymous ? 'A' : `${review.patient?.firstName?.[0]}${review.patient?.lastName?.[0]}`}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-semibold text-gray-900 text-sm">
                        {review.isAnonymous ? 'Anonymous Patient' : `${review.patient?.firstName} ${review.patient?.lastName}`}
                      </p>
                      <span className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString()}</span>
                    </div>
                    <StarRating rating={review.rating} size="sm" />
                    <p className="text-gray-600 text-sm mt-2 leading-relaxed">{review.comment}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default DoctorProfile;
