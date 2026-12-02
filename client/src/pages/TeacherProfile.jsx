import { useParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import Status from '../components/Status';

export default function TeacherProfile() {
  const { id } = useParams();
  const p = useFetch(`/profile/${id}`);
  const f = useFetch(`/feedback/teacher/${id}`);
  return (
    <div className="container py-4">
      <Status loading={p.loading} error={p.error} />
      {p.data && (
        <>
          <h3>{p.data.user.name}</h3>
          <p>⭐ {p.data.stats.avgRating || '-'} ({p.data.stats.ratings} ratings) · Taught {p.data.stats.taught} sessions</p>
          <h6>Approved skills</h6>
          <div className="mb-3">
            {p.data.skills.filter((s) => s.type === 'teach' && s.status === 'approved').map((s) => (
              <span key={s.id} className="badge bg-primary me-1">{s.name}</span>
            ))}
          </div>
        </>
      )}
      <h6>Reviews</h6>
      <Status loading={f.loading} error={f.error} />
      {f.data?.feedbacks.map((x) => (
        <div key={x.id} className="border rounded p-2 mb-2">⭐ {x.rating} · <b>{x.from.name}</b><br />{x.comment}</div>
      ))}
    </div>
  );
}
