import { useEffect, useState } from 'react';
import { getCatalog } from '../api/liveCourses';
import CampusCatalog from '../components/CampusCatalog';

export default function LiveCatalogPage({ showAuthoring }) {
  const [courses, setCourses] = useState(null);
  const [failed, setFailed] = useState(false);
  const [requestIndex, setRequestIndex] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getCatalog(controller.signal)
      .then((data) => { if (!controller.signal.aborted) setCourses(data); })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [requestIndex]);

  function retry() {
    setFailed(false);
    setRequestIndex((index) => index + 1);
  }

  return <CampusCatalog courses={courses} mode="live" failed={failed} onRetry={retry} showAuthoring={showAuthoring} />;
}
