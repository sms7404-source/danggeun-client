import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <span className="text-6xl mb-4">🥕</span>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">페이지를 찾을 수 없어요</h1>
      <p className="text-gray-500 text-sm mb-6">요청하신 페이지가 존재하지 않거나 이동했어요.</p>
      <Link
        to="/"
        className="px-6 py-2.5 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors text-sm"
      >
        홈으로 돌아가기
      </Link>
    </div>
  );
}
