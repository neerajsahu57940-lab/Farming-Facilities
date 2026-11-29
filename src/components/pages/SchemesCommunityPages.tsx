import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  ThumbsUp,
  Trophy,
  Video,
  Send,
  Phone,
  Mail,
  MapPin,
  Landmark,
} from 'lucide-react';
import { BookingTab, CommunityPost, PageId } from '../../types';
import {
  EXPERTS_LIST,
  FARMER_STORIES,
  GOVT_SCHEMES,
} from '../../data/platformData';
import { getStateAgroProfile } from '../../data/regionalAgronomy';
import { IconRenderer } from '../IconRenderer';

export const SchemesPage: React.FC<{
  location: string;
  onOpenLocationPicker: () => void;
  onNavigate: (page: PageId) => void;
}> = ({ location, onOpenLocationPicker, onNavigate }) => {
  const { parsed, profile } = useMemo(() => getStateAgroProfile(location), [location]);
  const [cat, setCat] = useState<string>('All');
  const [landHolding, setLandHolding] = useState<'small' | 'medium' | 'tenant'>('small');
  const [hasAadhaarBank, setHasAadhaarBank] = useState(true);

  const categories = ['All', 'Income Support', 'Insurance', 'Credit', 'Irrigation & Soil', 'State & Subsidy'];
  const visible = GOVT_SCHEMES.filter((s) => cat === 'All' || s.category === cat);

  return (
    <div className="max-w-[1240px] mx-auto px-4 lg:px-8 py-8 pb-24 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </button>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
            Government Agricultural Schemes &amp; Subsidies
          </h1>
          <p className="text-xs text-[#5A6B5F] mt-1">
            Central welfare portals + State agricultural DBT highlight for {parsed.place}, {parsed.state}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenLocationPicker}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCE4D7] bg-white hover:border-[#15803D] text-xs font-semibold text-[#132217] cursor-pointer"
        >
          <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
          <span className="max-w-[210px] truncate">{location}</span>
          <span className="text-[#15803D]">Change</span>
        </button>
      </div>

      {/* State-Specific Flagship Scheme Banner */}
      <div className="bg-[#132217] text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <p className="text-[11px] font-semibold text-[#BBF7D0] flex items-center gap-1.5">
            <Landmark className="w-3.5 h-3.5" /> Active State Highlight · {parsed.state}
          </p>
          <h2 className="font-display font-bold text-lg text-white">
            {profile.stateSchemeName}
          </h2>
          <p className="text-xs text-[#D7E6DC] leading-relaxed">
            {profile.stateSchemeBenefit}
          </p>
        </div>
        <div className="flex flex-col items-start sm:items-end gap-1.5">
          <span className="text-[11px] font-mono text-[#BBF7D0]">
            Portal: {profile.stateSchemePortal}
          </span>
          <a
            href={`https://${profile.stateSchemePortal}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] hover:bg-[#16A34A] text-white text-xs font-semibold"
          >
            <span>Open {parsed.state} Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Quick Eligibility Screener */}
      <div className="bg-[#F2F5F0] border border-[#DCE4D7] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-base text-[#132217]">Quick Eligibility Helper ({parsed.state})</h2>
          <p className="text-xs text-[#47544B]">
            {landHolding === 'tenant'
              ? 'Tenant farmers qualify for KCC & PMFBY crop insurance with valid lease agreement.'
              : hasAadhaarBank
              ? 'Eligible for PM-KISAN DBT, PMFBY, KCC, Soil Health Card & PMKSY micro-irrigation grants.'
              : 'Complete Aadhaar-bank DBT seeding at your branch to receive PM-KISAN & subsidy transfers.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <select
            value={landHolding}
            onChange={(e) => setLandHolding(e.target.value as typeof landHolding)}
            className="px-3 py-2 rounded-lg border border-[#DCE4D7] bg-white font-semibold"
          >
            <option value="small">Small / Marginal Owner (&lt; 2 ha)</option>
            <option value="medium">Medium / Large Landowner</option>
            <option value="tenant">Tenant / Sharecropper</option>
          </select>
          <label className="flex items-center gap-1.5 bg-white px-3 py-2 rounded-lg border border-[#DCE4D7] cursor-pointer">
            <input
              type="checkbox"
              checked={hasAadhaarBank}
              onChange={(e) => setHasAadhaarBank(e.target.checked)}
              className="accent-[#15803D]"
            />
            <span className="font-medium">Aadhaar DBT Linked</span>
          </label>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              cat === c ? 'bg-[#15803D] text-white' : 'bg-[#F2F5F0] text-[#3D4E42] hover:bg-[#E4ECE0]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Schemes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visible.map((scheme) => (
          <article key={scheme.id} className="bg-white border border-[#DCE4D7] rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-[#EBF3E8] text-[#15803D] flex items-center justify-center shrink-0">
                    <IconRenderer name={scheme.icon} className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-medium text-[#5A6B5F]">{scheme.category} · {scheme.ministry}</p>
                    <h3 className="font-display font-bold text-lg text-[#132217]">{scheme.name}</h3>
                  </div>
                </div>
              </div>

              <p className="text-sm text-[#2F3F34] leading-relaxed">{scheme.benefitSummary}</p>

              <div className="p-3.5 rounded-xl bg-[#FAFAF7] border border-[#E8EFE4] text-xs space-y-1.5">
                <p><strong className="text-[#132217]">Eligibility:</strong> {scheme.eligibility}</p>
                <p><strong className="text-[#132217]">Documents:</strong> {scheme.documentsRequired.join(', ')}</p>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#132217] mb-1">Application Guidance</p>
                <ol className="space-y-1 text-xs text-[#47544B]">
                  {scheme.applicationSteps.map((step, i) => (
                    <li key={i}>{i + 1}. {step}</li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="pt-3 border-t border-[#EEF3EB] flex items-center justify-between">
              <span className="text-xs font-medium text-[#5A6B5F]">Official Govt Portal</span>
              <a
                href={scheme.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors"
              >
                <span>Visit Official Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export const CommunityPage: React.FC<{
  onNavigate: (page: PageId, bookingTab?: BookingTab) => void;
  posts: CommunityPost[];
  onAddPost: (title: string, crop: string, body: string) => void;
  onUpvote: (id: string) => void;
}> = ({ onNavigate, posts, onAddPost, onUpvote }) => {
  const [title, setTitle] = useState('');
  const [crop, setCrop] = useState('Wheat');
  const [body, setBody] = useState('');

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    onAddPost(title.trim(), crop, body.trim());
    setTitle('');
    setBody('');
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 lg:px-8 py-8 pb-24 space-y-8">
      <div>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </button>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
          Agriculture Experts &amp; Farmer Community
        </h1>
        <p className="text-xs text-[#5A6B5F] mt-1">
          Book 1-on-1 video consultations, ask field questions, and learn from verified farmer stories
        </p>
      </div>

      {/* Experts Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {EXPERTS_LIST.map((exp) => (
          <div key={exp.id} className="bg-white border border-[#DCE4D7] rounded-2xl p-5 flex flex-col justify-between space-y-3">
            <div>
              <p className="text-[11px] font-medium text-[#5A6B5F]">{exp.location} · {exp.experienceYears} yrs exp</p>
              <h2 className="font-display font-bold text-base text-[#132217] mt-0.5">{exp.name}</h2>
              <p className="text-xs font-semibold text-[#15803D]">{exp.title}</p>
              <p className="text-xs text-[#47544B] mt-2 leading-relaxed">{exp.specialization}</p>
            </div>
            <div className="pt-3 border-t border-[#EEF3EB] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-[#132217] tabular-nums">₹{exp.feeInr} / session</span>
                <span className="text-[#5A6B5F]">{exp.nextSlot}</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('bookings', 'expert')}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold"
              >
                <Video className="w-3.5 h-3.5" /> Book Video Consult
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Ask Question + Discussion Forum */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handlePost} className="lg:col-span-4 bg-white border border-[#DCE4D7] rounded-2xl p-5 space-y-3 h-fit">
          <h2 className="font-display font-bold text-lg text-[#132217]">Ask the Farmer Community</h2>
          <div>
            <label className="block text-xs font-medium text-[#3D4E42] mb-1">Crop</label>
            <select value={crop} onChange={(e) => setCrop(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm bg-white">
              <option>Wheat</option>
              <option>Paddy</option>
              <option>Onion</option>
              <option>Cotton</option>
              <option>Soybean</option>
              <option>Dairy Cattle</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#3D4E42] mb-1">Question Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Best micronutrient spray at flowering?"
              className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#3D4E42] mb-1">Field Details</label>
            <textarea
              required
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Describe soil type, days after sowing, and symptoms..."
              className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm"
            />
          </div>
          <button type="submit" className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-semibold">
            <Send className="w-3.5 h-3.5" /> Post Question (Demo)
          </button>
        </form>

        <div className="lg:col-span-8 space-y-4">
          {posts.map((post) => (
            <div key={post.id} className="bg-white border border-[#DCE4D7] rounded-2xl p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6B5F]">
                <span>
                  <strong className="text-[#132217]">{post.author}</strong> · {post.location} · {post.crop}
                </span>
                <span>{post.timeAgo}</span>
              </div>
              <h3 className="font-display font-bold text-base text-[#132217]">{post.title}</h3>
              <p className="text-sm text-[#3D4E42] leading-relaxed">{post.body}</p>
              <div className="pt-2 flex items-center justify-between text-xs">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onUpvote(post.id)}
                    className="inline-flex items-center gap-1 font-semibold text-[#15803D] hover:underline tabular-nums"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" /> Helpful ({post.upvotes})
                  </button>
                  <span className="inline-flex items-center gap-1 text-[#5A6B5F] tabular-nums">
                    <MessageSquare className="w-3.5 h-3.5" /> {post.repliesCount} replies
                  </span>
                </div>
                {post.expertVerified && (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Expert Verified
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Success Stories */}
      <div className="bg-[#F2F5F0] border border-[#DCE4D7] rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-5 h-5 text-[#B45309]" />
          <h2 className="font-display font-bold text-lg text-[#132217]">Farmer Success Stories</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FARMER_STORIES.map((st) => (
            <div key={st.id} className="bg-white border border-[#DCE4D7] rounded-xl p-4 space-y-2">
              <p className="text-xs font-mono font-bold text-[#15803D]">{st.metric}</p>
              <p className="text-xs text-[#3D4E42] leading-relaxed">"{st.quote}"</p>
              <p className="text-xs font-semibold text-[#132217] pt-1">
                {st.name} · <span className="font-normal text-[#5A6B5F]">{st.location}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AboutPage: React.FC<{ onNavigate: (page: PageId) => void }> = ({ onNavigate }) => (
  <div className="max-w-[1100px] mx-auto px-4 lg:px-8 py-8 pb-24 space-y-8">
    <div>
      <button type="button" onClick={() => onNavigate('home')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline mb-3">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
      </button>
      <h1 className="font-display font-bold text-3xl text-[#132217]">About KrishiConnect</h1>
      <p className="text-base text-[#47544B] mt-2 max-w-2xl leading-relaxed">
        KrishiConnect brings AI agronomy, precision weather &amp; mandi intelligence, verified agricultural inputs, drone &amp; machinery booking, government welfare access, and dairy management into one unified platform built for Indian farmers and FPOs.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6">
        <p className="font-mono font-bold text-2xl text-[#15803D]">16+ Core Services</p>
        <p className="text-sm text-[#47544B] mt-2">From pre-sowing soil lab interpretation to harvest selling and PMFBY insurance planning.</p>
      </div>
      <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6">
        <p className="font-mono font-bold text-2xl text-[#15803D]">23 Indian Languages</p>
        <p className="text-sm text-[#47544B] mt-2">Pan-India accessibility across all 28 States, 8 Union Territories, and 22 Scheduled Languages plus English.</p>
      </div>
      <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6">
        <p className="font-mono font-bold text-2xl text-[#15803D]">5 Role Dashboards</p>
        <p className="text-sm text-[#47544B] mt-2">Dedicated workspaces for Farmers, Agri Sellers, Experts, Drone/Equipment Providers, and Admins.</p>
      </div>
    </div>
  </div>
);

export const ContactPage: React.FC<{ onNavigate: (page: PageId) => void }> = ({ onNavigate }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [topic, setTopic] = useState('FPO / Bulk Onboarding');
  const [message, setMessage] = useState('');
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, district, topic, message }),
      });
      const raw = await res.text();
      let data: { error?: string; referenceId?: string } = {};
      try {
        data = JSON.parse(raw);
      } catch {
        data = {};
      }
      if (!res.ok || !data.referenceId) {
        setError(data.error || 'Could not submit inquiry.');
      } else {
        setTicketId(data.referenceId);
      }
    } catch {
      setError('Network error while submitting contact form.');
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 lg:px-8 py-8 pb-24">
      <button type="button" onClick={() => onNavigate('home')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline mb-3">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
      </button>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <h1 className="font-display font-bold text-3xl text-[#132217]">Contact KrishiConnect</h1>
          <p className="text-sm text-[#47544B] leading-relaxed">
            Reach our regional agronomy desk for FPO onboarding, seller verification, drone operator partnerships, or farmer support.
          </p>
          <div className="space-y-3 text-sm text-[#2F3F34] pt-2">
            <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#15803D]" /> 1800-120-4848 (Kisan Helpdesk Demo)</p>
            <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-[#15803D]" /> support@krishiconnect.example.in</p>
            <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#15803D]" /> Agri-Tech Park, Indore &amp; Pune Hubs</p>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#DCE4D7] rounded-2xl p-6">
          {ticketId ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" />
              <h2 className="font-display font-bold text-xl text-[#132217]">Inquiry Recorded (Demo)</h2>
              <p className="text-xs font-mono text-[#15803D] font-semibold">Reference: {ticketId}</p>
              <button type="button" onClick={() => { setTicketId(null); setMessage(''); }} className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold">
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#3D4E42] mb-1">Full Name</label>
                  <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3D4E42] mb-1">Mobile Number</label>
                  <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#3D4E42] mb-1">District &amp; State</label>
                  <input type="text" value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3D4E42] mb-1">Topic</label>
                  <select value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm bg-white">
                    <option>FPO / Bulk Onboarding</option>
                    <option>Marketplace Seller Registration</option>
                    <option>Drone Pilot Partnership</option>
                    <option>Crop Advisory Support</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3D4E42] mb-1">Message</label>
                <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm" />
              </div>
              {error && <p className="text-xs text-red-700">{error}</p>}
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold cursor-pointer">
                Submit Demo Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
