import React, { useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Leaf,
  Loader2,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { LanguageCode, PageId } from '../../types';
import { GENERATED_IMAGES } from '../../data/platformData';

interface DiseaseAnalysis {
  diseaseName: string;
  affectedCrop: string;
  severity: string;
  confidenceNote: string;
  symptomsObserved: string;
  organicTreatment: string[];
  chemicalTreatment: string[];
  preventiveMeasures: string[];
}

interface DiseaseDetectionPageProps {
  language: LanguageCode;
  onNavigate: (page: PageId) => void;
}

export const DiseaseDetectionPage: React.FC<DiseaseDetectionPageProps> = ({
  language,
  onNavigate,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState('image/jpeg');
  const [cropName, setCropName] = useState('Wheat');
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DiseaseAnalysis | null>(null);
  const [sampleImgFailed, setSampleImgFailed] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Please select an image smaller than 5 MB.');
      return;
    }
    setMimeType(file.type || 'image/jpeg');
    setError(null);
    setResult(null);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const runDiagnosis = async () => {
    if (!previewUrl) {
      setError('Please upload a crop or leaf photo first.');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/disease-detect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: previewUrl,
          mimeType,
          cropName,
          symptoms,
          language,
        }),
      });
      const raw = await res.text();
      let data: { error?: string; analysis?: DiseaseAnalysis } = {};
      try {
        data = JSON.parse(raw);
      } catch {
        data = {};
      }
      if (!res.ok || !data.analysis) {
        setError(data?.error || 'Could not analyze leaf image.');
      } else {
        setResult(data.analysis);
      }
    } catch {
      setError('Network error while scanning image.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-8 pb-24">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
      </button>

      <div className="mb-6">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#132217]">
          Crop Disease &amp; Pest Detection
        </h1>
        <p className="text-sm text-[#47544B] mt-1">
          Upload a clear daylight leaf, stem, or pod photo for instant Gemini Vision pathology &amp; treatment steps.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upload & Parameters */}
        <div className="lg:col-span-5 bg-white border border-[#DCE4D7] rounded-2xl p-5 space-y-4">
          <label className="block border-2 border-dashed border-[#C7D6C1] hover:border-[#15803D] rounded-xl p-5 text-center cursor-pointer bg-[#FAFAF7] transition-colors">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            {previewUrl ? (
              <div className="space-y-2">
                <img
                  src={previewUrl}
                  alt="Uploaded crop leaf preview"
                  className="w-full h-52 object-cover rounded-lg border border-[#DCE4D7]"
                />
                <p className="text-xs font-semibold text-[#15803D]">Click to choose another photo</p>
              </div>
            ) : (
              <div className="py-6 space-y-2">
                <Upload className="w-8 h-8 text-[#15803D] mx-auto" />
                <p className="text-sm font-semibold text-[#132217]">Upload Crop / Leaf Photo</p>
                <p className="text-xs text-[#5A6B5F]">JPG, PNG, or WEBP up to 5 MB</p>
              </div>
            )}
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#2F3F34] mb-1">Crop Name</label>
              <select
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm bg-white"
              >
                <option>Wheat</option>
                <option>Paddy (Rice)</option>
                <option>Tomato</option>
                <option>Cotton</option>
                <option>Potato</option>
                <option>Soybean</option>
                <option>Onion</option>
                <option>Chilli</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2F3F34] mb-1">
                Observed Symptoms (Optional)
              </label>
              <input
                type="text"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="e.g. yellow rust spots, curling"
                className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-sm outline-none focus:border-[#15803D]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={runDiagnosis}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Running Vision Diagnosis...</span>
              </>
            ) : (
              <>
                <Camera className="w-4 h-4" />
                <span>Analyze Crop Image</span>
              </>
            )}
          </button>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}
        </div>

        {/* Diagnosis Results */}
        <div className="lg:col-span-7 bg-white border border-[#DCE4D7] rounded-2xl p-6">
          {!result ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
              {!sampleImgFailed ? (
                <img
                  src={GENERATED_IMAGES.aiDisease}
                  alt="Agronomist scanning field leaf"
                  referrerPolicy="no-referrer"
                  onError={() => setSampleImgFailed(true)}
                  className="w-full h-56 object-cover rounded-xl border border-[#DCE4D7]"
                />
              ) : (
                <div className="w-full h-56 rounded-xl border border-[#DCE4D7] bg-[#F2F5F0] flex flex-col items-center justify-center text-center p-4">
                  <Leaf className="w-10 h-10 text-[#15803D] mb-2" />
                  <p className="text-xs font-semibold text-[#132217]">Crop Leaf Pathology Scanner</p>
                </div>
              )}
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                  <Leaf className="w-4 h-4" /> Field Photography Tips
                </span>
                <h2 className="font-display font-bold text-lg text-[#132217]">
                  Capture crisp leaf detail for accurate diagnosis
                </h2>
                <ul className="space-y-2 text-xs text-[#47544B]">
                  <li>1. Hold camera 15–20 cm from the affected leaf or pest cluster.</li>
                  <li>2. Shoot in bright indirect daylight without flash glare.</li>
                  <li>3. Include both healthy green margin and spotted/infected area.</li>
                </ul>
                <button
                  type="button"
                  onClick={() => onNavigate('bookings')}
                  className="text-xs font-semibold text-[#15803D] hover:underline pt-1"
                >
                  Need a human plant pathologist? Book Expert Consultation →
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="pb-4 border-b border-[#E8EFE4] flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#5A6B5F]">
                    Crop: {result.affectedCrop} · {result.confidenceNote}
                  </p>
                  <h2 className="font-display font-bold text-2xl text-[#132217] mt-0.5">
                    {result.diseaseName}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Severity: {result.severity}
                </span>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#5A6B5F] mb-1">Symptoms Observed</h3>
                <p className="text-sm text-[#2F3F34] leading-relaxed">{result.symptomsObserved}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#F2F5F0] border border-[#DCE4D7]">
                  <h3 className="text-sm font-semibold text-[#132217] mb-2">Organic &amp; Bio Control</h3>
                  <ul className="space-y-1.5 text-xs text-[#3D4E42]">
                    {(result.organicTreatment || []).map((item, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-[#FAFAF7] border border-[#DCE4D7]">
                  <h3 className="text-sm font-semibold text-[#132217] mb-2">Targeted Chemical Control</h3>
                  <ul className="space-y-1.5 text-xs text-[#3D4E42]">
                    {(result.chemicalTreatment || []).map((item, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#B45309] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#132217] mb-2">Preventive Field Practices</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#47544B]">
                  {(result.preventiveMeasures || []).map((step, idx) => (
                    <li key={idx} className="p-2.5 rounded-lg border border-[#E8EFE4] bg-white">
                      {idx + 1}. {step}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
