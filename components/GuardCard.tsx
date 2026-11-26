"use client";

// components/GuardCard.tsx
import Link from 'next/link';
import Image from 'next/image';

interface GuardCardProps {
  id: string;
  name: string;
  photoUrl?: string;
  phone?: string;
  siteName?: string;
  status: 'active' | 'inactive';
}

export const GuardCard: React.FC<GuardCardProps> = ({
  id,
  name,
  photoUrl,
  phone,
  siteName,
  status,
}) => {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <Link href={`/guards/${id}`} className="block">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3.5 flex items-center gap-3.5 hover:border-blue-200 hover:shadow transition">
        {photoUrl ? (
          <Image src={photoUrl} alt={name} width={48} height={48} className="rounded-full object-cover w-12 h-12 shrink-0" />
        ) : (
          <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0">
            {initials || 'G'}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold text-gray-900 truncate">{name}</p>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize shrink-0 ${
                status === 'active'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-gray-100 text-gray-600 border border-gray-200'
              }`}
            >
              {status}
            </span>
          </div>
          <div className="text-xs text-gray-500 mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
            {phone && <span>{phone}</span>}
            {siteName && <span>Site: {siteName}</span>}
          </div>
        </div>
      </div>
    </Link>
  );
};
