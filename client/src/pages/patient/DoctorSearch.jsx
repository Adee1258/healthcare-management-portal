import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDoctors, fetchSpecializations } from '../../store/slices/doctorSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StarRating from '../../components/common/StarRating';
import Pagination from '../../components/common/Pagination';

const DoctorSearch = () => {
  const dispatch = useDispatch();
  const { doctors, pagination, loading, specializations } = useSelector((s) => s.doctors);
  const [filters, setFilters] = useState({
    search: '', specialization: '', city: '',
    minRating: '', maxFee: '', sortBy: 'averageRating',
    order: 'desc', page: 1, limit: 9,
  });

  useEffect(() => { dispatch(fetchSpecializations()); }, [dispatch]);

  useEffect(() => {
    const params = {};
    Object.entries(filters).forEach(([k, v]) => { if (v !== '') params[k] = v; });
    dispatch(fetchDoctors(params));
  }, [filters, dispatch]);

  const set = (k, v) => setFilters((p) => ({ ...p, [k]: v, page: 1 }));
  const reset = () => setFilters({ search:'', specialization:'', city:'', minRating:'', maxFee:'', sortBy:'averageRating', order:'desc', page:1, limit:9 });
  const activeFilters = [filters.specialization, filters.city, filters.minRating, filters.maxFee].filter(Boolean).length;

  return (
    <div className="space-y-6 page-wrapper">

      {/* Header */}
      <div>
        <h1 className="page-title">Find a Doctor</h1>
        <p className="text-slate-500 mt-1">{pagination?.total || 0} verified professionals available</p>
      </div>

      {/* Search & Filters */}
      <div className="card p-4 space-y-3">
        {/* Search bar */}
        <div className="relative">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input
            type="text" value={filters.search}
            onChange={(e) => set('search', e.target.value)}
            placeholder="Search by name, specialty, hospital..."
            className="input-field pl-11 text-base"
          />
          {filters.search && (
            <button onClick={() => set('search','')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          )}
        </div>

        {/* Filter row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          <select value={filters.specialization} onChange={(e) => set('specialization', e.target.value)} className="input-field text-sm">
            <option value="">All Specialties</option>
            {specializations.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <input type="text" placeholder="City" value={filters.city} onChange={(e) => set('city', e.target.value)} className="input-field text-sm" />
          <select value={filters.minRating} onChange={(e) => set('minRating', e.target.value)} className="input-field text-sm">
            <option value="">Any Rating</option>
            <option value="4.5">⭐ 4.5+</option>
            <option value="4">⭐ 4.0+</option>
            <option value="3">⭐ 3.0+</option>
          </select>
          <input type="number" placeholder="Max Fee ($)" value={filters.maxFee} onChange={(e) => set('maxFee', e.target.value)} className="input-field text-sm" min="0" />
          <div className="flex gap-2">
            <select
              value={`${filters.sortBy}-${filters.order}`}
              onChange={(e) => { const [s,o] = e.target.value.split('-'); setFilters((p) => ({ ...p, sortBy:s, order:o, page:1 })); }}
              className="input-field text-sm flex-1"
            >
              <option value="averageRating-desc">Top Rated</option>
              <option value="consultationFee-asc">Lowest Fee</option>
              <option value="consultationFee-desc">Highest Fee</option>
              <option value="experience-desc">Most Experienced</option>
            </select>
            {activeFilters > 0 && (
              <button onClick={reset} className="px-3 py-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors text-xs font-semibold flex items-center gap-1 flex-shrink-0">
                ✕ {activeFilters}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? <LoadingSpinner text="Searching doctors..." /> : doctors.length === 0 ? (
        <div className="card text-center py-20">
          <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mx-auto mb-4 animate-float">
            <svg className="w-9 h-9 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
          <p className="text-slate-700 font-bold text-lg">No doctors found</p>
          <p className="text-slate-400 text-sm mt-1">Try adjusting your search or filters</p>
          <button onClick={reset} className="btn-primary mt-5">Clear All Filters</button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {doctors.map((doc, i) => (
              <div key={doc._id}
                className="bg-white rounded-2xl border border-slate-100 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-250 overflow-hidden group"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {/* Card top gradient bar */}
                <div className="h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <div className="p-5">
                  {/* Doctor header */}
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl flex items-center justify-center text-white font-black text-lg flex-shrink-0 shadow-md shadow-indigo-200 group-hover:scale-105 transition-transform duration-200">
                      {doc.user?.firstName?.[0]}{doc.user?.lastName?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-slate-900 truncate">Dr. {doc.user?.firstName} {doc.user?.lastName}</h3>
                      <p className="text-indigo-600 text-sm font-semibold">{doc.specialization}</p>
                      {doc.hospital && <p className="text-slate-400 text-xs truncate">{doc.hospital}</p>}
                    </div>
                    {doc.isAcceptingPatients ? (
                      <span className="badge badge-green text-[10px] flex-shrink-0">Open</span>
                    ) : (
                      <span className="badge badge-gray text-[10px] flex-shrink-0">Busy</span>
                    )}
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-2 mb-4">
                    <StarRating rating={doc.averageRating} size="sm" />
                    <span className="text-sm font-bold text-slate-700">{doc.averageRating?.toFixed(1)}</span>
                    <span className="text-xs text-slate-400">({doc.totalReviews})</span>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {[
                      { label: 'Exp', value: `${doc.experience}yr` },
                      { label: 'Fee', value: `$${doc.consultationFee}` },
                      { label: 'Patients', value: doc.totalAppointments || '—' },
                    ].map((s) => (
                      <div key={s.label} className="text-center bg-slate-50 rounded-xl py-2 px-1 border border-slate-100">
                        <p className="text-xs text-slate-400 font-medium">{s.label}</p>
                        <p className="text-sm font-bold text-slate-800">{s.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Location */}
                  {doc.address?.city && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-4">
                      <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      </svg>
                      {doc.address.city}, {doc.address.state}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Link to={`/patient/doctors/${doc._id}`} className="flex-1 btn-secondary text-center text-sm py-2">
                      Profile
                    </Link>
                    <Link
                      to={`/patient/doctors/${doc._id}/book`}
                      className={`flex-1 text-center text-sm py-2 rounded-xl font-semibold transition-all duration-150 ${
                        doc.isAcceptingPatients
                          ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-500 hover:to-violet-500 shadow-sm hover:shadow-md hover:-translate-y-0.5'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {doc.isAcceptingPatients ? 'Book Now' : 'Unavailable'}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))} />
        </>
      )}
    </div>
  );
};

export default DoctorSearch;
