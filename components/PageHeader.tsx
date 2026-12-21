export default function PageHeader({ title, lead }: { title: string; lead?: string }) {
  return (
    <header className="band page-head">
      <div className="wrap">
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
      </div>
    </header>
  );
}
