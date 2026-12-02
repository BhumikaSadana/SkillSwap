export default function Status({ loading, error }) {
  if (loading) return <div className="text-center p-3"><div className="spinner-border" /></div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  return null;
}