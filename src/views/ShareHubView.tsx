import { useState } from 'react';
import { useApp } from '../state/store';
import { ShareComposer } from '../components/share/ShareComposer';

export function ShareHubView() {
  const { lastCourseId } = useApp();
  const [courseId, setCourseId] = useState(lastCourseId);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-5 @phablet:px-6 @laptop:py-7">
      <header className="mb-5">
        <h1 className="font-display text-2xl font-extrabold tracking-tight">Share hub</h1>
        <p className="mt-1 text-sm text-ink-3">
          Send any course to WhatsApp or 20+ networks — with your own note attached.
        </p>
      </header>
      <ShareComposer target={{ kind: 'course', id: courseId }} variant="page" onPickCourse={setCourseId} />
    </div>
  );
}
