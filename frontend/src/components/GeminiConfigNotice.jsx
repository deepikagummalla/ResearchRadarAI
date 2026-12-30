import React from 'react';
import { KeyRound } from 'lucide-react';

export default function GeminiConfigNotice({ message }) {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5 text-left">
      <div className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <KeyRound className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h4 className="text-[15px] font-semibold text-amber-950">
            Gemini API Key Required for AI Features
          </h4>
          <p className="mt-1 text-[13.5px] leading-relaxed text-amber-900/90">
            {message ||
              'No GEMINI_API_KEY was found on the backend server. Real research discovery from arXiv continues to work normally.'}
          </p>
          <div className="mt-3 rounded-xl border border-amber-200/80 bg-white/80 p-3.5 text-[12.5px] text-slate-700">
            <p className="font-semibold text-[#0F1E3A]">Quick setup:</p>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4">
              <li>
                Create a free key in{' '}
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-indigo-700 underline hover:text-indigo-800"
                >
                  Google AI Studio
                </a>
                .
              </li>
              <li>
                Copy <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11.5px]">backend/.env.example</code> to{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11.5px]">backend/.env</code> and set{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11.5px]">GEMINI_API_KEY=your_key</code>.
              </li>
              <li>Restart the FastAPI backend server and retry.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
