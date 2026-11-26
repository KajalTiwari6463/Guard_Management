"use client";

import Link from 'next/link';

export const SignInPrompt = ({ title = 'Sign in required' }: { title?: string }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center space-y-3">
    <div className="w-12 h-12 mx-auto rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    </div>
    <h2 className="text-lg font-bold text-gray-900">{title}</h2>
    <p className="text-sm text-gray-500 max-w-sm mx-auto">
      Sign in with your agency account to view and manage live database records.
    </p>
    <div className="pt-1">
      <Link
        href="/auth/login"
        className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-6 py-2.5 rounded-xl shadow-sm transition"
      >
        Sign In / Create Account
      </Link>
    </div>
  </div>
);
